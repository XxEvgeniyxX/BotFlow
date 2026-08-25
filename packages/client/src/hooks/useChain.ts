import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes"
import { useState } from "react"

import { router } from "@/router/router"



export const useChain = () => {
    const [isLoading, setIsLoading] = useState(false)
    const [chain, setChain] = useState<ET.Chain>()

    const getChain = async (chainId: number) => {
        setIsLoading(true)
        const responce = await router.getChainById(chainId)
        setIsLoading(false)

        if (responce.success) setChain(responce.data)
            else throw Error(responce.error)
    }
    const createChain = async (props: Partial<ET.Chain>, schemeId: number) => {
        setIsLoading(true)
        const responce = await router.postChain(props, schemeId)
        setIsLoading(false)

        if (responce.success) return responce.data
            else throw Error(responce.error)
    }
    const updateChain = async (data: Partial<ET.Chain>, chainId: number) => {
        const responce = await router.updateChain(chainId, data)

        if (responce.success) setChain(responce.data)
            else throw Error(responce.error)
    }
    const deleteChain = async (chainId: number) => {
        setIsLoading(true) 
        const repsonce = await router.deleteChain(chainId)
        setIsLoading(false)

        if (repsonce.success) return true
            else throw Error(repsonce.error)
    }

    return {
        chain,
        isLoading,
        getChain,
        createChain,
        updateChain,
        deleteChain,
    }
}