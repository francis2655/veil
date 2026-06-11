# Contributing to Veil

Thank you for your interest in contributing. This document covers everything you need to get started.

---

## Repository Structure

Veil is a monorepo with two packages:

- `packages/contracts` — Solidity smart contracts (Hardhat + FHEVM)
- `packages/frontend` — Next.js 14 frontend

All PRs target the `main` branch. Direct commits to `main` are not permitted.

---

## Getting Started

```bash
git clone https://github.com/YOUR_ORG/veil
cd veil
pnpm install
cp .env.example .env
# fill in .env values
pnpm chain          # terminal 1 — local node
pnpm deploy:localhost  # terminal 2
pnpm dev            # terminal 3
```

Node.js v20 or v22 required (even-numbered LTS only).

---

## Branch Naming

```
feat/short-description       # new feature
fix/short-description        # bug fix
chore/short-description      # tooling, deps, config
docs/short-description       # documentation only
test/short-description       # tests only
refactor/short-description   # refactor, no behaviour change
```

---

## Commit Messages

Follow Conventional Commits:

```
feat(contracts): add RecurringExpense contract
fix(frontend): balance card not locking after timeout
chore: upgrade @fhevm/sdk to latest
docs: update FHE.md with coprocessor flow diagram
test(contracts): add BalanceManager edge case tests
```

Format: `type(scope): description` — lowercase, present tense, no period.

Scopes: `contracts`, `frontend`, `docs`, `ci`, `deps`

---

## Pull Requests

### Before Opening a PR

- [ ] All tests pass: `pnpm test`
- [ ] No lint errors: `pnpm lint`
- [ ] Frontend builds: `pnpm build`
- [ ] New contracts have corresponding tests
- [ ] New API routes have input validation
- [ ] Sensitive data never logged or exposed in error messages

### PR Description Template

```markdown
## What
[One sentence describing what this PR does]

## Why
[Why this change is needed]

## How
[Brief description of the approach]

## Testing
[How you tested this — unit tests, manual testing steps]

## Notes
[Anything reviewers should pay attention to]
```

### Review Process

- Every PR requires at least one review approval
- Contracts PRs require extra care — tag a second reviewer for any changes to BalanceManager or SettlementEngine
- Automated CI must pass before merge

---

## Code Standards

### Solidity

- Solidity version: `^0.8.24`
- All contracts inherit `SepoliaZamaFHEVMConfig`
- All monetary values in `euint64`, stored as **cents** (multiply input by 100)
- Always call `FHE.allowThis(handle)` after creating or modifying a ciphertext
- Always call `FHE.allow(handle, userAddr)` when granting per-user decrypt access
- Inter-contract access controlled with `onlyXxx` modifiers — never trust `msg.sender` alone
- Events emitted for every state-changing operation
- NatSpec comments on all public/external functions

```solidity
/// @notice Adds a new expense to a group with an encrypted amount
/// @param groupId The ID of the group
/// @param inputAmount The encrypted amount as externalEuint64
/// @param inputProof The ZK proof validating the encrypted input
/// @param description Public plaintext description of the expense
function addExpense(
    uint256 groupId,
    externalEuint64 inputAmount,
    bytes calldata inputProof,
    string calldata description
) external onlyMember(groupId) { ... }
```

### TypeScript

- Strict TypeScript — no `any`, no `@ts-ignore`
- All FHE operations go through `lib/fhe/` — never inline SDK calls in components
- Amounts in the UI are always dollars — divide cents by 100 before display
- No hardcoded contract addresses — always use `lib/contracts/addresses.ts`
- Custom hooks live in `lib/contracts/hooks/` (contract hooks) or `hooks/` (UI hooks)
- Component files: PascalCase. Util files: camelCase.

### React / Next.js

- App Router only — no Pages Router patterns
- Server Components by default, Client Components (`"use client"`) only when necessary
- No `useEffect` for data fetching — use TanStack Query
- Loading states always handled — no blank screens while data loads
- Error boundaries around all contract interaction components

---

## Testing

### Contracts

```bash
cd packages/contracts
npx hardhat test              # run all tests
npx hardhat test --grep "BalanceManager"   # run specific suite
```

Every contract function needs at least:
- A happy path test
- An access control test (unauthorised caller should revert)
- An edge case test (zero amounts, empty arrays, max values)

FHEVM tests use mock mode locally — FHE operations are simulated synchronously.

### Frontend

```bash
cd packages/frontend
pnpm test         # unit tests (Vitest)
pnpm test:e2e     # end-to-end (Playwright)
```

Component tests for: BalanceCard (locked/revealed states), ExpenseForm (encryption flow), MemberSearch (handle resolution).

---

## Environment Variables

Never commit `.env` files. Use `.env.example` to document required variables with descriptions but no values.

For CI secrets, use GitHub Actions secrets. Do not log environment variables anywhere.

---

## Documentation

If your PR changes a user-facing flow, update the relevant file in `/docs`:

| Changed | Update |
|---------|--------|
| New contract or function | `docs/CONTRACTS.md` |
| Changed user flow | `docs/FLOWS.md` |
| New FHE pattern | `docs/FHE.md` |
| Design change | `docs/DESIGN.md` |
| Architecture change | `docs/ARCHITECTURE.md` |

---

## Security

Do not open public issues for security vulnerabilities. See [SECURITY.md](SECURITY.md) for the responsible disclosure process.

---

## Questions

Open a GitHub Discussion for questions. Use Issues only for bugs and confirmed feature requests.