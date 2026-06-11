# Veil Smart Contracts

FHE-enabled smart contracts for confidential group expense splitting on Zama FHEVM.

## Directory Structure

```
contracts/
├── contracts/          # Solidity source files
│   ├── interfaces/     # Contract interfaces
│   └── [contract files]
├── deploy/             # Deployment scripts (ordered 001-007)
├── test/               # Hardhat tests
├── hardhat.config.ts   # Hardhat configuration
└── tasks/              # Custom Hardhat tasks
```

## Deployment Order

**Critical:** Deploy contracts in this exact order:

1. **GroupRegistry** — Create groups and manage members
2. **TrustScore** — Initialize reputation system
3. **BalanceManager** — Set up encrypted balance tracking
4. **ExpenseTracker** — Initialize expense storage
5. **DisputeResolver** — Set up dispute voting
6. **SettlementEngine** — Initialize settlement compression
7. **RecurringExpense** — Set up recurring expenses

See [deploy/](deploy/) directory for ordered scripts (001*\*.ts through 007*\*.ts).

## Development

### Install Dependencies

```bash
pnpm install
```

### Compile

```bash
pnpm compile
```

### Test

```bash
pnpm test          # Run all tests
pnpm test:parallel # Run tests in parallel
```

### Deploy

**Local (Hardhat):**

```bash
pnpm hardhat node
# In another terminal:
pnpm deploy
```

**Sepolia Testnet:**

```bash
pnpm deploy:sepolia
```

## FHE Patterns

See [docs/FHE.md](../../docs/FHE.md) for complete FHE reference.

### Key Rules

- All monetary amounts stored as `euint64` (encrypted) in **cents**
- Every ciphertext creation followed by `FHE.allowThis()` and `FHE.allow(userAddr)`
- External inputs use `externalEuint64 + bytes proof` pattern
- Inter-contract calls via `onlyXxx` modifiers

### Example: Adding an Expense

```solidity
function addExpense(
  uint256 groupId,
  bytes calldata inputHandle,
  bytes calldata inputProof,
  string memory description,
  address[] calldata participants
) public {
  // Step 1: Convert external input
  euint64 amount = FHE.fromExternal(inputHandle, inputProof);

  // Step 2: Grant permissions
  FHE.allowThis(amount);
  FHE.allow(amount, msg.sender);

  // Step 3: Store encrypted
  expenses[groupId].push(Expense({
    payer: msg.sender,
    amount: amount,
    description: description,
    timestamp: block.timestamp
  }));
}
```

## Verification

After deployment, verify contracts on Etherscan:

```bash
pnpm verify --network sepolia DEPLOYED_ADDRESS
```

## Security Considerations

- All amounts encrypted with FHE (never stored in plaintext)
- Balance decryption requires EIP-712 signature
- Dispute votes remain encrypted (only result tally revealed)
- Use `onlyXxx` modifiers for all inter-contract access
- Always validate inputs before operations

## Testing

Each contract has a corresponding test file:

- `test/GroupRegistry.test.ts`
- `test/ExpenseTracker.test.ts`
- `test/BalanceManager.test.ts`
- `test/SettlementEngine.test.ts`
- `test/DisputeResolver.test.ts`
- `test/TrustScore.test.ts`

Run all tests: `pnpm test`

## Contract Addresses

After deployment, contract addresses are stored in:

- Frontend: [lib/contracts/addresses.ts](../../packages/frontend/lib/contracts/addresses.ts)
- Update [.env.example](../../.env.example) with deployed addresses
