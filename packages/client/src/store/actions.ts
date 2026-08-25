import type { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes"
import { useState } from "react"

import { useCurrentBot } from "@/hooks"
import { router } from "@/router/router"

import { useStore } from "./Storage"



export const useParsedChannelsActions = () => {
    const setIds = useStore((state) => state.setParsedChannelsIds)
    const setTitles = useStore((state) => state.setParsedChannelsTitles)
    
    const updateChannelsIds = async () => {
        const responce = await router.getParsedChannelsNames()
        if (responce.success) {
            setIds(responce.data.map(a => a.id))
        }
    }
    const updateChannelsTitles = async () => {
        const responce = await router.getParsedChannelsNames()
        if (responce.success) {
            setTitles(responce.data)
        }
    }
    return {
        updateChannelsIds,
        updateChannelsTitles,
    }
}
export const usePromptsActions = () => {
    const [isLoading, setIsLoading] = useState(false)
    const addPrompt = useStore((state) => state.addPrompt)
    const updatePrompt = useStore((state) => state.updatePrompt)
    const setPrompts = useStore((state) => state.setPrompts)

    const createPromptOnServer = async (prop: Omit<ET.Prompt, "id">) => {
        setIsLoading(true)
        const responce = await router.postPrompt(prop);
        setIsLoading(false)

        if (responce.success) {
            addPrompt(responce.data);
            return true
        } else throw Error(responce.error)
    }
    const updatePromptOnServer = async (prop: Partial<ET.Prompt>, promptId: number) => {
        setIsLoading(true)
        const responce = await router.updatePrompt(promptId, prop);
        setIsLoading(false)

        if (responce.success) {
            updatePrompt(responce.data);
            return true
        } else throw Error(responce.error)
    }
    const updateAll = async () => {
        const responce = await router.getPrompts()

        if (responce.success) setPrompts(responce.data)
            else throw Error(responce.error)
    }

    return {
        isLoading,
        createPromptOnServer,
        updatePromptOnServer,
        updateAll,
    }
}
export const useTargetChannelsActions = () => {
    const addTargetChannel = useStore((state) => state.addTargetChannel)
    const setTargetChannels = useStore((state) => state.setTargetChannels)

    const createOnServer = async (properties: ET.TargetChannel) => {
        const responce = await router.postTargetChannel(properties)
        if (responce.success) {
            addTargetChannel(responce.data)
            return true
        } else throw Error(responce.error)
    }
    const updateAll = async () => {
        const responce = await router.getTargetChannels()

        if (responce.success) setTargetChannels(responce.data)
            else throw Error(responce.error)
    }

    return {
        createOnServer,
        updateAll,
    }
}
export const useSourceChannelsActions = () => {
    const addSourceChannel = useStore((state) => state.addSourceChannel)
    const setSourceChannels = useStore((state) => state.setSourceChannels)

    const createOnServer = async (properties: ET.SourceChannel) => {
        const responce = await router.postSourceChannel(properties)
        if (responce.success) {
            addSourceChannel(responce.data)
            return true
        } else throw Error(responce.error)
    }
    const updateAll = async () => {
        const responce = await router.getSourceChannels()

        if (responce.success) setSourceChannels(responce.data)
            else throw Error(responce.error)
    }

    return {
        createOnServer,
        updateAll,
    }
}
export const useCurrentBotActions = () => {
    const setCurrentBot = useStore((state) => state.setCurrentBot)
    const bot = useStore(state => state.currentBot)

    const getById = async (botId: number) => {
        const responce = await router.getBotById(botId)

        if (responce.success) setCurrentBot(responce.data)
            else throw Error(responce.error)
    }
    const updateCurrentBotFromServer = async () => {
        if (!bot?.id) return
        const responce = await router.getBotById(bot.id)

        if (responce.success) setCurrentBot(responce.data)
            else throw Error(responce.error)
    }

    return {
        getById,
        updateCurrentBotFromServer
    }
}