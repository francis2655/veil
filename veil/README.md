# Veil

> Confidential group expense splitting, powered by Fully Homomorphic Encryption.

Split bills with friends without anyone seeing each other's amounts. Every figure is encrypted end-to-end — from your browser to the blockchain. Only you can see your own balance.

Built on [Zama's FHEVM](https://github.com/zama-ai/fhevm) for the Zama Developer Program — Mainnet Season 3.

---

## What Makes Veil Different

On Splitwise, your financial data lives on a centralised server. On any standard blockchain, every transaction amount is permanently public. Veil combines both worlds — the usability of Splitwise with the trustlessness of a blockchain — and adds a third layer: **nobody can read the numbers except you**.

- Add an expense → amount encrypted in your browser before it touches the chain
- View your balance → requires your wallet signature, decrypts locally only
- Settle up → you see your own assignment, nobody else sees yours
- Dispute an expense → vote anonymously, only the group outcome is revealed

---

## Features

- **Encrypted expenses** — amounts stored as `euint64` ciphertexts, never in plaintext
- **Personal balance reveal** — EIP-712 signature, zero gas, locally decrypted
- **Smart settlement** — optional debt compression collapses circular debts, fewer transactions
- **Twitter login** — invite frens by `@handle`, not wallet address
- **Group Trust Score** — public reputation built from private payment history
- **Anonymous dispute voting** — flag expenses, vote encrypted, only outcome revealed
- **Recurring expenses** — set rent once, auto-splits every month

---

## Tech Stack

| Layer           | Technology                              |
| --------------- | --------------------------------------- |
| Smart Contracts | Solidity + Zama FHEVM                   |
| Local Dev       | Hardhat + FHEVM Hardhat Plugin          |
| Testnet         | Sepolia                                 |
| Frontend        | Vite + React                            |
| Styling         | Tailwind CSS                            |
| Wallet          | wagmi v2 + viem + RainbowKit            |
| FHE Client      | @fhevm/sdk                              |
| Auth            | Wallet connect + optional external auth |
| Database        | Supabase (PostgreSQL)                   |
| Realtime        | Supabase Realtime                       |
| State           | Zustand + TanStack Query                |

---

## Getting Started

### Prerequisites

- Node.js v20 or v22 (even-numbered LTS only — Hardhat requirement)
- pnpm
- MetaMask with a Sepolia wallet
- Infura account (free tier works)

### Installation

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/veil
cd veil

# Install all workspace dependencies
pnpm install

# Copy env template
cp .env.example .env
# Fill in your values — see Environment Variables section
```

### Local Development

```bash
# Terminal 1 — start local FHEVM node
pnpm chain

# Terminal 2 — deploy contracts to localhost
pnpm deploy:localhost

# Terminal 3 — start frontend
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173).

### Deploy to Sepolia

```bash
# Set Hardhat config variables
npx hardhat vars set MNEMONIC
npx hardhat vars set INFURA_API_KEY
npx hardhat vars set ETHERSCAN_API_KEY   # optional

# Deploy contracts (in order)
pnpm deploy:sepolia

# Update contract addresses in .env
# Then deploy frontend to Vercel
```

---

## Environment Variables

See `.env.example` for the full list with descriptions. Required variables:

```
MNEMONIC                              # 12-word wallet seed phrase
INFURA_API_KEY                        # Infura project key
VITE_CHAIN_ID                        # 11155111 for Sepolia
VITE_GATEWAY_URL                     # Zama Gateway URL
VITE_GROUP_REGISTRY_ADDRESS          # deployed contract address
VITE_EXPENSE_TRACKER_ADDRESS
VITE_BALANCE_MANAGER_ADDRESS
VITE_SETTLEMENT_ENGINE_ADDRESS
VITE_DISPUTE_RESOLVER_ADDRESS
VITE_TRUST_SCORE_ADDRESS
VITE_INFURA_KEY                      # Infura project key for frontend
NEXTAUTH_SECRET
TWITTER_CLIENT_ID
TWITTER_CLIENT_SECRET
VITE_SUPABASE_URL
VITE_SUPABASE_ANON_KEY
```

---

## Project Structure

```
veil/
├── packages/
│   ├── contracts/    # Hardhat + Solidity + FHEVM
│   └── frontend/     # Vite React app
├── docs/             # Architecture, design, flows, contracts
├── README.md
├── CONTRIBUTING.md
└── SECURITY.md
```

Full structure: see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

## Documentation

| Doc                                          | Contents                                                               |
| -------------------------------------------- | ---------------------------------------------------------------------- |
| [docs/DESIGN.md](docs/DESIGN.md)             | Visual design system, colour palette, typography, component principles |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System architecture, data flow, infrastructure                         |
| [docs/FLOWS.md](docs/FLOWS.md)               | All user flows — onboarding through settlement                         |
| [docs/CONTRACTS.md](docs/CONTRACTS.md)       | Contract-by-contract reference, function signatures, events            |
| [docs/FHE.md](docs/FHE.md)                   | FHE primer, types used, access control model, coprocessor flow         |

---

## Smart Contracts

| Contract               | Purpose                                                       |
| ---------------------- | ------------------------------------------------------------- |
| `GroupRegistry.sol`    | Group creation, membership, invite management                 |
| `ExpenseTracker.sol`   | Encrypted expense storage and metadata                        |
| `BalanceManager.sol`   | FHE balance arithmetic per member per group                   |
| `SettlementEngine.sol` | Settlement events, debt compression, payment routing          |
| `DisputeResolver.sol`  | Anonymous flagging, encrypted voting, outcome resolution      |
| `TrustScore.sol`       | Public reputation scores derived from private payment history |
| `RecurringExpense.sol` | Scheduled auto-split expenses                                 |

---

## Scripts

```bash
pnpm chain              # start local Hardhat node
pnpm deploy:localhost   # deploy contracts to localhost
pnpm deploy:sepolia     # deploy contracts to Sepolia
pnpm test               # run contract tests
pnpm dev                # start frontend dev server
pnpm build              # production build
pnpm lint               # lint all packages
```

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md).

---

## License

BSD-3-Clause-Clear — see LICENSE.

_Veil — Private by default. Settled on-chain._
