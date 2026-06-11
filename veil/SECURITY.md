# Security Policy

## Overview

Veil handles encrypted financial data on-chain. Security is not a feature — it is the core product promise. This document describes what we protect, how we protect it, and how to report vulnerabilities.

---

## What We Protect

### On-Chain (FHE Layer)
All monetary values are encrypted using Zama's FHEVM before leaving the user's browser and remain encrypted throughout their lifetime on-chain. This includes:

- Individual expense amounts
- Each member's share of an expense
- Running balance (credit and debit) per member per group
- Settlement assignments
- Dispute votes

The Zama coprocessor performs all arithmetic on ciphertext. No plaintext amounts ever exist on the blockchain or in the coprocessor's public output.

### Off-Chain (Application Layer)
- Twitter ID → wallet address mappings (Supabase, access-controlled)
- User notification preferences
- Invite link tokens (time-limited, single-use)

Off-chain data does not include any financial amounts. Amounts exist only on-chain as ciphertext.

---

## Threat Model

### In Scope

| Threat | Mitigation |
|--------|-----------|
| Validator or node operator reading amounts | FHE encryption — data is ciphertext at all times, even during EVM execution |
| Group member reading another member's balance | ACL enforced at contract level — `FHE.allow` scoped per address |
| Replay attack using a captured encrypted input | `inputProof` cryptographically binds ciphertext to caller address + contract + nonce |
| Forged Twitter handle to impersonate a member | Wallet signature required at OAuth link time — only the wallet owner can link their address |
| Unauthorised contract-to-contract calls | `onlyXxx` access modifiers on all cross-contract functions |
| Griefing via repeated expense disputes | One active dispute per expense enforced at contract level |
| Settlement manipulation by the creator | Settlement creator cannot unilaterally modify assignments after creation — all on-chain |
| Drain funds via malicious settlement routing | SettlementEngine reads balances from BalanceManager — no external amount inputs in the settlement flow |

### Out of Scope

- Attacks requiring physical access to the user's device or browser
- Wallet seed phrase compromise (user responsibility)
- Zama protocol or KMS vulnerabilities (report to Zama directly)
- Social engineering attacks against users

---

## Access Control Model

Every ciphertext has explicit access control. The rules are:

```
FHE.allowThis(handle)       → contract can use ciphertext in future calls
FHE.allow(handle, addr)     → specific address can request decryption

Expense amount:             FHE.allowThis only — nobody can decrypt
Member balance:             FHE.allowThis + FHE.allow(handle, member) — member only
Settlement assignment:      FHE.allow(handle, payer) + FHE.allow(handle, recipient)
Dispute vote (individual):  FHE.allowThis only — never decrypted
Dispute vote (aggregate):   Public decryption requested after deadline — result only
```

---

## What Is Public

The following information is permanently public on-chain and should be treated as such:

- Group names and descriptions
- Group member wallet addresses
- Who paid each expense (address only, no amount)
- Expense descriptions and categories
- Expense timestamps
- Settlement event status (open/closed)
- Who has settled vs who has not (boolean, no amounts)
- Trust scores (final number and tier)
- Dispute outcomes (keep/remove — not individual votes)

Users should not add sensitive information to plaintext fields (expense descriptions, group names).

---

## Off-Chain Data

The backend (Supabase) stores no financial data. It stores:

- `twitter_id → wallet_address` mapping — used for handle resolution and DM delivery
- Notification preferences — boolean flags only
- Invite tokens — random strings, expiry timestamps

All Supabase tables use Row Level Security (RLS). Financial source of truth is always the chain.

---

## Responsible Disclosure

If you discover a security vulnerability, please do not open a public GitHub issue.

**Email:** security@veil.finance

Include:
- Description of the vulnerability
- Steps to reproduce
- Potential impact assessment
- Any proof-of-concept (do not exploit on mainnet)

We will acknowledge your report within 48 hours and provide a resolution timeline within 7 days.

We do not currently operate a formal bug bounty program, but we recognise significant findings publicly and may provide compensation at our discretion.

---

## Known Limitations

1. **Debt compression complexity** — the greedy matching algorithm in SettlementEngine is O(n²) in member count. Groups larger than ~50 members may see elevated gas costs for compressed settlements.

2. **FHE operation gas cost** — FHE operations are significantly more gas-intensive than plaintext arithmetic. This is inherent to the FHEVM coprocessor model and not a vulnerability.

3. **Gateway decryption latency** — user balance reveal requires a Gateway round-trip. On Sepolia this averages 2–5 seconds. This is expected behaviour.

4. **Mock mode vs production** — local Hardhat tests run in FHEVM mock mode where encryption is simulated. Mock mode does not provide security guarantees — all security testing must be conducted on Sepolia.

---

## Dependency Security

Dependencies are audited on each merge to `main` via GitHub's Dependabot. Critical or high severity advisories block deployment.

To check manually:
```bash
pnpm audit
```

---

## Supported Versions

| Version | Supported |
|---------|-----------|
| Sepolia testnet (current) | Yes |
| Mainnet | Not yet deployed |

Security patches are applied to the current deployment only.