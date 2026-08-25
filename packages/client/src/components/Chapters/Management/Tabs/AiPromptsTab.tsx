import ConfigProvider from "antd/es/config-provider/index";
import Radio from "antd/es/radio/index";
import { useState } from "react";

import { Button } from "@/components";
import { NoDataBar, Skeleton} from "@/components/ui/__index";
import { useCheckServerStatus, useModal, usePrompts } from "@/hooks";

import classes from "./_AiPromptsTab.module.scss";
import { PromptCard } from "./AiPromtsTabF/PromptCard";
import { ModalCreatePrompt } from "./ModalWindows/ModalCreatePrompt";

import { ServerTypes as ST } from "@/Types/ServerTypes";


const options = [
  { label: "фильтрация", value: "content_filters" },
  { label: "редактирование", value: "rewrite_styles" },
];

export const AiPromptsTab = () => {
  const {isLoading, serverStatus} = useCheckServerStatus()
  const {prompts} = usePrompts();
  
  const [selectPromptsType, SetSelectPromptsType] = useState<ST.PromptTypes>("content_filters");

  const modalCreatePrompt = useModal();

  const selectPrompts = prompts?.filter((prompt) => prompt.type === selectPromptsType);

  if (isLoading) return <Skeleton type="PROMPTS"/>
  if (!serverStatus) return <NoDataBar titleType="SERVER_OFFLINE" className={classes.noData}/>
  return (
    <div className={classes.wrapper}>
      <div className={classes.header}>
        <ConfigProvider
          theme={{ components: { Radio: { colorPrimary: 'var(--primary-blue2)', colorPrimaryHover: 'var(--primary-blue)' } } }}
        >
          <Radio.Group
            block
            options={options}
            defaultValue="content_filters"
            optionType="button"
            buttonStyle="solid"
            onChange={(e) => SetSelectPromptsType(e.target.value)}
            style={{ width: 200 }}
          />          
        </ConfigProvider>

        <Button
          onClick={modalCreatePrompt.open}
          type={"blue-main"}
          className={classes.addPromptButton}
        >
          Новый промпт
        </Button>
      </div> 
      {selectPrompts.length ? 
        <div className={classes.list}>
          {selectPrompts ? (
            selectPrompts.map((prompt) => (
              <PromptCard prompt={prompt} key={prompt.id} />
            ))
          ) : (
            <div className={classes.notSelect}>Не выбран бот</div>
          )}
        </div> : 
        <NoDataBar titleType="NO_PROMTS" className={classes.noData}/>     
      }

      {/* Модальные окна */}
      {modalCreatePrompt.isOpen && (
        <ModalCreatePrompt
          type={selectPromptsType}
          onClose={modalCreatePrompt.close}
        />
      )}
    </div>    
  )
};
