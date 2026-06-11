# Contract Reference

All contracts deployed on Sepolia testnet. Source in `packages/contracts/contracts/`.

---

## Deployment Order

Contracts have dependencies — deploy in this exact order:

```
1. GroupRegistry.sol
2. TrustScore.sol
3. BalanceManager.sol        → pass GroupRegistry address
4. ExpenseTracker.sol        → pass GroupRegistry + BalanceManager addresses
5. DisputeResolver.sol       → pass ExpenseTracker + BalanceManager addresses
6. SettlementEngine.sol      → pass all above addresses
7. RecurringExpense.sol      → pass ExpenseTracker address
```

After deployment, wire up contract references:
```bash
npx hardhat run deploy/008_wire_contracts.ts --network sepolia
```

---

## GroupRegistry.sol

Manages groups and membership. No FHE — all data is plaintext.

### State

```solidity
mapping(uint256 => Group) public groups;
mapping(uint256 => mapping(address => bool)) public isMember;
uint256 private _groupCounter;
```

### Functions

**`createGroup(name, description)`** → `uint256 groupId`
Creates a new group. Caller is automatically added as first member.
- Emits: `GroupCreated(groupId, creator, name)`

**`addMember(groupId, member)`**
Adds a wallet address as a group member. Only existing members can add new members.
- Requires: `isMember[groupId][msg.sender]`
- Emits: `MemberAdded(groupId, member, addedBy)`

**`removeMember(groupId, member)`**
Removes a member. Only the group creator can remove members. Cannot remove creator.
- Emits: `MemberRemoved(groupId, member)`

**`getMembers(groupId)`** → `address[]`
Returns all current member addresses.

**`getMemberCount(groupId)`** → `uint256`

### Events

```solidity
event GroupCreated(uint256 indexed groupId, address indexed creator, string name);
event MemberAdded(uint256 indexed groupId, address indexed member, address indexed addedBy);
event MemberRemoved(uint256 indexed groupId, address indexed member);
```

### Modifiers

```solidity
modifier onlyMember(uint256 groupId)    // reverts if msg.sender not in group
modifier groupExists(uint256 groupId)   // reverts if group not found
```

---

## ExpenseTracker.sol

Stores encrypted expense metadata. Delegates balance updates to BalanceManager.

### State

```solidity
mapping(uint256 => Expense) private _expenses;     // expenseId → Expense
mapping(uint256 => uint256[]) public groupExpenses; // groupId → expenseIds[]
uint256 private _expenseCounter;
```

### Structs

```solidity
struct Expense {
    uint256 id;
    uint256 groupId;
    address paidBy;
    euint64 encryptedAmount;    // FHE ciphertext — nobody decrypts this
    string description;         // plaintext
    string category;            // plaintext emoji string
    uint256 timestamp;
    SplitType splitType;        // Equal | Percentage | Custom
    bool disputed;
    bool removed;
    bool exists;
}

enum SplitType { Equal, Percentage, Custom }
```

### Functions

**`addExpense(groupId, inputAmount, inputProof, description, category, paidBy, splitType, splitMembers[], memberShares[], memberShareProofs[])`**
Adds an expense with encrypted amount. Triggers balance updates in BalanceManager for each split member.
- `inputProof` validates the encrypted input is bound to this caller + contract
- `memberShares` must sum to `inputAmount` (verified by BalanceManager)
- Emits: `ExpenseAdded(expenseId, groupId, paidBy, description, timestamp)`

**`getExpenseMetadata(expenseId)`** → `(groupId, paidBy, description, category, timestamp, splitType, disputed)`
Returns all public fields. Never returns encrypted amount.

**`getGroupExpenses(groupId)`** → `uint256[]`
Returns all expense IDs for a group.

**`removeExpense(expenseId)`**
Marks expense as removed. Only callable by DisputeResolver after a successful removal vote.

### Events

```solidity
event ExpenseAdded(uint256 indexed expenseId, uint256 indexed groupId, address indexed paidBy, string description, uint256 timestamp);
event ExpenseRemoved(uint256 indexed expenseId, uint256 indexed groupId);
event ExpenseDisputed(uint256 indexed expenseId, uint256 indexed disputeId);
```

---

## BalanceManager.sol

The core FHE computation layer. Tracks encrypted credit and debit per member per group.

Balances are stored as two separate mappings (credit and debit) rather than a signed net balance. This avoids signed integer complexity in FHE arithmetic.

### State

```solidity
// groupId → memberAddr → encrypted total credited to them
mapping(uint256 => mapping(address => euint64)) private _credits;

// groupId → memberAddr → encrypted total they owe
mapping(uint256 => mapping(address => euint64)) private _debits;

// groupId → memberA → memberB → encrypted direct debt from A to B
mapping(uint256 => mapping(address => mapping(address => euint64))) private _directDebts;
```

