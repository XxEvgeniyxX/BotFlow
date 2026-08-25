import classes from "./_Skeleton.module.scss";

const SkeletonTypes = {
  PROMPTS: (className: string) => (
    <div className={`${classes.wrapperType1} ${className}`}>
      <div className={classes.skeleton} />
      <div className={classes.skeleton} />
      <div className={classes.skeleton} />
      <div className={classes.skeleton} />
      <div className={classes.skeleton} />
    </div>
  ),
  ACCOUNTS: (className: string) => (
    <div className={`${classes.wrapperType2} ${className}`}>
      <div className={classes.skeleton} />
      <div className={classes.skeleton} />
      <div className={classes.skeleton} />
      <div className={classes.skeleton} />
    </div>
  ),
  SIMPLE_ELEMENT: (className: string) => 
    <div className={`${classes.skeleton} ${className}`} />,
};

type Props = {
  type: keyof typeof SkeletonTypes;
  className?: string
};

export const Skeleton = ({ type, className = "" }: Props) => {
  return SkeletonTypes[type](className);
};
 