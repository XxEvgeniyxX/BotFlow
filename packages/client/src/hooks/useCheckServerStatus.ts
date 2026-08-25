import { useCallback, useEffect, useState } from "react"

import { router } from "@/router/router"

import { useServerStatus } from "./storeHooks"

export const useCheckServerStatus = () => {
    const [isLoading, setIsLoading] = useState(true)
    const [serverStatus, setServerStatus] = useState(false)
    const {setStatus} = useServerStatus()

    const pingServ: Promise<void> = new Promise((res, rej) => {
        router.pingServer().then((responce) => {
            if (responce.success) res()
                else rej()
        })
    })

    const pingServer = useCallback(() => {
        pingServ
            .then(() => {
                setServerStatus(true);
                setStatus(true)
            })
            .catch(() => {
                setServerStatus(false);
                setStatus(false)
            })
            .finally(() => setIsLoading(false))
    }, [])

    useEffect(() => {
        pingServer()
    }, [])

    return {
        serverStatus,
        isLoading,
        pingServer
    }
}