### Functions

**`updateBalances(groupId, expenseId, paidBy, splitMembers[], memberShares[], proofs[])`**
Called exclusively by ExpenseTracker. Updates credits for paidBy and debits for each split member.
- Modifier: `onlyExpenseTracker`
- ACL: grants each member decrypt access to their own balance

**`getMyBalance(groupId)`** → `(euint64 credit, euint64 debit)`
Returns caller's own encrypted balance handles. User can decrypt via EIP-712.
- ACL: handles have `FHE.allow(handle, msg.sender)` already set

**`getMemberBalances(groupId, member)`** → `(euint64 credit, euint64 debit)`
Returns any member's balance for settlement computation.
- Modifier: `onlySettlementEngine`

**`getDirectDebt(groupId, debtor, creditor)`** → `euint64`
Returns encrypted amount that debtor directly owes creditor.
- Modifier: `onlySettlementEngine`

**`recalculateGroup(groupId)`**
Recomputes all balances for a group. Called after a successful dispute removal.
- Modifier: `onlyDisputeResolver`

### Access Control Summary

```
updateBalances      → only ExpenseTracker
getMemberBalances   → only SettlementEngine
getDirectDebt       → only SettlementEngine
recalculateGroup    → only DisputeResolver
getMyBalance        → any member (returns their own handles only)
```

---

## SettlementEngine.sol

Creates settlement events, computes assignments (with or without compression), handles payments.

### State

```solidity
mapping(uint256 => SettlementEvent) private _settlements;
mapping(uint256 => uint256[]) public groupSettlements;
uint256 private _settlementCounter;
```

### Structs

```solidity
struct SettlementEvent {
    uint256 id;
    uint256 groupId;
    address createdBy;
    bool compressionEnabled;
    uint256 cutoffTimestamp;
    uint256 createdAt;
    uint256 expiresAt;              // createdAt + 7 days
    bool closed;
    mapping(address => bool) settled;
    mapping(address => euint64) assignments;    // what each member pays
    mapping(address => address) payTo;          // who they pay it to
    uint256 settledCount;
    uint256 totalMembers;
}
```

### Functions

**`createSettlement(groupId, cutoffTimestamp, compressionEnabled)`** → `uint256 settlementId`
Creates a settlement event. Computes assignments immediately on-chain.
- Simple mode: calls `_computeSimpleSettlement` — each member pays direct creditors
- Smart mode: calls `_computeCompressedSettlement` — net positions computed, then greedily matched
- Emits: `SettlementCreated(settlementId, groupId, createdBy, compressionEnabled)`

**`settle(settlementId)`** payable
Member pays their assigned amount. Triggers ERC-20 transferFrom to assigned recipient.
- Requires: `!s.settled[msg.sender]`
- Updates TrustScore (on-time if before `expiresAt`)
- Auto-closes settlement when all members settled
- Emits: `MemberSettled(settlementId, msg.sender)`

**`getMyAssignment(settlementId)`** → `(euint64 amount, address payTo)`
Returns caller's encrypted assignment. User decrypts via EIP-712.

**`closeExpired(settlementId)`**
Closes a settlement after expiry. Late settlers have balance carried to next settlement.
- Requires: `block.timestamp > s.expiresAt`

### Compression Algorithm

```
1. For each member: compute net = credit - debit (FHE arithmetic)
2. Identify creditors (net > 0) and debtors (net < 0)
3. Sort both lists by absolute net value (encrypted sort)
4. Greedy match: largest debtor pays largest creditor
5. If debtor amount > creditor amount: debtor pays full creditor, remainder assigned to next creditor
6. Result: minimum number of transactions to clear all debts
```

All steps operate on `euint64` values via FHE operations.

### Events

```solidity
event SettlementCreated(uint256 indexed settlementId, uint256 indexed groupId, address indexed createdBy, bool compressionEnabled);
event MemberSettled(uint256 indexed settlementId, address indexed member);
event SettlementClosed(uint256 indexed settlementId, bool allSettled);
```

---

## DisputeResolver.sol

Anonymous expense flagging and encrypted vote tallying.

### State

```solidity
mapping(uint256 => Dispute) private _disputes;
mapping(uint256 => uint256) public expenseDispute;  // expenseId → active disputeId
uint256 private _disputeCounter;
```

### Structs

