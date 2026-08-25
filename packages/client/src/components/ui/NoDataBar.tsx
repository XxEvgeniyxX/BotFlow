import classes from "./_NoDataBar.module.scss";

const messages = {
  SERVER_OFFLINE: {title: "Нет соединения с локальным сервером", subTitle: 'смотри раздел "Как использовать"'},
  NO_PROMTS: {title: "Тут еще нет ни одного промпта", subTitle: ""},
  NO_ACCOUNTS: {title: "Еще не добавлено ни одного аккаунта", subTitle: ""}
}


type Props = {
  title?: string;
  subtitle?: string;
  className?: string
  titleType?: keyof typeof messages
};

export const NoDataBar = ({ title = "Тут пусто", subtitle, className, titleType }: Props) => {
  return (
    <div className={`${classes.noDataWrapper} ${className}`}>
      <h2 className={classes.title}>{titleType ? messages[titleType].title : title}</h2>
      <h3 className={classes.subtitle}>{titleType ? messages[titleType].subTitle : subtitle}</h3>
    </div>
  );
};
