import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import { memo } from "react";

import { ModalDelete } from "@/components";
import { SettingsButton } from "@/components/ui/__index";
import { Card_model1 } from "@/components/ui/__index";
import { DeleteButton } from "@/components/ui/Buttons/DeleteButton";
import { useModal } from "@/hooks";
import { router } from "@/router/router.js";
import { useStore } from "@/store/Storage";

import { ModalUpdatePrompt } from "../ModalWindows/ModalUpdatePrompt";


import classes from "./_PromptCard.module.scss";


type Prop = {
  prompt: ET.Prompt
}

export const PromptCard = memo( function PromptCard ({ prompt }: Prop) {
  const deletePromptById = useStore((state) => state.deletePrompt);

  const deletePrompt = async () => {
    const responce = await router.deletePrompt(prompt.id);
    if (responce.success) deletePromptById(prompt.id);
  };

  const modalUpdatePrompt = useModal();
  const modalDeletePrompt = useModal();
  const shortDescription = prompt.prompt.slice(0,300)

  return (
    <Card_model1>
      <div className={classes.leftSide}>
        <div><p className={classes.title}>{ prompt.name }</p></div>
        <p className={classes.description}>{ prompt.empty ? "" : shortDescription }</p>
      </div>
      <div className={classes.rightSide}>
        {prompt.empty || <SettingsButton onClick={modalUpdatePrompt.open} size={40} />}
        <DeleteButton onClick={modalDeletePrompt.open} size={40} />
      </div>


      {/* Модальные окна */}
      {modalDeletePrompt.isOpen && (
        <ModalDelete
          text="Удалить промпт?"
          onDelete={deletePrompt}
          onClose={modalDeletePrompt.close}
        />
      )}
      {modalUpdatePrompt.isOpen && (
        <ModalUpdatePrompt
          prompt={prompt}
          onClose={modalUpdatePrompt.close}
        />
      )}    
    </Card_model1>
  );
});