```solidity
struct Dispute {
    uint256 id;
    uint256 expenseId;
    uint256 groupId;
    uint256 createdAt;
    uint256 voteDeadline;       // createdAt + 48 hours
    bool resolved;
    bool removed;
    mapping(address => bool) hasVoted;
    euint64 keepVotes;
    euint64 removeVotes;
    uint256 totalVotes;
    uint256 requiredVotes;      // all group members must vote (or deadline passes)
}
```

### Functions

**`flagExpense(expenseId)`**
Flags an expense for group review. `msg.sender` is NOT stored — flag is anonymous.
- Requires: no active dispute on this expense
- Requires: `isMember[groupId][msg.sender]`
- Emits: `ExpenseFlagged(expenseId, disputeId)` — no flagging address in event

**`castVote(disputeId, encryptedVote, proof)`**
Casts an encrypted vote. `1` = keep, `0` = remove.
- Requires: `!d.hasVoted[msg.sender]`
- Requires: `block.timestamp < d.voteDeadline`
- Accumulates into `keepVotes` or `removeVotes` via FHE add
- Emits: `VoteCast(disputeId)` — no voter address or direction in event

**`resolveDispute(disputeId)`**
Triggers resolution after deadline. Requests public decryption of aggregate totals from Gateway.
- Requires: `block.timestamp >= d.voteDeadline`
- Gateway calls back `handleResolution` with plaintext totals

**`handleResolution(disputeId, keepVotes, removeVotes)`**
Gateway callback. Determines outcome and acts.
- Modifier: `onlyGateway`
- If `removeVotes > keepVotes`: calls `ExpenseTracker.removeExpense` + `BalanceManager.recalculateGroup`
- Emits: `DisputeResolved(disputeId, removed)`

### Events

```solidity
event ExpenseFlagged(uint256 indexed expenseId, uint256 indexed disputeId);
event VoteCast(uint256 indexed disputeId);      // no voter address
event DisputeResolved(uint256 indexed disputeId, bool removed);
```

---

## TrustScore.sol

Fully public reputation scores. No FHE — all logic is plaintext.

### State

```solidity
mapping(address => Score) public scores;
```

### Structs

```solidity
struct Score {
    uint256 totalSettlements;
    uint256 onTimeSettlements;
    uint256 lateSettlements;
    uint256 disputesRaised;
    uint256 disputesLost;
    uint256 groupsActive;
    uint256 lastUpdated;
}
```

### Scoring Formula

```
base = 500
+ (onTimeRate * 5)          // up to +500 for 100% on-time
- (disputesLost * 20)       // -20 per lost dispute
+ (groupsActive * 10)       // +10 per active group
= final score, capped at 1000
```

Default score for new wallets: `500` (Neutral).

### Functions

**`getScore(address member)`** → `uint256`
Computes and returns the current trust score.

**`getTrustTier(address member)`** → `string`
Returns: `"Trusted"` (≥900), `"Reliable"` (≥700), `"Neutral"` (≥500), `"Caution"` (≥300), `"New"` (<300).

**`recordSettlement(member, groupId, onTime)`**
Called by SettlementEngine after a successful payment.
- Modifier: `onlySettlementEngine`

**`recordDisputeOutcome(member, wasRemoved)`**
Called by DisputeResolver after resolution. Increments `disputesRaised` for the group, and `disputesLost` if the expense was removed.
- Modifier: `onlyDisputeResolver`

---

## RecurringExpense.sol

Schedules and executes repeating expense splits.

### State

```solidity
mapping(uint256 => RecurringConfig) private _configs;
mapping(uint256 => uint256[]) public groupRecurring;
uint256 private _configCounter;
```

### Structs

```solidity
struct RecurringConfig {
    uint256 id;
    uint256 groupId;
    address paidBy;
    euint64 encryptedAmount;    // encrypted once, reused every cycle
    string description;
    string category;
    SplitType splitType;
    address[] splitMembers;
    Frequency frequency;        // Weekly | BiWeekly | Monthly
    uint256 nextExecution;
    uint256 endDate;            // 0 = no end
    bool active;
}

enum Frequency { Weekly, BiWeekly, Monthly }
```

### Functions

**`createRecurring(groupId, inputAmount, inputProof, description, category, paidBy, splitType, splitMembers[], frequency, endDate)`** → `uint256 configId`
Creates a recurring expense configuration.

**`execute(configId)`**
Executes a pending cycle — creates a new expense entry in ExpenseTracker with the stored encrypted amount.
- Requires: `block.timestamp >= config.nextExecution`
- Updates `nextExecution` to next cycle timestamp
- Any group member (or an off-chain keeper) can call this

**`cancel(configId)`**
Cancels a recurring config. Only the original creator or group creator can cancel.

**`getPendingExecutions(groupId)`** → `uint256[]`
Returns configIds ready for execution (`nextExecution <= block.timestamp`).