import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import { useCallback, useRef, useState } from "react";

import { router } from "@/router/router";



interface States {
  state: 'idle' | 'loading' | 'success' | 'error';
  data?: Omit<ET.ParsedChannel, "id">;
  error?: string;
}

export const useChannelInfo = () => {
    const [state, setState] = useState<States>({state: "idle"})
    const curChannelId = useRef<number>(0)

    const fetchOldData = useCallback(async ({channelId, botId}: {channelId: number, botId?:number}) => {
        curChannelId.current = channelId
        setState({state: "loading"})
        const responce = await router.getOldChannelProperties(channelId)

        if (curChannelId.current !== channelId) return
        
        if (responce.success){
            setState({state: "success", data: responce.data})
        }  else if (responce.code === 404 && botId) {
            const responce2 = await router.getUpdatedChannelProperties(channelId, botId)
            if (responce2.success) setState({state: "success", data: responce2.data})
                else setState({state: "error", error: responce.error})
        } else setState({state: "error", error: responce.error})
    }, [])
    const fetchNewData = useCallback(async ({channelId, botId}: {channelId: number, botId:number}) => {
        curChannelId.current = channelId
        setState(cur => ({state: "loading", data: cur.data}))
        const responce = await router.getUpdatedChannelProperties(channelId, botId) 

        if (curChannelId.current !== channelId) return

        if (responce.success) {
            setState({state: "success", data: responce.data})
        } 
        else {
            setState(cur => ({state: "error", error: responce.error, data: cur.data}))
        }
    }, [])

    const deleteData = async (channelId: number, botId: number) => {
        const responce = await router.deleteParsedChannel(channelId, botId)

        if (responce.success) return true
        else return false
    }   

    const reset = useCallback(() => {
        setState({state: "idle"})
    }, [])
    
    return {
        ...state,
        fetchOldData,
        fetchNewData,
        deleteData,
        reset,
        isLoading: state.state === "loading",
        isError: state.state === "error",
        isSuccess: state.state === "success",
    }
}