/**
 * TypeScript types for contracts
 * Mirrors Solidity structs
 */

export interface Group {
  creator: string;
  name: string;
  description: string;
  createdAt: number;
  active: boolean;
}

export interface Expense {
  payer: string;
  amount: string; // encrypted euint64
  description: string;
  participants: string[];
  timestamp: number;
  disputed: boolean;
}

export interface Settlement {
  groupId: number;
  cutoffTimestamp: number;
  payments: Payment[];
  finalized: boolean;
  createdAt: number;
}

export interface Payment {
  from: string;
  to: string;
  amount: number; // in cents
  completed: boolean;
  completedAt: number;
}

export interface Dispute {
  groupId: number;
  expenseIndex: number;
  flaggedBy: string;
  reason: string;
  flaggedAt: number;
  resolved: boolean;
  approved: boolean;
}

export interface Recurring {
  creator: string;
  groupId: number;
  amount: string; // encrypted euint64
  participants: string[];
  description: string;
  frequency: number;
  startDate: number;
  nextExecution: number;
  active: boolean;
}

export interface Balance {
  member: string;
  groupId: number;
  amountCents: number;
  locked: boolean;
  revealedAt?: number;
}
