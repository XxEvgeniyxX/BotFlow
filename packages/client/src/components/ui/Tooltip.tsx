import { useEffect, useState } from "react";
import React from 'react'

import { useDelayedHover } from "@/hooks";

import classes from "./_Tooltip.module.scss";

export type TooltipProps = {
  children: React.ReactNode;
  text: string | null;
  position?: "top" ;
  delay?: number;
  colorTheme?: "black" | "white"
  className?: string;
  width?: number | string;
  height?: number | string;
  left?: number | string;
  right?: number | string;
  top?: number | string;
  bottom?: number | string;
  tip_left?: number | string;
  tip_top?: number | string
  leftBorder?: number
  rightBorder?: number
  topBorder?: number
  bottomBorder?: number
  devTools?: {
    showBorder?: boolean
  } | null
};

export const Tooltip = 
({
  children,
  text,
  position = "top",
  delay = 0,
  colorTheme = "black",
  className,
  width,
  height,
  left,
  right,
  top,
  bottom,
  tip_left,
  tip_top,
  leftBorder,
  rightBorder,
  devTools = null,
}: TooltipProps) => { 
    const [tooltipLenght, setTTL] = useState(0)
    const { isHovered, bind: bindHover } = useDelayedHover(delay)

    const localLeftBorder = leftBorder
    const localRightBorder = rightBorder 
    const handleDragStart = (e: React.MouseEvent, type: "left" | "right") => {} // заглушка для совместимости с кодом ниже
    
    // код для удобной проверки функционала посредством ручного перемещения границ. Раскомитить при необходимости
    // const [localLeftBorder, setLocalLeftBorder] = useState(leftBorder || 0);
    // const [localRightBorder, setLocalRightBorder] = useState(rightBorder || 0);
    // const isDraggingRef = useRef<"left" | "right" | null>(null);
    // const dragStartX = useRef(0)
    // const dragStartValue = useRef(0)
    // const handleDragStart = (e: React.MouseEvent, type: "left" | "right") => {
    //     console.log(type)
    //     e.preventDefault();
    //     e.stopPropagation();
    //     isDraggingRef.current = type;
    //     dragStartX.current = e.clientX
    //     dragStartValue.current = (type === "left" ? localLeftBorder : localRightBorder);
        
    //     // Добавляем глобальные обработчики
    //     document.addEventListener('mousemove', handleDragMove);
    //     document.addEventListener('mouseup', handleDragEnd);
    // };
    // const handleDragMove = (e: MouseEvent) => {
    //     if (!isDraggingRef.current) return;
        
    //     const deltaX = e.clientX - dragStartX.current;
        
        
    //     if (isDraggingRef.current === "left") {
    //         const newValue = dragStartValue.current - deltaX
    //         setLocalLeftBorder(newValue);
    //     } else {
    //         const newValue = dragStartValue.current + deltaX
    //         setLocalRightBorder(newValue);
    //     }
    // };
    // const handleDragEnd = () => {
    //     isDraggingRef.current = null;
    //     dragStartX.current = 0
    //     dragStartValue.current = 0
    //     document.removeEventListener('mousemove', handleDragMove);
    //     document.removeEventListener('mouseup', handleDragEnd);
    // };
    // useEffect(() => {
    //     return () => {
    //         document.removeEventListener('mousemove', handleDragMove);
    //         document.removeEventListener('mouseup', handleDragEnd);
    //     };
    // },[])
    // Конец кода

    useEffect(() => {
        // вычисление ширины элемента 
        if (!text) return
        const el = document.createElement('div');
        el.style.position = 'absolute';
        el.style.visibility = 'hidden';
        el.style.whiteSpace = 'nowrap';
        el.style.fontSize = `13px`;
        el.textContent = text;
        document.body.appendChild(el);
        
        setTTL(el.offsetWidth + 24)
        document.body.removeChild(el);
    }, [text])
    if (!text) return

    // Расчет левого и правого отступов
    const halfTipLenght = tooltipLenght/2
    let leftShift = localLeftBorder ? ((localLeftBorder < halfTipLenght) ? -localLeftBorder : null) : null;
    let rightShift = localRightBorder ? ((localRightBorder < halfTipLenght) ? -localRightBorder : null) : null;
    let positionType = "defaultPosition";   // Имена классов
    if (Boolean(localLeftBorder) !== Boolean(localRightBorder)) {
        if (!(leftShift || rightShift)) positionType = "defaultPosition"
        else positionType = "adaptivePosition1";
    }
    else if (localLeftBorder && localRightBorder) {
        if ((localLeftBorder + localRightBorder) < tooltipLenght) {
            positionType = "adaptivePosition2";
            leftShift = -localLeftBorder;
            rightShift = -localRightBorder;
        }
        else if (((localLeftBorder + localRightBorder) > tooltipLenght) && (localLeftBorder < halfTipLenght || localRightBorder < halfTipLenght)) {
            positionType = "adaptivePosition1";
            if (localRightBorder > localLeftBorder) rightShift = null;
            else leftShift = null;
        }
        else {
            leftShift = null
            rightShift = null
            positionType = "defaultPosition"
        }
    }

    // Размер элемента реагирующего на hover - корневой элемент
    const tooltipStyles = {
        ...(width && { width }),
        ...(height && { height }),
    };
    // Ручное позиционирование относительно корневого
    const handlePositionStyles = {
        ...(left && { left }),
        ...(right && { right }),
        ...(top && { top }),
        ...(bottom && { bottom }),
    }
    // Ручное позиционирование всплывающей подсказки относительно корневого
    const handlePositionTipStyles = {
        ...(tip_left && { left: tip_left }),
        ...(tip_top && { top: tip_top }),
    }
    // Адаптивное позиционирование по X
    const calculatedPosition = {
        ...(devTools && {opacity: 1, visibility: "visible" as const}),
        ...(leftShift && {left: leftShift}),
        ...(rightShift && {right: rightShift})
    }

    const arrowClassName = `${classes.arrow} ${classes[colorTheme]} ${isHovered ? classes.hover : ''}`
    const tipClassName = `${classes.tip} ${classes[colorTheme]} ${classes[position]} ${classes[positionType]}`

  return (
    <div className={`${classes.tooltip} ${className}`} style={tooltipStyles} {...bindHover}>
      <div className={classes.tipWrapper} style={handlePositionStyles}>
        <div className={arrowClassName} style={handlePositionTipStyles}>
            <span 
                className={tipClassName} 
                style={calculatedPosition}
            >
                {text}
            </span>     
            {devTools && <div className={`${classes.devTools}`}>
                <span 
                    className={`${classes.devVerticalBorder} ${devTools?.showBorder ? (leftBorder || classes.hidden) : classes.hidden}`} 
                    style={{ right: localLeftBorder }}
                    onMouseDown={(e) => handleDragStart(e, "left")}
                />
                <span 
                    className={`${classes.devVerticalBorder} ${devTools?.showBorder ? (rightBorder || classes.hidden) : classes.hidden}`} 
                    style={{ left: localRightBorder }}
                    onMouseDown={(e) => handleDragStart(e, "right")}
                />
            </div>}        
        </div>
      </div>
      {children}
    </div>
  );
};
