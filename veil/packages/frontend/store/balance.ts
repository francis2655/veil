import { create } from "zustand";
import { Balance } from "@/types/contracts";

interface BalanceStore {
  balances: Record<string, Balance>;
  setBalance: (key: string, balance: Balance) => void;
  getBalance: (groupId: number, member: string) => Balance | undefined;
  clearBalance: (groupId: number, member: string) => void;
  clearAllBalances: () => void;
}

export const useBalanceStore = create<BalanceStore>((set, get) => ({
  balances: {},
  setBalance: (key: string, balance: Balance) =>
    set((state) => ({
      balances: {
        ...state.balances,
        [key]: balance,
      },
    })),
  getBalance: (groupId: number, member: string) => {
    const key = `${groupId}-${member}`;
    return get().balances[key];
  },
  clearBalance: (groupId: number, member: string) =>
    set((state) => {
      const key = `${groupId}-${member}`;
      const { [key]: _, ...rest } = state.balances;
      return { balances: rest };
    }),
  clearAllBalances: () => set({ balances: {} }),
}));
