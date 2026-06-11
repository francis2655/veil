# GitHub Copilot Instructions — Veil

## Project Overview

Veil is a confidential group expense-splitting protocol (Splitwise on FHE) built on Zama's FHEVM. Every payment amount is encrypted end-to-end using Fully Homomorphic Encryption. No group member, validator, or third party can read anyone's financial data except their own.

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Solidity · Zama FHEVM · wagmi v2 · viem · RainbowKit · Supabase · NextAuth.js · Hardhat · Sepolia testnet

---

## Monorepo Structure

```
veil/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                        # runs tests on PR
│   │   └── deploy.yml                    # deploys contracts to Sepolia
│   └── copilot-instructions.md           # this file
│
├── packages/
│   ├── contracts/                        # Hardhat project
│   │   ├── contracts/
│   │   │   ├── GroupRegistry.sol         # group creation and membership
│   │   │   ├── ExpenseTracker.sol        # encrypted expense storage
│   │   │   ├── BalanceManager.sol        # FHE balance computation
│   │   │   ├── SettlementEngine.sol      # settlement events + debt compression
│   │   │   ├── DisputeResolver.sol       # anonymous encrypted voting
│   │   │   ├── TrustScore.sol            # public reputation from private history
│   │   │   ├── RecurringExpense.sol      # scheduled auto-split expenses
│   │   │   └── interfaces/
│   │   │       ├── IGroupRegistry.sol
│   │   │       ├── IBalanceManager.sol
│   │   │       ├── IExpenseTracker.sol
│   │   │       └── ISettlementEngine.sol
│   │   ├── deploy/                       # deployment scripts (ordered)
│   │   │   ├── 001_deploy_group_registry.ts
│   │   │   ├── 002_deploy_trust_score.ts
│   │   │   ├── 003_deploy_balance_manager.ts
│   │   │   ├── 004_deploy_expense_tracker.ts
│   │   │   ├── 005_deploy_dispute_resolver.ts
│   │   │   ├── 006_deploy_settlement_engine.ts
│   │   │   └── 007_deploy_recurring_expense.ts
│   │   ├── test/
│   │   │   ├── GroupRegistry.test.ts
│   │   │   ├── ExpenseTracker.test.ts
│   │   │   ├── BalanceManager.test.ts
│   │   │   ├── SettlementEngine.test.ts
│   │   │   ├── DisputeResolver.test.ts
│   │   │   └── TrustScore.test.ts
│   │   ├── tasks/                        # custom Hardhat tasks
│   │   ├── hardhat.config.ts
│   │   └── package.json
│   │
│   └── frontend/                         # Next.js 14 App Router
│       ├── app/
│       │   ├── (auth)/
│       │   │   └── onboarding/
│       │   │       └── page.tsx          # wallet connect + Twitter link
│       │   ├── (app)/
│       │   │   ├── layout.tsx            # app shell with nav + wallet
│       │   │   ├── dashboard/
│       │   │   │   └── page.tsx          # all groups overview
│       │   │   ├── groups/
│       │   │   │   ├── page.tsx          # groups list
│       │   │   │   ├── new/
│       │   │   │   │   └── page.tsx      # create group form
│       │   │   │   └── [id]/
│       │   │   │       ├── page.tsx      # group detail + balance card
│       │   │   │       ├── layout.tsx    # group context provider
│       │   │   │       ├── expenses/
│       │   │   │       │   └── page.tsx  # expense feed + add expense
│       │   │   │       ├── settle/
│       │   │   │       │   └── page.tsx  # settlement creation + payment
│       │   │   │       └── members/
│       │   │   │           └── page.tsx  # member management + invite
│       │   │   └── profile/
│       │   │       └── page.tsx          # trust score + settings
│       │   ├── api/
│       │   │   ├── auth/
│       │   │   │   └── [...nextauth]/
│       │   │   │       └── route.ts      # NextAuth Twitter OAuth
│       │   │   ├── twitter/
│       │   │   │   ├── resolve/
│       │   │   │   │   └── route.ts      # GET ?handle=xxx → walletAddress
│       │   │   │   └── notify/
│       │   │   │       └── route.ts      # POST → send Twitter DM
│       │   │   └── notifications/
│       │   │       └── route.ts          # in-app notification delivery
│       │   ├── layout.tsx                # root layout with providers
│       │   └── page.tsx                  # landing page
│       │
│       ├── components/
│       │   ├── balance/
│       │   │   ├── BalanceCard.tsx       # locked/revealed balance display
│       │   │   ├── RevealButton.tsx      # triggers EIP-712 decryption flow
│       │   │   └── BalanceBreakdown.tsx  # per-member debt breakdown
│       │   ├── expenses/
│       │   │   ├── ExpenseForm.tsx       # add expense with FHE encryption
│       │   │   ├── ExpenseFeed.tsx       # chronological expense list
│       │   │   └── ExpenseCard.tsx       # single expense + flag button
│       │   ├── settlement/
│       │   │   ├── CreateSettlement.tsx  # settlement mode picker + cutoff
│       │   │   ├── SettlementCard.tsx    # active settlement status
│       │   │   └── PayButton.tsx         # on-chain payment trigger
│       │   ├── group/
│       │   │   ├── GroupCard.tsx         # group summary tile
│       │   │   ├── MemberSearch.tsx      # @handle search with resolution
│       │   │   └── InviteLink.tsx        # time-limited invite link generator
│       │   ├── dispute/
│       │   │   ├── DisputeFlag.tsx       # anonymous flag submission
│       │   │   └── DisputeVote.tsx       # encrypted vote UI
│       │   └── shared/
│       │       ├── LockIcon.tsx          # encrypted state indicator
│       │       ├── TrustBadge.tsx        # trust tier display
│       │       ├── Notifications.tsx     # notification bell + dropdown
│       │       └── WalletButton.tsx      # RainbowKit connect wrapper
│       │
│       ├── lib/
│       │   ├── fhe/
│       │   │   ├── instance.ts           # singleton FhevmInstance
│       │   │   ├── encrypt.ts            # encryptAmount() → externalEuint64
│       │   │   └── decrypt.ts            # revealBalance() via EIP-712
│       │   ├── contracts/
│       │   │   ├── abis/                 # generated ABI JSON files
│       │   │   │   ├── GroupRegistry.json
│       │   │   │   ├── ExpenseTracker.json
│       │   │   │   ├── BalanceManager.json
│       │   │   │   ├── SettlementEngine.json
│       │   │   │   ├── DisputeResolver.json
│       │   │   │   └── TrustScore.json
│       │   │   ├── addresses.ts          # deployed contract addresses by network
│       │   │   └── hooks/                # wagmi contract interaction hooks
│       │   │       ├── useGroup.ts
│       │   │       ├── useExpenses.ts
│       │   │       ├── useBalance.ts
│       │   │       ├── useSettlement.ts
│       │   │       └── useTrustScore.ts
│       │   ├── twitter/
│       │   │   └── resolve.ts            # handle → wallet lookup
│       │   ├── supabase/
│       │   │   ├── client.ts             # Supabase client singleton
│       │   │   └── types.ts              # generated DB types
│       │   └── utils/
│       │       ├── format.ts             # currency, address, date formatters
│       │       └── constants.ts          # chain IDs, token addresses, timeouts
│       │
│       ├── hooks/
│       │   ├── useNotifications.ts       # Supabase Realtime subscription
│       │   └── useWallet.ts              # extended wagmi wallet helpers
│       │
│       ├── store/
│       │   ├── balance.ts                # Zustand: revealed balance cache
│       │   └── notifications.ts          # Zustand: notification state
│       │
│       ├── types/
│       │   ├── contracts.ts              # TypeScript types mirroring Solidity structs
│       │   └── api.ts                    # API request/response types
│       │
│       ├── public/
│       ├── next.config.ts
│       ├── tailwind.config.ts
│       ├── tsconfig.json
│       └── package.json
│
├── docs/
│   ├── DESIGN.md                         # visual design system and UI principles
│   ├── ARCHITECTURE.md                   # system architecture deep dive
│   ├── FLOWS.md                          # all user flows documented
│   ├── CONTRACTS.md                      # contract-by-contract reference
│   └── FHE.md                            # FHE concepts, types, and patterns used
│
├── .env.example                          # required env vars with descriptions
├── .gitignore
├── README.md                             # project overview + quickstart
├── CONTRIBUTING.md                       # contribution guidelines
├── SECURITY.md                           # security model + disclosure policy
└── package.json                          # root workspace config
```

