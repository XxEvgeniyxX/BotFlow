import { useRef, useState } from "react";

import { Button, DefaultInput, DefaultTextArea, ModalWrapper } from "@/components";
import { Validator } from "@/helpers/_index";
import { usePrompts } from "@/hooks";

import classes from "./_ModalCreatePrompt.module.scss";

import { ServerTypes as ST } from "@/Types/ServerTypes";

type Props = {
  onClose: (...args: any) => unknown
  prompt: ST.Prompt
}

export const ModalUpdatePrompt = ({ onClose, prompt }: Props) => {
  const {updatePromptOnServer, isLoading} = usePrompts()

  // Состояния полей ввода, исходные значения полей
  const [promptData, setPromptData] = useState({name: prompt.name, prompt: prompt.prompt})
  const startPromptData = useRef(promptData);

  // Флаги валидности заполнения полей
  const isValidName = Validator.title(promptData.name)
  const isValidText = Validator.prompt(promptData.prompt) 

  // Состояние кнопки сохранения
  const isSaveDisabled = () => {
    if (isLoading) return true
    if (startPromptData.current.name === promptData.name &&
      startPromptData.current.prompt === promptData.prompt) return true;
    if (!isValidName) return true;
    if (!isValidText) return true;
    return false;
  };

  const changeNameHandler = (name: string) => setPromptData(prev => ({...prev, name}))
  const changePromptHandler = (prompt: string) => setPromptData(prev => ({...prev, prompt}))
  const saveHandler = () => updatePromptOnServer(promptData, prompt.id).then(() => onClose()).catch(() => {})

  return (
    <ModalWrapper>
      <div className={classes.modalContent}>
        <h4 className={classes.title}>Реадктирование промпта</h4>
        <h3 className={classes.subTitle}>Название</h3>
        <DefaultInput
          className={classes.DefaultInput}
          placeholder={"Введи название промпта"}
          onChange={changeNameHandler}
          isValid={isValidName}
          value={prompt.name}
        ></DefaultInput>

        <h3 className={classes.subTitle}>Текст промпта</h3>
        <DefaultTextArea
          placeholder={"Введи текст промпта"}
          className={classes.DefaultTextArea}
          onChange={changePromptHandler}
          style={{ width: 500 }}
          isValid={isValidText}
          value={prompt.prompt}
        ></DefaultTextArea>

        <div className={classes.buttons}>
          <Button
            disabled={isSaveDisabled()}
            onClick={saveHandler}
            type={"blue-main"}
          >
            Сохранить
          </Button>
          <Button onClick={onClose} type={"grey-transparent"}>
            Закрыть
          </Button>          
        </div>
      </div>
    </ModalWrapper>
  );
};
