# FHE in Veil

A practical reference for working with Zama's FHEVM in this codebase.

---

## What Is FHE?

Fully Homomorphic Encryption (FHE) lets you run computations on encrypted data without decrypting it first. The result of the computation is also encrypted — only the holder of the decryption key can read it.

In a normal blockchain, this transaction is fully public:
```
Alice pays Bob $120
```

With FHE on FHEVM:
```
Alice sends [ENCRYPTED_CIPHERTEXT] to contract
Contract computes [ENCRYPTED_RESULT] on [ENCRYPTED_CIPHERTEXT]
Only Alice can decrypt her own portion of [ENCRYPTED_RESULT]
```

The blockchain stores ciphertexts. Validators process ciphertexts. Nobody sees the underlying numbers.

---

## How Zama's FHEVM Works

FHEVM separates the computation into two layers:

**1. Host chain (Sepolia)** — stores ciphertext handles (32-byte references to encrypted values) and records which addresses have permission to decrypt which handles. Gas is paid here.

**2. Zama Coprocessor** — performs the actual FHE arithmetic on the encrypted data. Receives operation requests from the host chain, returns encrypted results. Runs off-chain but its outputs are committed on-chain.

**3. Gateway + KMS** — manages decryption keys using multi-party computation. When a user requests decryption, the Gateway verifies their EIP-712 signature and returns the plaintext only to them.

```
User's browser                 Sepolia                  Zama Coprocessor
─────────────                  ───────                  ────────────────
1. Type $120
2. SDK encrypts → euint64 handle + inputProof
3. Send tx: addExpense(handle, proof, ...)  ──►
                               4. Verify proof
                               5. Store handle
                               6. Emit FHE ops ──────►  7. Compute on ciphertext
                               8. ◄────────────────────  Encrypted result
                               9. Store result handle
                               10. Set ACL permissions
```

---

## Encrypted Types

| Type | Plaintext equivalent | Max value | Used for |
|------|---------------------|-----------|---------|
| `euint8` | `uint8` | 255 | Dispute votes (0/1) |
| `euint64` | `uint64` | ~1.8 × 10¹⁹ | Monetary amounts (in cents) |
| `ebool` | `bool` | true/false | Conditional selection |

Veil stores all amounts as cents (`uint64`). $184 trillion max — more than enough.

Why cents? FHE integers are unsigned. Storing `$30.00` as `3000` (cents) avoids:
- Decimal/float handling in Solidity
- Underflow when subtracting shares
- Any ambiguity in amount representation

The frontend always divides by 100 before display. Always multiplies by 100 before encrypting.

---

## Core FHE Operations

### Creating encrypted values

```solidity
// From external user input (the correct pattern — always validate)
euint64 amount = FHE.fromExternal(inputHandle, inputProof);

// From a plaintext constant (only safe for known values)
euint64 zero = FHE.asEuint64(0);
euint64 hundred = FHE.asEuint64(100);
```

### Arithmetic

```solidity
euint64 total  = FHE.add(a, b);      // a + b
euint64 diff   = FHE.sub(a, b);      // a - b (wraps on underflow — be careful)
euint64 scaled = FHE.mul(a, b);      // a * b (expensive — avoid when possible)
```

### Comparisons (return ebool)

```solidity
ebool isGreater  = FHE.gt(a, b);   // a > b
ebool isEqual    = FHE.eq(a, b);   // a == b
ebool isPositive = FHE.gt(a, FHE.asEuint64(0));
```

### Conditional selection

```solidity
// if condition then trueVal else falseVal — all encrypted
euint64 result = FHE.select(condition, trueVal, falseVal);

// Example: take the larger of two values
ebool aIsLarger = FHE.gt(a, b);
euint64 max = FHE.select(aIsLarger, a, b);
```

### Safe subtraction pattern

FHE subtraction wraps on underflow (no revert). Always guard:

```solidity
// WRONG — may underflow
euint64 net = FHE.sub(credit, debit);

// CORRECT — clamp to zero if debit > credit
ebool creditIsLarger = FHE.gt(credit, debit);
euint64 net = FHE.select(creditIsLarger, FHE.sub(credit, debit), FHE.asEuint64(0));
```

---

## Access Control (ACL)

Every ciphertext has an Access Control List. Without ACL entries, a ciphertext is unusable — even by the contract that created it.

```solidity
// After creating or modifying any ciphertext:
FHE.allowThis(handle);              // contract can use in future calls — ALWAYS do this

// To let a user decrypt:
FHE.allow(handle, userAddress);     // user can request decryption via Gateway

// To let another contract use it:
FHE.allow(handle, otherContract);   // other contract can compute on it
```

**Common mistake:** Forgetting `FHE.allowThis()` after storing a ciphertext in a mapping. The next call that tries to use it will fail.

**Rule of thumb:** Every line that produces or updates a ciphertext should be immediately followed by ACL calls.

```solidity
// Good pattern
_credits[groupId][member] = FHE.add(_credits[groupId][member], share);
FHE.allowThis(_credits[groupId][member]);   // ← immediately after
FHE.allow(_credits[groupId][member], member);
```

---

## Input Validation Pattern

External users provide encrypted inputs as `externalEuint64` with an `inputProof`. The proof cryptographically binds the ciphertext to:
- The caller's address
- The target contract address
- A nonce (prevents replay)

