import { useEffect, useRef, useState } from "react";

import classes from "./_TabSwitcher.module.scss";

type Tabs = {
  id: string,
  title: string,
}[]
interface Props {
  tabs: Tabs,
  startTabId?: string,
  onTabChange?: (tabId: string) => void,
  height?: number,
  containerClasses?: string
}

export const TabSwitcher = ({ 
  tabs, 
  startTabId: STI, 
  onTabChange = () => {}, 
  height = 50,
  containerClasses,
}: Props) => {
  const [activeTabId, SetActiveTabId] = useState(STI)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const buttonsContainerRef = useRef<HTMLDivElement>(null)
  const buttonsRef = useRef<(HTMLButtonElement | null)[]>(Array(tabs.length))
  const [calculatedScroll, setCalculatedScroll] = useState(0)

  scrollContainerRef.current?.scrollTo({ left: calculatedScroll, behavior: 'smooth' })

  const calculatePosition = () => {
    if (!activeTabId) return
    const activeButtonIndex = tabs.findIndex(el => el.id === activeTabId)
    const activeButtonWidth = buttonsRef.current[activeButtonIndex]?.getBoundingClientRect().width
    const buttonsContainerWidth = buttonsContainerRef.current?.getBoundingClientRect().width
    const visibleWindowWidth = scrollContainerRef.current?.getBoundingClientRect().width
    const previousButtonsWidth = buttonsRef.current.reduce((acc, curr, index) => {
      if (index >= activeButtonIndex) return acc
      acc += curr?.getBoundingClientRect().width || 0
      return acc
    }, 0)

    if (!activeButtonWidth || !buttonsContainerWidth || !visibleWindowWidth || visibleWindowWidth >= buttonsContainerWidth) return
    const currentButtonCenter = previousButtonsWidth + activeButtonWidth / 2
    if (visibleWindowWidth / 2 > currentButtonCenter) setCalculatedScroll(0)
    else if (buttonsContainerWidth - currentButtonCenter < visibleWindowWidth / 2) setCalculatedScroll(buttonsContainerWidth)
    else setCalculatedScroll(currentButtonCenter - visibleWindowWidth / 2)
  }

  const clickButtonHandler = (tabId: string) => {
    if (tabId === activeTabId) return
    SetActiveTabId(tabId)
    onTabChange(tabId)
  }

  useEffect(() => {
    calculatePosition()
  }, [activeTabId])

  return (
    <div className={`${classes.TadBtnsContainer} ${containerClasses}`} style={{height}} ref={scrollContainerRef} >
      <div style={{display: "flex"}} ref={buttonsContainerRef}>
        {tabs.map((tab, index) => (
          <button 
            onClick={() => clickButtonHandler(tab.id)} 
            className={`${classes.TabBtn} ${tab.id === activeTabId ? classes.selected : ''}`}
            key={tab.id}
            ref={(el) => {buttonsRef.current[index] = el}}
          >
            {tab.title}
          </button>
        ))}
      </div>
    </div>
  );
};
