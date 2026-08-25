import { LoginIcon, LogoutIcon } from "@/components/icons/_index";

import classes from "./_LogInOutButton.module.scss";

type Props = {
  onClick: (...args: any) => unknown;
  type: "login" | "logout"
  size?: number;
  disabled?: boolean
  className?: string
};

export const LogInOutButton = ({ onClick, size = 24, type, disabled, className }: Props) => {
  const styles = {
    width: size,
    height: size,
  };
  return (
    <div className={`${classes.buttonWrapper} ${className} ${disabled ? classes.disabled : classes.active}`}>
      <button onClick={onClick} style={styles}>
        {type === "login" ? 
            <LoginIcon size={size} disabled={disabled} className={classes.icon}/>
            : <LogoutIcon size={size} disabled={disabled} className={classes.icon}/>
        }
      </button>
    </div>
  );
};