---

## Key Conventions Copilot Must Follow

### Solidity
- Always import `@fhevm/solidity/lib/FHE.sol` and `@fhevm/solidity/config/ZamaFHEVMConfig.sol`
- Inherit `SepoliaZamaFHEVMConfig` on every contract
- Use `euint64` for all monetary amounts — stored in **cents** (multiply by 100 before encrypting)
- Always call `FHE.allowThis(handle)` after creating/modifying a ciphertext
- Always call `FHE.allow(handle, addr)` to grant per-user decrypt permission
- Input validation uses `externalEuint64` + `inputProof` pattern — never raw `euint64` from external callers
- Inter-contract calls use `onlyXxx` modifiers for access control (e.g. `onlyExpenseTracker`, `onlySettlementEngine`)
- Deploy order matters: GroupRegistry → TrustScore → BalanceManager → ExpenseTracker → DisputeResolver → SettlementEngine → RecurringExpense

### TypeScript / React
- All FHE operations go through `lib/fhe/` — never inline `@fhevm/sdk` calls in components
- Contract reads use wagmi `useReadContract`, writes use `useWriteContract`
- ABI imports come from `lib/contracts/abis/` — never hardcode ABIs in components
- Contract addresses come from `lib/contracts/addresses.ts` — keyed by chainId
- Amounts displayed to users are always in dollars (divide cents by 100)
- Locked balance state renders `****` — never show zeros for unloaded balances
- EIP-712 signatures are always triggered by explicit user action (button click) — never automatic
- Auto-lock balance after 300 seconds of reveal (5 minutes)

