# User Flows

Complete documentation of all user journeys in Veil.

## 1. Onboarding Flow

### Step 1: Landing Page

- User visits veil.app
- Sees brief overview of what Veil is
- Clicks "Get Started"

### Step 2: Wallet Connection

- Wallet selector appears (RainbowKit)
- User connects MetaMask/WalletConnect/other
- Wallet address confirmed

### Step 3: Twitter Linking (Optional)

- User clicks "Link Twitter Account"
- Twitter OAuth flow
- Handle saved to profile
- Friends can now find/invite via Twitter handle

### Outcome

- User account created in Supabase
- Trust score initialized to 50
- Redirected to dashboard

---

## 2. Create Group Flow

### Step 1: Dashboard → Create Group

- Click "Create New Group" button
- Modal/page: "New Group"

### Step 2: Fill Group Details

- Enter group name (e.g., "Roommates")
- Enter description (optional)
- Add initial members (optional)

### Step 3: Deploy Group

- Submit form
- Contract creates group (GroupRegistry.createGroup)
- Creator automatically added as member
- Group ID returned and stored

### Step 4: Redirect to Group

- Show group dashboard
- Display balance card (locked/encrypted)
- Show empty expenses list
- Show invite link

### Outcome

- New group on chain
- Local Supabase record created
- Group ready for expenses

---

## 3. Add Expense Flow

### Step 1: Expense Form

- User navigates to group → Expenses
- Sees "Add Expense" form
- Enters:
  - Description (e.g., "Dinner")
  - Amount (USD, e.g., 50.00)
  - Participants (checkboxes of group members)

### Step 2: Encrypt & Sign

- Frontend encrypts amount (50.00 → 5000 cents) with FHE
- Show preview: "Encrypted: [hex...]"
- User clicks "Add Expense"
- Wallet prompts for signature (EIP-712)

### Step 3: Submit to Contract

- Send ExpenseTracker.addExpense() with:
  - groupId
  - encryptedAmount
  - description (public)
  - participants[]
- Contract stores encrypted euint64

### Step 4: Confirm

- Transaction confirmed
- Expense added to feed
- Refresh balance (remains encrypted)
- Toast: "Expense added"

### Outcome

- Expense stored encrypted on chain
- No one (except FHE) knows the amount
- Description public for reference

---

## 4. Reveal Balance Flow

### Step 1: Balance Card - Locked State

- User sees balance card with "\*\*\*\*" (locked)
- Clicking "Reveal Balance" button triggers flow

### Step 2: Sign to Decrypt

- Wallet prompts for EIP-712 signature
- Message says: "Authorize balance decryption for this group"
- User signs

### Step 3: Contract Decrypts

- Frontend sends signature to BalanceManager.revealBalance(groupId)
- Contract uses signature to verify user authorization
- Contract performs FHE operations:
  - Sum all expenses where user is payer
  - Subtract all expenses where user is participant
  - Returns decrypted balance
- Frontend receives plaintext cents value

### Step 4: Display Balance

- Convert cents to USD (5000 → $50.00)
- Display in balance card
- Show breakdown (optional): per-member debts
- Balance remains visible for 5 minutes
- Auto-lock after 300s (user must re-reveal)

### Outcome

- User sees their balance privately
- No other user/validator can decrypt
- Balance auto-locks for security

---

## 5. Create Settlement Flow

### Step 1: Settlement Initiation

- Navigate to group → Settle
- Click "Create Settlement"
- Select cutoff date (expenses before this date)

### Step 2: Compress Debt

- Contract calls SettlementEngine.createSettlement(groupId, cutoffTimestamp)
- Settlement computes net balances:
  - For each member: compute total paid - total owed
  - Use FHE to keep amounts encrypted during computation
- Greedy debt compression algorithm creates minimal payment set
- Example:
  - Alice owes $20
  - Bob owes $15
  - Charlie is owed $30
  - → Charlie receives $20 from Alice + $10 from Bob
  - → 2 payments instead of 3

### Step 3: Display Payments

- Frontend shows list of suggested payments:
  - "Alice pays Charlie $20"
  - "Bob pays Charlie $10"
- Each payment has "Pay" button

### Step 4: Manual Payments

