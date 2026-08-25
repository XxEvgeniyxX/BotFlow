import { useRef, useState } from "react"


const DEFAULT_TIMEOUT = 400

export const useContentDropdownContainer = (timeout?: number) => {
    const [isOpen, setIsOpen] = useState(false)
    const [isContentVisible, setIsContentVisible] = useState(false)
    const closeContentTimer = useRef<null | number>(null)

    const closeSchemesContainer = () => {
        setIsOpen(false)
        const timer = window.setTimeout(() => setIsContentVisible(false), timeout || DEFAULT_TIMEOUT)
        closeContentTimer.current = timer
    }
    const openSchemesContainer = () => {
        setIsOpen(true)
        setIsContentVisible(true)
        if(closeContentTimer.current){
            clearTimeout(closeContentTimer.current)
            closeContentTimer.current = null
        }
    }


    return {
        isOpen,
        isContentVisible,
        openSchemesContainer,
        closeSchemesContainer,
    }
}