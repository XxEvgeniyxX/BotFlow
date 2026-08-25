import Checkbox from "antd/es/checkbox/index";
import type { CheckboxChangeEvent } from "antd/es/checkbox/index";
import ConfigProvider from "antd/es/config-provider/index";
import Radio from "antd/es/radio/index";
import type { RadioChangeEvent } from "antd/es/radio/index";
import { useRef, useState } from "react";

import { Button, DefaultInput, DefaultTextArea, ModalWrapper } from "@/components";
import { Validator } from "@/helpers/_index";
import { usePrompts } from "@/hooks";

import classes from "./_ModalCreatePrompt.module.scss";

import { ServerTypes as ST } from "@/Types/ServerTypes";

const options = [
  { label: "фильтрация", value: "content_filters" },
  { label: "редактирование", value: "rewrite_styles" },
];

type Props = {
  onClose: (...args: any) => unknown
  type: ST.PromptTypes
}

export const ModalCreatePrompt = ({ onClose, type }: Props) => {
  const {createPromptOnServer, isLoading} = usePrompts()

  // Состояния полей ввода, исходные значения полей
  const [promptData, setPromptData] = useState({name: '', prompt: '', empty: false, type: type || "content_filters"})
  const promptNameRef = useRef("");

  // Флаги валидности заполнения полей
  const isValidName = Validator.title(promptData.name)
  const isValidText = Validator.prompt(promptData.prompt) 

  // Состояние кнопки сохранения
  const isSaveDisabled = () => {
    if (isLoading) return true
    if (promptData.empty) return false;
    if (!isValidName) return true;
    if (!isValidText) return true;
    return false;
  };

  const changeNameHandler = (name: string) => {
    setPromptData(prev => ({...prev, name}))
    promptNameRef.current = name
  }
  const changePromptHandler = (prompt: string) => setPromptData(prev => ({...prev, prompt}))
  const changeTypeHandler = (e: RadioChangeEvent) => setPromptData(prev => ({...prev, type: e.target.value}))
  const changeEmptyHandler = (e: CheckboxChangeEvent) => {
    if (e.target.checked) setPromptData(prev => ({...prev, empty: true, name: "Не использовать AI"}))
    else setPromptData(prev => ({...prev, empty: false, name: promptNameRef.current}))
  }
  const createPromptHandler = () => createPromptOnServer(promptData).then(() => onClose()).catch(() => {})

  return (
    <ModalWrapper>
      <div className={classes.modalContent}>
        <h4 className={classes.title}>Создание нового промпта</h4>

        <DefaultInput
          className={classes.DefaultInput}
          value={promptData.name}
          placeholder={"Введи название промпта"}
          onChange={changeNameHandler}
          isValid={isValidName}
          disabled={promptData.empty}
        ></DefaultInput>

        <ConfigProvider
          theme={{ components: { Radio: { colorPrimary: 'var(--primary-blue2)', colorPrimaryHover: 'var(--primary-blue)' } } }}>
          <Radio.Group
            className={classes.Radio}
            block
            options={options}
            defaultValue={promptData.type}
            optionType="button"
            buttonStyle="solid"
            onChange={changeTypeHandler}
          />
        </ConfigProvider>
    
        <div className={classes.checkboxArea}>
          <Checkbox onChange={changeEmptyHandler} className={classes.checkBox}/>
          <p>Без промпта</p>
        </div>

        <DefaultTextArea
          placeholder={"Введи текст промпта"}
          className={classes.DefaultTextArea}
          onChange={changePromptHandler}
          style={{ width: 500 }}
          isValid={promptData.empty || isValidText}
          disabled={promptData.empty}
        ></DefaultTextArea>

        <div className={classes.buttons}>
          <Button
            disabled={isSaveDisabled()}
            onClick={createPromptHandler}
            type={"blue-main"}
          >
            Создать
          </Button>
          <Button onClick={onClose} type={"grey-transparent"}>
            Закрыть
          </Button>          
        </div>

      </div>
    </ModalWrapper>
  );
};
