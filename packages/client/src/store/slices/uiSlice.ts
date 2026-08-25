import type { StateCreator } from "zustand";

import { ClientTypes as CT } from "@/Types/ClientTypes";


export interface UiSlice {
  activeSection: keyof CT.AppSections;
  serverStatus: boolean
  management_selectedTab: string

  setSection: (newSection: keyof CT.AppSections) => void;
  setServerStatus: (newSection: boolean) => void;
  setManagement_selectedTab: (tabId: string) => void;
}

export const createUiSlice: StateCreator<UiSlice> = (set) => ({
  activeSection: "main",
  serverStatus: false,
  management_selectedTab: "0",

  setSection: (newSection) => set({ activeSection: newSection }),
  setServerStatus: (newStatus) => set({ serverStatus: newStatus }),
  setManagement_selectedTab: (tabId) => set({ management_selectedTab: tabId}),
});
