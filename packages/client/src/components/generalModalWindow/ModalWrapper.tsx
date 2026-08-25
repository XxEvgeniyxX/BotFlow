import { ReactNode } from "react";
import React from "react";
import { createPortal } from "react-dom";

import classes from "./_ModalWrapper.module.scss";

interface ModalProps {
  isOpen?: boolean 
  className?: string
  children: ReactNode
  styles?: React.CSSProperties
}

export const ModalWrapper = ({ isOpen = true, children, className, styles }: ModalProps) => {
  const container = document.getElementById("modal-window");
  if (!isOpen || !container) return null;

  return createPortal(
    <div className={classes.wrapper} onClick={(e) => e.stopPropagation()}>
      <div style={{position: "relative"}}>
        <div className={`${classes.main} ${className}`} style={styles}>{children}</div>        
      </div>
    </div>,
    container,
  );
};
