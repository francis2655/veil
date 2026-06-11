# Veil Architecture

This document describes the complete system architecture for Veil, the confidential group expense splitting protocol on Zama's FHEVM.

## System Overview

Veil consists of three layers:

1. **Smart Contracts (Solidity)** — Encrypted expense tracking and settlement on-chain
2. **Frontend (Vite React)** — User interface for expense management and encrypted balance reveals
3. **Backend (Supabase)** — Ephemeral data: user sessions, notifications, Twitter mappings

```
┌─────────────┐         ┌──────────────┐         ┌──────────────┐
│  User Wallet│         │  Smart Contracts      │  Supabase    │
│  (Sepolia)  │ ◄─────► │  (FHEVM)             │  (Sessions)  │
└─────────────┘         └──────────────┘         └──────────────┘
       ▲                        ▲                        ▲
       │                        │                        │
       └────────────────────────┴────────────────────────┘
                      Vite React Frontend
```

## Data Flow

### Creating an Expense

1. User enters amount, description, participants in Vite React UI
2. Frontend encrypts amount with FHE (via `@fhevm/sdk`)
3. Frontend signs EIP-712 message containing encrypted amount
4. Signature sent to `ExpenseTracker.addExpense()`
5. Contract stores encrypted amount + publicly stores description, payer, participants
6. Supabase stores metadata (timestamps, UI state)

### Revealing Balance

1. User clicks "Reveal Balance" in UI
2. Frontend generates EIP-712 signature from user's wallet
3. Signature sent to `BalanceManager.revealBalance()`
4. Contract performs FHE computations (sum all expenses) and decrypts using user's signature
5. Decrypted balance returned and cached for 5 minutes
6. Frontend displays balance in dollars

### Settlement Flow

1. Group initiates settlement (creates snapshot of expenses)
2. `SettlementEngine` compresses debt into minimal payment set
3. Frontend generates list of suggested payments
4. User can manually create settlements or auto-assign via `PayButton`
5. On payment, `SettlementEngine` emits settlement event

## Smart Contract Architecture

### Inheritance Hierarchy

```
SepoliaZamaFHEVMConfig (from @fhevm)
    ▲
    │
    ├── GroupRegistry
    ├── ExpenseTracker
    ├── BalanceManager
    ├── SettlementEngine
    ├── DisputeResolver
    ├── TrustScore
    └── RecurringExpense
```

### Contract Relationships

```
GroupRegistry ─────┬──► ExpenseTracker
                   ├──► BalanceManager
                   ├──► SettlementEngine
                   ├──► DisputeResolver
                   ├──► TrustScore
                   └──► RecurringExpense

ExpenseTracker ────► BalanceManager
                 ────► DisputeResolver

SettlementEngine ──► ExpenseTracker
                 ──► TrustScore
```

### Deployment Order (Critical)

```
1. GroupRegistry
2. TrustScore
3. BalanceManager
4. ExpenseTracker
5. DisputeResolver
6. SettlementEngine
7. RecurringExpense
```

Each contract registers itself with `GroupRegistry` on deployment.

## Frontend Architecture

### Route Organization

- `src/` folder: React Router pages for onboarding, dashboard, groups, and profile
- No built-in frontend API routes in Vite — backend services are handled externally or through Supabase

### State Management

- **Zustand stores** (`lib/store/`) — Client-side cache (balances, notifications)
- **Supabase Realtime** (`hooks/useNotifications.ts`) — Real-time updates
- **wagmi** — Contract interactions (reads/writes)
- **Wallet-based session** — client-side wallet authentication and optional external auth

### Component Organization

- `balance/` — Balance card, reveal button, breakdown
- `expenses/` — Add expense form, feed, individual cards
- `settlement/` — Settlement creation, payment button
- `group/` — Group card, member search, invites
- `dispute/` — Flag submission, voting UI
- `shared/` — Reusable components (lock icon, trust badge, wallet button)

## FHE Patterns

### Encryption (Frontend)

```typescript
// client-side: encrypt amount and send to contract
const euint64Amount = await fhevm.encrypt64(amountInCents);
const inputHandle = euint64Amount.handle;
const inputProof = euint64Amount.inputProof;

// Solidity receives:
euint64 val = FHE.fromExternal(inputHandle, inputProof);
```

### Decryption (Contract → Frontend)

```typescript
// User signs EIP-712 to decrypt their balance
const decryptedBalance = await readContract({
  account: userAddress,
  functionName: "revealBalance",
  // Contract uses EIP-712 signature to prove user authorized decryption
});
```

### Inter-Contract Calls

```solidity
// Contracts verify caller via onlyXxx modifiers
modifier onlyExpenseTracker() {
  require(msg.sender == expenseTrackerAddress);
  _;
}
```

## Privacy Model

### Per-Member Visibility

| Data        | Group Member | Non-Member | Contract  |
| ----------- | ------------ | ---------- | --------- |
| Amounts     | Encrypted    | N/A        | Encrypted |
| Who paid    | Public       | N/A        | Public    |
| Settlement  | Own only     | N/A        | Encrypted |
| Votes       | Anonymous    | N/A        | Encrypted |
| Trust Score | Public       | Public     | Public    |

### Encryption Boundaries

- Client encrypts amounts before sending to contract
- Contract cannot decrypt amounts (only users with EIP-712 can)
- Amounts remain encrypted in contract storage forever
- FHE operations (sum, compare) happen on encrypted values

## Deployment Checklist

- [ ] Generate fresh account with MNEMONIC
- [ ] Deploy to Sepolia testnet first
- [ ] Verify all contracts with Etherscan
- [ ] Test settlement compression algorithm
- [ ] Test dispute voting
- [ ] Verify balance revelation works with EIP-712
- [ ] Load test with 100+ groups, 1000+ expenses
- [ ] Security audit by third party
- [ ] Only then: deploy to mainnet

## Scaling Considerations

### Current Limitations

- Single contract per group (no sharding)
- Linear scan of expenses (no indexing)
- Settlement compression is O(n²) in worst case

### Future Optimizations

- Use FHEVM's batch operations
- Implement incremental settlement snapshots
- Add multi-signature wallets for groups
- Off-chain settlement computation (zk-proof verification)
