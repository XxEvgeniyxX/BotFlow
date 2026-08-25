import React, { ReactNode } from "react";

import classes from "./_Button.module.scss";

type ButtonTypes = "default" | "grey-transparent" | "blue-main"
interface ButtonProps {
  children?: ReactNode,
  style?: React.CSSProperties,
  type?: ButtonTypes
  onClick?: (...args: any[]) => void,
  disabled?: boolean,
  className?: string
}

export const Button = ({ 
  children, 
  style, 
  type = "default", 
  onClick = () => {}, 
  disabled = false, 
  className, 
  ...props}: ButtonProps) => {
  return (
    <button
      className={` ${classes.button} ${classes[type]} ${className} `}
      style={style}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}; 