- User clicks "Pay" for their payment
- Payment flow (see below)

### Outcome

- Settlement created and stored on chain
- Optimal payment plan generated
- Payments can be recorded individually

---

## 6. Make Payment Flow

### Step 1: Payment Modal

- User clicks "Pay" button on a payment
- Modal shows:
  - From: Alice
  - To: Charlie
  - Amount: $20.00
  - Confirm/Cancel

### Step 2: Confirm Payment

- User clicks "Confirm Pay"
- Wallet prompts for signature (no gas needed if off-chain)
- Or transaction if on-chain recording needed

### Step 3: Record Payment

- Frontend calls SettlementEngine.recordPayment(groupId, from, to, amount)
- Transaction confirmed
- Payment marked as completed

### Step 4: Update State

- Payment removed from settlement list
- Trust scores updated (for reliability)
- Notification sent to payer/recipient
- Balance updated (settled amount deducted)

### Outcome

- Payment recorded on chain
- Debt cleared
- Trust scores increased for timely payment

---

## 7. Flag Expense (Dispute) Flow

### Step 1: Suspicious Expense

- User sees expense in feed
- Clicks flag icon on expense card

### Step 2: Submit Flag

- Modal: "Report Expense"
- Optional reason text (e.g., "Amount seems wrong")
- Click "Flag"
- Request sent to DisputeResolver.flagExpense(groupId, expenseIndex)

### Step 3: Anonymous Voting

- Dispute created (flaggedBy remains private)
- Other group members can vote anonymously
- Voting period: 48 hours (off-chain, stored in Supabase)
- Each member votes: "Approve" or "Reject"
- Votes encrypted (FHE)

### Step 4: Resolve

- After voting period, tally votes
- If majority rejects: expense canceled, balances refunded
- If majority approves: expense remains, dispute closed

### Outcome

- Fraudulent expenses can be caught
- Process is anonymous (no voter exposure)
- Majority rules

---

## 8. View Trust Score Flow

### Step 1: Profile Page

- User clicks their profile
- Sees profile section with trust score

### Step 2: View Score

- Display: ⭐ 85 Trust Score
- Color coded:
  - Red (0-40): Low trust
  - Amber (40-70): Medium trust
  - Green (70-100): High trust

### Step 3: Breakdown (Optional)

- Click score to see factors (all private):
  - "X expenses settled on time"
  - "Y% of group disputes accepted"
  - "Z days average settlement time"
- All factors remain private in calculation
- Only final score public

### Outcome

- Public reputation visible
- Builds incentives for honest behavior

---

## 9. Invite Member Flow

### Step 1: Group Members Page

- Navigate to group → Members
- See "Invite Member" section

### Step 2: Search by Twitter Handle

- Enter Twitter handle (e.g., "@alice")
- Frontend resolves handle → wallet address (via API)
- If user not found, show error

### Step 3: Generate Invite Link

- Click invite button
- Time-limited invite link generated (24 hour expiry)
- User can copy and send to friend

### Step 4: Join Group

- Friend receives link: veil.app/invite/abc123xyz
- Link validates invite code
- Friend clicks "Join Group"
- GroupRegistry.addMember() called
- Friend added to group

### Outcome

- New member added to group
- Can now see and add expenses
- Trust score initialized if new user

---

## Summary Table

| Flow              | Entry Point  | Key Actions                       | Duration |
| ----------------- | ------------ | --------------------------------- | -------- |
| Onboarding        | Landing page | Connect wallet, link Twitter      | 2-3 min  |
| Create Group      | Dashboard    | Fill form, deploy contract        | 1-2 min  |
| Add Expense       | Group page   | Form → Encrypt → Sign → Submit    | 1-2 min  |
| Reveal Balance    | Balance card | Click button → Sign → Decrypt     | 30 sec   |
| Create Settlement | Settle tab   | Select cutoff → Compute → Display | 1 min    |
| Make Payment      | Settlement   | Click Pay → Confirm → Record      | 1 min    |
| Flag Expense      | Expense feed | Click flag → Submit reason        | 30 sec   |
| View Score        | Profile      | Navigate → Display                | Instant  |
| Invite Member     | Members tab  | Enter handle → Generate link      | 1 min    |
