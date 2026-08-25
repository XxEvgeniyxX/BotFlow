import { GearIcon } from "@/components/icons/_index";

import classes from "./_SettingsButton.module.scss";

type Props = {
  onClick: (...args: any) => unknown;
  size: number;
};

export const SettingsButton = ({ onClick, size = 24 }: Props) => {
  const styles = {
    width: size,
    height: size,
  };
  return (
    <div className={classes.buttonWrapper}>
      <button onClick={onClick} style={styles}>
        <GearIcon size={size} className={classes.settingsIcon} />
      </button>
    </div>
  );
};
