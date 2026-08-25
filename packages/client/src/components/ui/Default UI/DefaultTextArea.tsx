import React, { ChangeEvent, useCallback, useRef, useState } from "react";

import classes from "./_DefaultTextArea.module.scss";

interface Props {
  placeholder?: string | undefined
  className?: string | undefined
  value?: string | undefined
  style?: React.CSSProperties | undefined
  onChange?: (...args: any[]) => void,
  isValid?: boolean,
  disabled?: boolean
}

export const DefaultTextArea = ({ placeholder, className, value, style, onChange = () => {}, isValid, disabled }: Props) => {
  const [currentValue, SetCurrentValue] = useState(value || "");
  const timer = useRef<number | null>(null);
  const onChangeDebounce = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value;
      SetCurrentValue(value);

      if(timer.current) clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        onChange(value);
      }, 300);
    },
    [onChange]
  );
  return (
    <textarea
      className={` ${classes.textarea} ${className} ${isValid ? "" : classes.notValid} ${disabled ? classes.disabled : ""} `}
      placeholder={placeholder}
      value={currentValue}
      style={style}
      onChange={onChangeDebounce}
      disabled={disabled}
    ></textarea>
  );
};
