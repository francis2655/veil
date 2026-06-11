import { create } from "zustand";
import { User, Group, Expense, Settlement, Payment } from "./mockData";

interface UserState {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  walletAddress: string | null;
  setWalletAddress: (address: string | null) => void;
  twitterHandle: string | null;
  setTwitterHandle: (handle: string | null) => void;
}

export const useUserStore = create<UserState>((set) => ({
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),
  walletAddress: null,
  setWalletAddress: (address) => set({ walletAddress: address }),
  twitterHandle: null,
  setTwitterHandle: (handle) => set({ twitterHandle: handle }),
}));

interface GroupState {
  groups: Record<string, Group>;
  expenses: Record<string, Expense[]>;
  settlements: Settlement[];
  
  addGroup: (group: Group) => void;
  updateGroup: (group: Group) => void;
  addExpense: (expense: Expense) => void;
  addSettlement: (settlement: Settlement) => void;
  completePayment: (settlementId: string, paymentId: string) => void;
}

export const useGroupStore = create<GroupState>((set) => ({
  groups: {},
  expenses: {},
  settlements: [],
  
  addGroup: (group) =>
    set((state) => ({
      groups: { ...state.groups, [group.id]: group },
    })),
  
  updateGroup: (group) =>
    set((state) => ({
      groups: { ...state.groups, [group.id]: group },
    })),
  
  addExpense: (expense) =>
    set((state) => ({
      expenses: {
        ...state.expenses,
        [expense.groupId]: [...(state.expenses[expense.groupId] || []), expense],
      },
    })),
  
  addSettlement: (settlement) =>
    set((state) => ({
      settlements: [...state.settlements, settlement],
    })),
  
  completePayment: (settlementId, paymentId) =>
    set((state) => ({
      settlements: state.settlements.map((s) =>
        s.id === settlementId
          ? {
              ...s,
              payments: s.payments.map((p) =>
                p.id === paymentId ? { ...p, status: "completed" } : p
              ),
            }
          : s
      ),
    })),
}));

interface BalanceRevealState {
  revealedBalances: Record<string, { balance: number; revealedAt: Date }>;
  revealBalance: (groupId: string, balance: number) => void;
  lockBalance: (groupId: string) => void;
  isBalanceRevealed: (groupId: string) => boolean;
  getRevealedBalance: (groupId: string) => number | null;
}

export const useBalanceRevealStore = create<BalanceRevealState>((set, get) => ({
  revealedBalances: {},
  
  revealBalance: (groupId, balance) => {
    set((state) => ({
      revealedBalances: {
        ...state.revealedBalances,
        [groupId]: { balance, revealedAt: new Date() },
      },
    }));
    
    // Auto-lock after 5 minutes (300 seconds)
    setTimeout(() => {
      get().lockBalance(groupId);
    }, 300000);
  },
  
  lockBalance: (groupId) =>
    set((state) => {
      const { [groupId]: _, ...rest } = state.revealedBalances;
      return { revealedBalances: rest };
    }),
  
  isBalanceRevealed: (groupId) => {
    const state = get();
    return groupId in state.revealedBalances;
  },
  
  getRevealedBalance: (groupId) => {
    const state = get();
    return state.revealedBalances[groupId]?.balance || null;
  },
}));

interface UIState {
  activeModal: string | null;
  openModal: (modalId: string) => void;
  closeModal: () => void;
  notifications: Array<{ id: string; message: string; type: "success" | "error" | "info" }>;
  addNotification: (message: string, type?: "success" | "error" | "info") => void;
  removeNotification: (id: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  activeModal: null,
  openModal: (modalId) => set({ activeModal: modalId }),
  closeModal: () => set({ activeModal: null }),
  notifications: [],
  addNotification: (message, type = "info") => {
    const id = Date.now().toString();
    set((state) => ({
      notifications: [...state.notifications, { id, message, type }],
    }));
    setTimeout(() => {
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      }));
    }, 3000);
  },
  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),
}));
