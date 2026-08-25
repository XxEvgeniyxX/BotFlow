import { ReactNode } from "react";

import classes from "./_Card_models.module.scss";

type Props = {
  children: ReactNode;
  className?: string;
};

export const Card_model1 = ({ children, className = "" }: Props) => {
  return (
    <div className={`${classes.container} ${classes.model1} ${className}`}>
      {children}
    </div>
  );
};
