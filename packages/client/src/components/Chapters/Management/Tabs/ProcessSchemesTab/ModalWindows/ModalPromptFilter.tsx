import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import { useEffect, useRef, useState } from "react";

import { UISelect, Button, ModalWrapper } from "@/components";

import classes from "./_ModalSourceChannel.module.scss";


const emptyPrompt = { name: "", prompt: "промпт не выбран", empty: false };
const PROMPT_TYPE = "content_filters";

type Prop = {
  promptFilterId: number | null
  prompts: ET.Prompt[]
  onSave: (...args: any) => unknown
  onClose: (...args: any) => unknown
}

export const ModalPromptFilter = ({
  promptFilterId,
  prompts,
  onSave,
  onClose,
}: Prop) => {
  const [promptId, SetPromptId] = useState(promptFilterId);
  const [saveButtonDisable, SetSaveButtonDisable] = useState(true);

  const promptFilter = prompts.find((elem) => elem.id == promptId) || emptyPrompt;
  const contentFiltersPrompts = prompts.filter((prompt) => prompt.type === PROMPT_TYPE);

  const startPromptId = useRef(promptFilterId);
  useEffect(() => {
    if (startPromptId.current != promptId) SetSaveButtonDisable(false)
      else SetSaveButtonDisable(true);
  }, [promptId]);

  const _onSave = () => {
    onSave({ promptFilterId: promptId });
    onClose()
  };

  return (
    <ModalWrapper>
      <div className={classes.modalContent}>
        <h4 className={classes.title}>Изменение промпта фильтрации</h4>

        <UISelect
          option={contentFiltersPrompts.map((elem) => {
            return { label: elem.name, value: elem.id };
          })}
          noOptionMessage={'нет подходящий промптов'}
          defaultLabel={(promptFilter.name === '' && !promptFilter.empty) ? 'выбери промпт' : promptFilter.name}
          onChange={SetPromptId}
          zIndexPortal={9999}
        />

        <div className={classes.scrollArea}>
          <p className={classes.subTitle}> { promptFilter.empty ? "" : promptFilter.prompt } </p>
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
