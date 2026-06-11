// Mock data for frontend development
// Later replaced with contract/API calls

export interface User {
  address: string;
  twitterHandle?: string;
  trustScore: number;
  createdAt: Date;
}

export interface GroupMember {
  address: string;
  role: "creator" | "member";
  joinedAt: Date;
  twitterHandle?: string;
}

export interface Group {
  id: string;
  name: string;
  description?: string;
  creator: string;
  members: GroupMember[];
  createdAt: Date;
  currency: "USD";
}

export interface Expense {
  id: string;
  groupId: string;
  payer: string;
  description: string;
  amountCents: number; // stored in cents
  participants: string[]; // addresses
  createdAt: Date;
  settled: boolean;
}

export interface Settlement {
  id: string;
  groupId: string;
  createdAt: Date;
  cutoffDate: Date;
  payments: Payment[];
  status: "pending" | "completed";
}

export interface Payment {
  id: string;
  settlementId: string;
  from: string;
  to: string;
  amountCents: number;
  status: "pending" | "completed";
}

// Mock user
export const mockCurrentUser: User = {
  address: "0xAda...9f12",
  twitterHandle: "@ada_eth",
  trustScore: 85,
  createdAt: new Date("2024-01-15"),
};

// Mock groups
export const mockGroups: Record<string, Group> = {
  "group-1": {
    id: "group-1",
    name: "Roommates",
    description: "Shared apartment expenses",
    creator: "0xAda...9f12",
    members: [
      { address: "0xAda...9f12", role: "creator", joinedAt: new Date(), twitterHandle: "@ada_eth" },
      { address: "0xBay...7c3a", role: "member", joinedAt: new Date(), twitterHandle: "@bayo_" },
      { address: "0xChl...e4d2", role: "member", joinedAt: new Date(), twitterHandle: "@chloe.eth" },
    ],
    createdAt: new Date("2024-01-15"),
    currency: "USD",
  },
  "group-2": {
    id: "group-2",
    name: "Trip to Lagos",
    description: "Holiday expenses",
    creator: "0xAda...9f12",
    members: [
      { address: "0xAda...9f12", role: "creator", joinedAt: new Date() },
      { address: "0xBay...7c3a", role: "member", joinedAt: new Date() },
      { address: "0xEde...f9a1", role: "member", joinedAt: new Date() },
    ],
    createdAt: new Date("2024-02-01"),
    currency: "USD",
  },
};

// Mock expenses
export const mockExpenses: Record<string, Expense[]> = {
  "group-1": [
    {
      id: "exp-1",
      groupId: "group-1",
      payer: "0xAda...9f12",
      description: "Electricity bill",
      amountCents: 12000, // $120.00
      participants: ["0xAda...9f12", "0xBay...7c3a", "0xChl...e4d2"],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      settled: false,
    },
    {
      id: "exp-2",
      groupId: "group-1",
      payer: "0xBay...7c3a",
      description: "Groceries",
      amountCents: 8500, // $85.00
      participants: ["0xAda...9f12", "0xBay...7c3a", "0xChl...e4d2"],
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      settled: false,
    },
    {
      id: "exp-3",
      groupId: "group-1",
      payer: "0xChl...e4d2",
      description: "Internet router",
      amountCents: 5000, // $50.00
      participants: ["0xAda...9f12", "0xBay...7c3a"],
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
      settled: false,
    },
  ],
  "group-2": [
    {
      id: "exp-4",
      groupId: "group-2",
      payer: "0xAda...9f12",
      description: "Flight tickets",
      amountCents: 150000, // $1,500.00
      participants: ["0xAda...9f12", "0xBay...7c3a", "0xEde...f9a1"],
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      settled: false,
    },
  ],
};

// Helper: Format amount for display
export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

// Helper: Calculate balance for a user in a group
export function calculateBalance(
  groupId: string,
  userAddress: string,
  expenses: Expense[]
): number {
  const groupExpenses = expenses.filter(e => e.groupId === groupId);
  let balance = 0;

  groupExpenses.forEach(expense => {
    if (expense.payer === userAddress) {
      // User paid, they're owed money
      balance += expense.amountCents;
    }
    if (expense.participants.includes(userAddress)) {
      // User participated, they owe
      balance -= expense.amountCents / expense.participants.length;
    }
  });

  return Math.round(balance);
}

// Helper: Get debts for settlement
export function getSettlementDebts(groupId: string, expenses: Expense[]) {
  const groupExpenses = expenses.filter(e => e.groupId === groupId && !e.settled);
  const members = mockGroups[groupId]?.members.map(m => m.address) || [];
  
  const balances: Record<string, number> = {};
  members.forEach(addr => {
    balances[addr] = calculateBalance(groupId, addr, groupExpenses);
  });

  return balances;
}
