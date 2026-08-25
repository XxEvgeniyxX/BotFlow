import { useParsedChannelsActions, usePromptsActions, useTargetChannelsActions, useSourceChannelsActions, useCurrentBotActions } from "@/store/actions";
import { useStore } from "@/store/Storage";

// Bot
export const useCurrentBot = () => {
  return {
    currentBot: useStore((state) => state.currentBot),
    setCurrentBot: useStore((state) => state.setCurrentBot),
    setCurrentBotId: useStore((state) => state.setCurrentBotId),
    updateCurrentBot: useStore((state) => state.updateCurrentBot),
    clearCurrentBot: useStore((state) => state.clearBot),
    ...useCurrentBotActions()
  }
}
export const useCurrentBotId = () => useStore((state) => state.currentBotId);
export const useSourceChannels = () => {
  return {
    sourceChannels: useStore((state) => state.sourceChannels),
    setSourceChannels: useStore((state) => state.setSourceChannels),
    addSourceChannel: useStore((state) => state.addSourceChannel),
    deleteSourceChannel: useStore((state) => state.deleteSourceChannel),
    ...useSourceChannelsActions()
  }
}
export const useTargetChannels = () => {
  return {
    targetChannels: useStore((state) => state.targetChannels),
    addTargetChannel: useStore((state) => state.addTargetChannel),
    setTargetChannels: useStore((state) => state.setTargetChannels),
    deleteTargetChannel: useStore((state) => state.deleteTargetChannel),
    ...useTargetChannelsActions()
  }
};
export const usePrompts = () => {
  return {
    prompts: useStore((state) => state.prompts),
    addPrompt: useStore((state) => state.addPrompt),
    setPrompts: useStore((state) => state.setPrompts),
    ...usePromptsActions()
  }
}
export const useParsedChannels = () => {
  return {
    parsedChannelsIds: useStore((state) => state.parsedChannelsIds),
    parsedChannelsTitles: useStore((state) => state.parsedChannelsTitles),
    ...useParsedChannelsActions()
  }
}

// Accounts
export const useAccountStatuses = () => {
    return {
        accountStatuses: useStore((state) => state.AccountStatuses)
    }   
}


// UI
export const useSection = () => {
    return {
        activeSection: useStore((state) => state.activeSection)
    }
}
export const useServerStatus = () => {
    return {
        serverStatus: useStore((state) => state.serverStatus),
        setStatus: useStore((state) => state.setServerStatus)
    }
}
export const useManagement_selectedTab = () => {
  return {
    selectedTabId: useStore((state) => state.management_selectedTab),
    setTabId: useStore((state) => state.setManagement_selectedTab),
  }
}