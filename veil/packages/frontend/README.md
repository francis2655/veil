# Veil Frontend

Vite React frontend for Veil expense splitting protocol.

## Directory Structure

```
src/              # Vite React entrypoints
├── pages/        # Route page components
├── App.tsx       # Client router and page layout
├── main.tsx      # Vite React entrypoint
└── index.css     # Tailwind CSS entrypoint

components/       # React components
├── balance/      # Balance display
├── expenses/     # Expense management
├── settlement/   # Settlement UI
├── group/        # Group management
├── dispute/      # Dispute resolution
└── shared/       # Shared components

lib/              # Utilities and hooks
├── fhe/          # FHE encryption/decryption
├── contracts/    # Contract interactions
├── twitter/      # Twitter integration
├── supabase/     # Supabase client
└── utils/        # Helpers

hooks/            # Custom React hooks
store/            # Zustand stores
types/            # TypeScript types
```

## Development

### Install Dependencies

```bash
pnpm install
```

### Run Dev Server

```bash
pnpm dev
```

Open http://localhost:5173

### Build for Production

```bash
pnpm build
pnpm start
```

## Key Features

- **Wallet Connection** — RainbowKit + wagmi v2
- **FHE Integration** — Client-side encryption with @fhevm/sdk
- **Contract Interaction** — wagmi hooks for all contract calls
- **State Management** — Zustand for balance/notification state
- **Real-time Updates** — Supabase Realtime for notifications
- **Authentication** — Wallet connect + optional external auth backend

## Environment Variables

See [.env.example](../../.env.example) for required env vars:

- `VITE_CHAIN_ID`
- `VITE_GATEWAY_URL`
- `VITE_*_ADDRESS` (all contract addresses)
- `TWITTER_CLIENT_ID` / `TWITTER_CLIENT_SECRET`
- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`

## Page Routes

| Route                  | Purpose                       |
| ---------------------- | ----------------------------- |
| `/`                    | Landing page                  |
| `/onboarding`          | Wallet connect + Twitter link |
| `/dashboard`           | Group overview                |
| `/groups`              | Groups list                   |
| `/groups/new`          | Create group form             |
| `/groups/:id`          | Group detail                  |
| `/groups/:id/expenses` | Expense feed + add            |
| `/groups/:id/settle`   | Settlement creation           |
| `/groups/:id/members`  | Member management             |
| `/profile`             | User profile + trust score    |

## API Routes

This frontend is now a Vite React application and does not include built-in Next.js API routes. Use an external backend or Supabase for server-side endpoints.

## FHE Patterns

All FHE operations go through `lib/fhe/`:

- `encryptAmount()` — Encrypt cents before sending to contract
- `revealBalance()` — Decrypt balance via EIP-712

See [docs/FHE.md](../../docs/FHE.md) for patterns.

## Components

### Balance Card

```tsx
<BalanceCard groupId={0} />
```

Shows encrypted/revealed balance with reveal button.

### Expense Form

```tsx
<ExpenseForm />
```

Form to add encrypted expense to group.

### Settlement UI

```tsx
<CreateSettlement />
<SettlementCard />
<PayButton />
```

Settlement creation and payment recording.

## Testing

```bash
# Type check
pnpm typecheck

# Lint
pnpm lint
```

## Deployment

```bash
pnpm build
# Deploy dist/ folder to Vercel, Netlify, or similar
```
