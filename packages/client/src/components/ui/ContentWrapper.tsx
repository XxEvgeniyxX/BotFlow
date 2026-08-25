import { ReactNode } from "react";

import classes from "./_ContentWrapper.module.scss";

type Props = {
  children: ReactNode,
  title?: string
}

export const ContentWrapper = ({ children, title }: Props) => {
  return (
    <div className={classes.contentWrapper}>
      <header className={classes.header}>
        <h2>{title}</h2>
      </header>
      {children}
    </div>
  );
};
