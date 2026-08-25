import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import { useEffect, useRef, useState } from "react";

import { UISelect, Button, ModalWrapper } from "@/components";

import classes from "./_ModalSourceChannel.module.scss";


const enptyPrompt = { name: "", prompt: "промпт не выбран", empty: false };
const PROMPT_TYPE = "rewrite_styles";

type Prop = {
  promptRewriteId: number | null
  prompts: ET.Prompt[]
  onSave: (...args: any) => unknown
  onClose: (...args: any) => unknown
}

export const ModalPromptRewrite = ({
  promptRewriteId,
  prompts,
  onSave,
  onClose,
}: Prop) => {
  const [promptId, SetPromptId] = useState(promptRewriteId);
  const [saveButtonDisable, SetSaveButtonDisable] = useState(true);

  const promptRewrite = prompts.find((elem) => elem.id == promptId) || enptyPrompt;
  const rewriteStylesPrompts = prompts.filter((prompt) => prompt.type === PROMPT_TYPE);

  const startPromptId = useRef(promptRewriteId);
  useEffect(() => {
    if (startPromptId.current != promptId) SetSaveButtonDisable(false)
      else SetSaveButtonDisable(true);
  }, [promptId]);

  const _onSave = () => {
    onSave({ promptRewriteId: promptId });
    onClose()
  };

  return (
    <ModalWrapper>
      <div className={classes.modalContent}>
        <h4 className={classes.title}>Изменение промпта редактиования</h4>

        <UISelect
          option={rewriteStylesPrompts.map((elem) => {
            return { label: elem.name, value: elem.id };
          })}
          noOptionMessage={'нет подходящий промптов'}
          defaultLabel={(promptRewrite.name === '' && !promptRewrite.empty) ? 'выбери промпт' : promptRewrite.name}
          onChange={SetPromptId}
          zIndexPortal={9999}
        ></UISelect>

        <div className={classes.scrollArea}>
          <p className={classes.subTitle}>{ promptRewrite.empty ? "" : promptRewrite.prompt}</p>
        </div>

        <div className={classes.buttons}>
          <Button onClick={_onSave} type={"blue-main"} disabled={saveButtonDisable}>
            Сохранить
          </Button>
          <Button onClick={onClose} type={"grey-transparent"}>Закрыть</Button>          
        </div>
      </div>
    </ModalWrapper>
  );
};
