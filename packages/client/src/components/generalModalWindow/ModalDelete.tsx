import { Button } from "@/components";

import classes from "./_ModalDelete.module.scss";
import { ModalWrapper } from "./ModalWrapper";

interface Props {
  text?: string
  onDelete: (...args: any[]) => void, 
  onClose: (...args: any[]) => void
}

export const ModalDelete = ({ onDelete, onClose, text = "Удалить элемент?" }: Props) => {
  const _onDelete = () => {
    onDelete();
    onClose();
  };
  return (
    <ModalWrapper>
      <div className={classes.wrapper}>
        <h4 className={classes.title}>{text}</h4>
        <div className={classes.buttons}>
          <Button onClick={_onDelete} type={'grey-transparent'} className={classes.delete}>
            Удалить
          </Button>
          <Button onClick={onClose} type={"blue-main"} className={classes.abort}>Отмена</Button>          
        </div>
      </div>
    </ModalWrapper>
  );
};
