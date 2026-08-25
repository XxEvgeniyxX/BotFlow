import classes from "./_ChanelIcon.module.scss";
import { Skeleton } from "./Skeleton";
import defaultLogo from "/src/assets/images/icons/DefaultChannelLogo.jpg";

type Props = {
  photoString?: string;
  className?: string;
  isLoading?: boolean
};

export const ChannelIcon = ({ photoString, className, isLoading = false }: Props) => {
    const isPhoto = photoString

    return (
      <div className={`${classes.ChannelIcon} ${classes.defaultIcon} ${className}`}>
        {
          isLoading ? <Skeleton type='SIMPLE_ELEMENT' className={classes.loading}/> 
            : <img src={isPhoto || defaultLogo} className={classes.iconImg} />
        }
      </div>
    );
};
