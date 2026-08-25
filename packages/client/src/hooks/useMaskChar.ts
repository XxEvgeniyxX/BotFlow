import { useMemo, useState } from "react"

type Props = {
    line?: string
    initial?: boolean
    countFirstVisibleChars?: number
}

export const useMaskChar = ({
    line,
    initial = false,
    countFirstVisibleChars = 0,
}: Props) => {
    const [isVisible, setIsVisible] = useState(initial)
    
    const maskedValue = useMemo(() => 
        line && line.slice(0, countFirstVisibleChars) + '*'.repeat(Math.max(0, line.length - countFirstVisibleChars))
    , [line]) 
    const currentValue = isVisible ? line : maskedValue

    const hide = () => setIsVisible(false)
    const show = () => setIsVisible(true)
    const toggle = () => setIsVisible(prev => !prev)

    return ({
        isVisible,
        maskedValue,
        currentValue,
        hide,
        show,
        toggle,
    })
}