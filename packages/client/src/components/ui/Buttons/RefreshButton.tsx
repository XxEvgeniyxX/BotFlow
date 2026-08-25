import { useState } from "react";

import { RefreshIcon } from "@/components/icons/_index";

import classes from "./_RefreshButton.module.scss";

type Props = {
  onClick: () => unknown;
  size?: number;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
};

export const RefreshButton = ({ 
  onClick, 
  size = 24, 
  isLoading = false,
  disabled = false,
  className = "",
}: Props) => {
  const [isSpinning, setIsSpinning] = useState(false);

  const handleClick = () => {
    if (disabled || isLoading) return;
    
    setIsSpinning(true); 
    onClick();
    
    if (!isLoading) {
      setTimeout(() => setIsSpinning(false), 1000);
    }
  };

  return (
    <button
      className={`${classes.refreshButton} ${isLoading ? classes.loading : ''} ${isSpinning ? classes.spinning : ''} ${disabled ? classes.disabled : ''} ${className}`}
      onClick={handleClick}
      disabled={disabled || isLoading}
      title="Обновить данные"
    >
      <RefreshIcon 
        size={size} 
        isActive={!disabled && !isLoading}
        className={classes.icon}
      />
    </button>
  );
};