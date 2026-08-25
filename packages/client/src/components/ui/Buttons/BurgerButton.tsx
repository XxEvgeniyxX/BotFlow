import { useState } from "react"

import classes from "./_BurgerButton.module.scss"

type Props = {
    onOpen?: () => void
    onClose?: () => void
    isOpen?: boolean
}

export const BurgerButton = ({ isOpen, onOpen = () => {}, onClose = () => {} }: Props) => {

    const onBBClick = () => {
        if (isOpen) onClose()
            else onOpen()
    }

    return (
        <div className={classes.BB_wrapper}>
          <button className={`${classes.BB_button} ${isOpen && classes.close}`} onClick={onBBClick}>
            <div className={`${classes.BB_line} ${isOpen && classes.close}`} />
            <div className={`${classes.BB_line} ${isOpen && classes.close}`} />
            <div className={`${classes.BB_line} ${isOpen && classes.close}`} />
            <div className={`${classes.BB_line} ${isOpen && classes.open}`} />
            <div className={`${classes.BB_line} ${isOpen && classes.open}`} />
          </button>
        </div>
    )
}