import { useState } from "react"

import { router } from "@/router/router"



export const useBotsNames = () => {
    const [botsNames, setBotsNames] = useState<{name: string, id: number}[]>()
    const [isLoading, setIsLoading] = useState(false)

    const getNames = async () => {
        setIsLoading(true)
        const responce = await router.getBotsNames()
        setIsLoading(false)

        if (responce.success) setBotsNames(responce.data)
            else throw Error(responce.error)
    }

    return {
        botsNames,
        isLoading,
        getNames,
    }
}