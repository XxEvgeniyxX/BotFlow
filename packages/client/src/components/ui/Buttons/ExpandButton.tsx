import { MoreIcon } from "@/components/icons/_index";

import classes from "./_ExpandButton.module.scss";

type Props = {
  onClick: (...args: any) => unknown;
  width?: number;
  height?: number;
  state?: boolean
};

export const ExpandButton = ({ onClick, width, height, state }: Props) => {
  const defaultWidth = 30
  const defaultHeight = 40
  const styles = {
    width: width ? width : (height ? height * 0.75 : defaultWidth),
    height: height ? height : (width ? width * 1.33 : defaultHeight),
  };
  const iconSize = styles.width
  return (
    <div className={classes.buttonWrapper}>
      <button onClick={onClick} style={styles}>
        <MoreIcon size={iconSize} className={classes.MoreIcon} isOpen={state}/>
      </button>
    </div>
  );
};
