import { GeneralTypes as GT } from "@botflow/shared/src/GeneralTypes";
import type { StateCreator } from "zustand";


export interface AccountsSlice {
  AccountStatuses: Record<number, GT.accountStatus>

  setAccountStatus: (apiId: number, status: GT.accountStatus) => void;
}

export const createAccountsSlice: StateCreator<AccountsSlice> = (set) => ({
  AccountStatuses: {},

  setAccountStatus: (apiId, status) => set((state) => ({ 
    ...state, 
    AccountStatuses: { ...state.AccountStatuses, [apiId]: status } 
  })),
});
