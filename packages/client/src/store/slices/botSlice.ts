import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import type { StateCreator } from "zustand";

type updater<T> = (value: T) => T
export interface BotSlice {
  currentBot: ET.StorageBot | null;
  currentBotId: number | null;
  sourceChannels: ET.SourceChannel[];
  targetChannels: ET.TargetChannel[];
  prompts: ET.Prompt[];
  parsedChannelsIds: number[];
  parsedChannelsTitles: {title: string, id: number}[];

  setCurrentBot: (newBot: ET.StorageBot) => void;
  setCurrentBotId: (newId: number) => void;
  setSourceChannels: (channels: ET.SourceChannel[]) => void;
  setTargetChannels: (channels: ET.TargetChannel[]) => void;
  setPrompts: (prompts: ET.Prompt[]) => void;
  setParsedChannelsIds: (ids: number[]) => void;
  setParsedChannelsTitles: (titles:{title: string, id: number}[]) => void;

  addPrompt: (prompt: ET.Prompt) => void;
  updatePrompt: (prompt: ET.Prompt) => void;
  deletePrompt: (promptId: number) => void;

  addSourceChannel: (channel: ET.SourceChannel) => void;
  updateSourceChannel: (channel: ET.SourceChannel) => void;
  deleteSourceChannel: (channelId: number) => void;

  addTargetChannel: (channel: ET.TargetChannel) => void;
  updateTargetChannel: (channel: ET.TargetChannel) => void;
  deleteTargetChannel: (channelId: number) => void;

  updateCurrentBot: (updater: ET.StorageBot | updater<ET.StorageBot | null>) => void
  clearBot: () => void;
}

export const createBotSlice: StateCreator<BotSlice> = (set) => ({
  currentBot: null,
  currentBotId: null,
  sourceChannels: [],
  targetChannels: [],
  prompts: [],
  parsedChannelsIds: [],
  parsedChannelsTitles: [],

  setCurrentBot: (newBot) => set({ currentBot: newBot }),
  setCurrentBotId: (newId) => set({ currentBotId: newId }),
  setSourceChannels: (channels) => set({ sourceChannels: channels }),
  setTargetChannels: (channels) => set({ targetChannels: channels }),
  setPrompts: (prompts) => set({ prompts: prompts }), 
  setParsedChannelsIds: (ids) => set({ parsedChannelsIds: ids}),
  setParsedChannelsTitles: (titles) => set({ parsedChannelsTitles: titles}),

  addPrompt: (prompt) =>
    set((state) => ({ prompts: [...state.prompts, prompt] })),
  updatePrompt: (prompt) => 
    set((state) => {
      return { 
        prompts: state.prompts.map(elem => elem.id === prompt.id ? prompt : elem),
      }
    }),
  deletePrompt: (promptId) =>
    set((state) => ({
      prompts: state.prompts.filter((prompt) => prompt.id !== promptId),
    })),

  addSourceChannel: (channel) =>
    set((state) => ({ sourceChannels: [...state.sourceChannels, channel] })),
  updateSourceChannel: (channel) =>
    set((state) => ({
      sourceChannels: state.sourceChannels.map(elem => elem.id === channel.id ? channel : elem),
    })),
  deleteSourceChannel: (channelId) =>
    set((state) => ({
      sourceChannels: state.sourceChannels.filter(
        (prompt) => prompt.id !== channelId,
      ),
    })),

  addTargetChannel: (channel) =>
    set((state) => ({ targetChannels: [...state.targetChannels, channel] })),
  updateTargetChannel: (channel) =>
    set((state) => ({
      targetChannels: state.targetChannels.map(elem => elem.id === channel.id ? channel : elem)
    })),
  deleteTargetChannel: (channelId) =>
    set((state) => ({
      targetChannels: state.targetChannels.filter(
        (prompt) => prompt.id !== channelId,
      ),
    })),

  updateCurrentBot: (updater) => set((state) => ({
    currentBot: typeof updater === "function" 
      ? updater(state.currentBot) 
      : (updater.id === state.currentBot?.id ? updater : state.currentBot)})),

  clearBot: () => set({ currentBot: null }),
});
 