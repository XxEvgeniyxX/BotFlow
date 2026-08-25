import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes"
import { useState } from "react"

import { router } from "@/router/router"


type updateSchemeProps = {
    name?: string,
    targetChannelId?: number,
}

export const useScheme = () => {
    const [scheme, setScheme] = useState<ET.Scheme>()
    const [isLoading, setIsLoading] = useState(false)

    const getScheme = async (schemeId: number) => {
        setIsLoading(true)
        const responce = await router.getSchemeById(schemeId)
        setIsLoading(false)

        if (responce.success) setScheme(responce.data)
            else throw Error(responce.error)
    }
    const createScheme = async (prop: Omit<ET.Scheme, "id">, botId: number) => {
        setIsLoading(true)
        const responce = await router.postScheme(prop, botId)
        setIsLoading(false)

        if (responce.success) return responce.data
            else throw Error(responce.error)
    }
    const updateScheme = async (props: updateSchemeProps, schemeId: number) => {
        setIsLoading(true)
        const responce = await router.updateScheme(schemeId, props)
        setIsLoading(false)

        if (responce.success) setScheme(responce.data)
            else throw Error(responce.error)
    }
    const deleteScheme = async (schemeId: number) => {
        setIsLoading(true)
        const responce = await router.deleteScheme(schemeId)
        setIsLoading(false)

        if (responce.success) return true
            else throw Error(responce.error)
    }
    return {
        scheme,
        isLoading,
        getScheme,
        createScheme,
        updateScheme,
        deleteScheme,
        updateState: setScheme,
    }
}