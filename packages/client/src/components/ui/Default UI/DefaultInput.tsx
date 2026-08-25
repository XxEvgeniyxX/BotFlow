import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import React from "react";

import classes from "./_DefaultInput.module.scss";

interface Props {
  placeholder?: string | undefined
  className?: string | undefined
  value?: string | undefined
  style?: React.CSSProperties | undefined
  onChange?: (...args: any[]) => void,
  isValid?: boolean,
  disabled?: boolean
}

export const DefaultInput = ({ placeholder, value, onChange = () => {}, className, isValid = true, disabled = false, ...props }: Props) => {
  const [currentValue, SetCurrentValue] = useState(value);
  
  useEffect(() => SetCurrentValue(value), [value]);
  const timer = useRef<number | null>(null);
  
  const onChangeDebounce = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      SetCurrentValue(value);

      if(timer.current) clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        onChange(value);
      }, 300);
    },
    [onChange]
  );

  const isInputValid = disabled || isValid
  console.log(disabled, isValid)
  
  return (
    <input
      className={ `${classes.input} ${className} ${isInputValid ? classes.Valid : classes.notValid} ${disabled ? classes.disabled : ""} `}
      placeholder={placeholder}
      value={currentValue || ""}
      onChange={onChangeDebounce}
      disabled={disabled}
      {...props}
    ></input>
  );
};
