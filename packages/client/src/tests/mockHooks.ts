import { vi } from 'vitest';

import { useChain, useContentDropdownContainer, useCurrentBot, useModal, useScheme, useTargetChannels, useTelegramAccount } from '@/hooks';


type MockUseModal = ReturnType<typeof useModal>
type MockUseTelegramAccount = ReturnType<typeof useTelegramAccount>
type MockUseChain = ReturnType<typeof useChain>
type MockUseContentDropdownContainer = ReturnType<typeof useContentDropdownContainer>
type MockUseCurrentBot = ReturnType<typeof useCurrentBot>
type MockUseScheme = ReturnType<typeof useScheme>
type MockUseTargetChannels = ReturnType<typeof useTargetChannels>


function createMockUseModal(): MockUseModal  {
  return {
    isOpen: false,
    open: vi.fn(),
    close: vi.fn(),
    onSave: vi.fn()
  };
}
function createMockUseTelegramAccount(): MockUseTelegramAccount {
  return {
    logIn: vi.fn(),
    logOut: vi.fn(),
    isLoading: false,
    error: null,
    authorization: vi.fn()
  };
}
function createMockUseChain(): MockUseChain {
    return {
        isLoading: false,
        chain: {
            id: 34234243,
            sourceChannelId: null,
            targetChannelId: null,
            promptFilterId: null,
            promptRewriteId: null
        },
        getChain: vi.fn(),
        createChain: vi.fn(),
        deleteChain: vi.fn(),
        updateChain: vi.fn(),
    }
}
function createMockUseContentDropdownContainer(): MockUseContentDropdownContainer {
    return {
        isOpen: false,
        isContentVisible: false,
        openSchemesContainer: vi.fn(),
        closeSchemesContainer: vi.fn()
    }
}
function createMockUseCurrentBot(): MockUseCurrentBot {
    return {
        getById: vi.fn(),
        updateCurrentBotFromServer: vi.fn(),
        currentBot: null,
        setCurrentBot: vi.fn(),
        setCurrentBotId: vi.fn(),
        updateCurrentBot: vi.fn(),
        clearCurrentBot: vi.fn(),
    }
}
function createMockUseScheme(): MockUseScheme {
    return {
        scheme: undefined,
        isLoading: false,
        getScheme: vi.fn().mockResolvedValue(undefined),
        createScheme: vi.fn(),
        updateScheme: vi.fn(),
        deleteScheme: vi.fn(),
        updateState: vi.fn(),
    }
}
function createMockUseTargetChannels(): MockUseTargetChannels {
    return {
        createOnServer: vi.fn(),
        updateAll: vi.fn(),
        targetChannels: [],
        addTargetChannel: vi.fn(),
        setTargetChannels: vi.fn(),
        deleteTargetChannel: vi.fn(),
    }
}

export { createMockUseModal, createMockUseTelegramAccount, createMockUseChain, createMockUseContentDropdownContainer, createMockUseCurrentBot, createMockUseScheme, createMockUseTargetChannels }
export type { MockUseModal, MockUseTelegramAccount, MockUseChain, MockUseContentDropdownContainer, MockUseCurrentBot, MockUseScheme, MockUseTargetChannels }