```solidity
function addExpense(
    externalEuint64 inputAmount,
    bytes calldata inputProof,
    // ... other params
) external {
    // This validates the proof and converts to a usable euint64
    euint64 amount = FHE.fromExternal(inputAmount, inputProof);

    // Now safe to use
    FHE.allowThis(amount);
    // ...
}
```

Never accept raw `euint64` from external callers — only `externalEuint64 + bytes proof`.

---

## Decryption: Two Patterns

### User decryption (private — EIP-712)

The user signs a typed data message in their wallet. The Gateway returns the plaintext only to them, locally in their browser. This is how balance reveal works.

```typescript
// Frontend — lib/fhe/decrypt.ts
const { publicKey, privateKey } = instance.generateKeypair();
const eip712 = instance.createEIP712(publicKey, CONTRACT_ADDRESS);
const signature = await walletClient.signTypedData(eip712);

// Contract returns the encrypted handle
const handle = await readContract({ ... functionName: 'getMyBalance' });

// Decrypt locally — plaintext never leaves the browser
const plaintext = instance.decrypt(CONTRACT_ADDRESS, handle);
```

### Public decryption (Gateway callback)

Used for dispute results — the aggregate vote count becomes public after the deadline.

```solidity
// Request public decryption — Gateway calls back after processing
Gateway.requestDecryption(
    keepVotesHandle,
    removeVotesHandle,
    this.handleResolution.selector,
    disputeId
);

// Gateway calls this function with plaintext values
function handleResolution(
    uint256 disputeId,
    uint64 keepVotes,       // ← now plaintext (aggregate only)
    uint64 removeVotes
) external onlyGateway {
    bool removed = removeVotes > keepVotes;
    // ...
}
```

---

## FHEVM in Tests (Mock Mode)

Local Hardhat tests run in mock mode. FHE operations are simulated synchronously without real encryption. This makes tests fast but provides no cryptographic guarantees.

```typescript
// test/BalanceManager.test.ts
import { initDecryptionOracle } from "@fhevm/hardhat-plugin/lib/utils/initDecryptionOracle";

before(async function() {
  await initDecryptionOracle();  // required for mock decryption in tests
});

it("should update member balance on expense", async function() {
  const amount = 3000n;  // $30.00 in cents
  const encInput = await instance.createEncryptedInput(CONTRACT, userAddr);
  encInput.add64(amount);
  const { handles, inputProof } = await encInput.encrypt();

  await expenseTracker.addExpense(
    groupId, handles[0], inputProof, "Dinner", "food"
  );

  // In mock mode, decrypt directly
  const balance = await balanceManager.getMyBalance(groupId);
  const decrypted = instance.decrypt(CONTRACT, balance);
  expect(decrypted).to.equal(amount);
});
```

Always run full integration tests on Sepolia before submitting — mock mode does not catch all ACL errors.

---

## Gas Cost Reference

FHE operations are more expensive than plaintext equivalents. Rough estimates on Sepolia:

| Operation | Approximate gas |
|-----------|----------------|
| `FHE.fromExternal` | ~100,000 |
| `FHE.add(euint64, euint64)` | ~80,000 |
| `FHE.sub(euint64, euint64)` | ~80,000 |
| `FHE.gt(euint64, euint64)` | ~120,000 |
| `FHE.select(ebool, euint64, euint64)` | ~150,000 |
| `FHE.allowThis` | ~20,000 |
| `FHE.allow` | ~25,000 |

Design implication: minimise FHE operations per transaction. The BalanceManager updates are the most gas-intensive part of Veil — each `addExpense` call runs FHE add + allowThis + allow per member in the split.

---

## Common Mistakes

**1. Missing `FHE.allowThis` after update**
```solidity
// WRONG
mapping(uint256 => euint64) balances;
balances[id] = FHE.add(balances[id], amount);
// Next call to use balances[id] will fail

// CORRECT
balances[id] = FHE.add(balances[id], amount);
FHE.allowThis(balances[id]);
```

**2. Accepting `euint64` directly from external input**
```solidity
// WRONG — ciphertext not bound to caller
function bad(euint64 amount) external { ... }

// CORRECT
function good(externalEuint64 amount, bytes calldata proof) external {
    euint64 validated = FHE.fromExternal(amount, proof);
}
```

**3. Subtraction underflow**
```solidity
// WRONG — wraps silently
euint64 result = FHE.sub(a, b);  // if b > a, result wraps to max uint64

// CORRECT
ebool safe = FHE.gt(a, b);
euint64 result = FHE.select(safe, FHE.sub(a, b), FHE.asEuint64(0));
```

**4. Forgetting `FHE.allow` for user decryption**
```solidity
// WRONG — user can't decrypt their own balance
_balances[user] = FHE.add(_balances[user], amount);
FHE.allowThis(_balances[user]);
// Missing: FHE.allow(_balances[user], user);

// CORRECT
_balances[user] = FHE.add(_balances[user], amount);
FHE.allowThis(_balances[user]);
FHE.allow(_balances[user], user);
```

---

## Resources

- [Zama FHEVM Docs](https://docs.zama.org/protocol)
- [fhevm-solidity GitHub](https://github.com/zama-ai/fhevm-solidity)
- [FHEVM Hardhat Template](https://github.com/zama-ai/fhevm-hardhat-template)
- [FHEVM React Template](https://github.com/zama-ai/fhevm-react-template)
- [Zama Discord](https://discord.gg/zama) — #developers channel