import { useEffect, useState } from "react";

import { Button } from "@/components";
import { ModalComponent, ModalService } from "@/services/modalService";

import classes from "./_ModalWindow.module.scss";

export const ModalWindow = () => {
  const [modal, SetModal] = useState<ModalComponent>();
  useEffect(() => {
    const modalUpdate = () => {
      SetModal(ModalService.getModalComponent());
    };

    window.addEventListener("modal-update", modalUpdate);
    return () => window.removeEventListener("modal-update", modalUpdate);
  }, []);

  if (!modal || !modal.component) return null;

  return (
    <div className={classes.wrapper} onClick={(e) => e.stopPropagation()}>
      <div className={classes.main}>
        <modal.component {...modal.props} />
        <Button onClick={() => ModalService.close()}>Закрыть</Button>
      </div>
    </div>
  );
};
