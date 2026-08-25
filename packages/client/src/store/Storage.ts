import { create } from "zustand";

import { AccountsSlice, createAccountsSlice } from "./slices/accountsSlice";
import { BotSlice, createBotSlice } from "./slices/botSlice";
import { createUiSlice, UiSlice } from "./slices/uiSlice";

export type StoreState = BotSlice & UiSlice & AccountsSlice;

export const useStore = create<StoreState>((...args) => ({
  ...createBotSlice(...args),
  ...createUiSlice(...args),
  ...createAccountsSlice(...args),
}));