### API Routes
- Twitter handle resolution: `GET /api/twitter/resolve?handle=xxx`
- Twitter DM: `POST /api/twitter/notify` with `{ recipientTwitterId, message }`
- All API routes validate wallet ownership before sensitive operations
- Supabase is the only persistent store — chain is source of truth for financial data

### Environment Variables (from .env.example)
```
# Contracts
MNEMONIC=
INFURA_API_KEY=
ETHERSCAN_API_KEY=

# Frontend
NEXT_PUBLIC_CHAIN_ID=11155111
NEXT_PUBLIC_GATEWAY_URL=
NEXT_PUBLIC_GROUP_REGISTRY_ADDRESS=
NEXT_PUBLIC_EXPENSE_TRACKER_ADDRESS=
NEXT_PUBLIC_BALANCE_MANAGER_ADDRESS=
NEXT_PUBLIC_SETTLEMENT_ENGINE_ADDRESS=
NEXT_PUBLIC_DISPUTE_RESOLVER_ADDRESS=
NEXT_PUBLIC_TRUST_SCORE_ADDRESS=

# Auth
NEXTAUTH_SECRET=
NEXTAUTH_URL=
TWITTER_CLIENT_ID=
TWITTER_CLIENT_SECRET=
TWITTER_BEARER_TOKEN=

# Database
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

---

## FHE Quick Reference

```solidity
// Encrypt input (called with externalEuint64 from client)
euint64 val = FHE.fromExternal(inputHandle, inputProof);

// Arithmetic
euint64 sum   = FHE.add(a, b);
euint64 diff  = FHE.sub(a, b);
euint64 prod  = FHE.mul(a, b);

// Comparison (returns ebool)
ebool gt  = FHE.gt(a, b);
ebool eq  = FHE.eq(a, b);

// Conditional
euint64 result = FHE.select(condition, trueVal, falseVal);

// Access control — ALWAYS do this after creating a handle
FHE.allowThis(handle);          // contract can use it in future calls
FHE.allow(handle, userAddr);    // user can request decryption
```

---

## Data Privacy Model

| Field | Visibility |
|-------|-----------|
| Group names, descriptions | Public |
| Member wallet addresses | Public |
| Who paid each expense | Public (address only) |
| Expense descriptions, categories | Public |
| Expense amounts | **Private** — euint64, never decrypted |
| Member balances | **Private** — only that member via EIP-712 |
| Settlement assignments | **Private** — only payer + recipient |
| Dispute votes | **Private** — only aggregate result revealed |
| Trust score number | Public |
| What generated the trust score | **Private** |