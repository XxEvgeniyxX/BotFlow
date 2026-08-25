import { TrashIcon } from "@/components/icons/_index";

import classes from "./_DeleteButton.module.scss";

type Props = {
  onClick: (...args: any) => unknown;
  size?: number;
  className?: string;
};

export const DeleteButton = ({ onClick, size = 24, className }: Props) => {
  const styles = {
    width: size,
    height: size,
  };
  return (
    <div className={`${classes.buttonWrapper} ${className}`}>
      <button onClick={onClick} style={styles}>
        <TrashIcon size={size} className={classes.trashIcon} />
      </button>
    </div>
  );
};
