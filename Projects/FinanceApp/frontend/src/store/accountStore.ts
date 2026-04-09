import { create } from 'zustand';
import { accountsApi } from '../api/accounts';
import type { Account, AccountDetail } from '../types';

interface AccountStore {
  accounts: Account[];
  selectedAccount: AccountDetail | null;
  loading: boolean;
  error: string | null;
  fetchAccounts: () => Promise<void>;
  fetchAccount: (id: number) => Promise<void>;
  addAccount: (account: Account) => void;
  updateAccount: (account: Account) => void;
  removeAccount: (id: number) => void;
  setSelectedAccount: (account: AccountDetail | null) => void;
}

export const useAccountStore = create<AccountStore>((set) => ({
  accounts: [],
  selectedAccount: null,
  loading: false,
  error: null,

  fetchAccounts: async () => {
    set({ loading: true, error: null });
    try {
      const accounts = await accountsApi.getAll();
      set({ accounts, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  fetchAccount: async (id: number) => {
    set({ loading: true, error: null });
    try {
      const account = await accountsApi.getById(id);
      set({ selectedAccount: account, loading: false });
    } catch (e) {
      set({ error: (e as Error).message, loading: false });
    }
  },

  addAccount: (account) => set((s) => ({ accounts: [...s.accounts, account] })),
  updateAccount: (account) =>
    set((s) => ({ accounts: s.accounts.map((a) => (a.id === account.id ? account : a)) })),
  removeAccount: (id) => set((s) => ({ accounts: s.accounts.filter((a) => a.id !== id) })),
  setSelectedAccount: (account) => set({ selectedAccount: account }),
}));
