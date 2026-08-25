import { useEffect, useRef, useState } from "react";

import { Button, DefaultInput } from "@/components";
import { ToggleVisibilityButton } from "@/components/ui/__index";
import { Validator } from "@/helpers/Validator";
import { useCurrentBot, useMaskChar } from "@/hooks";
import { router } from "@/router/router.js";
import { useStore } from "@/store/Storage";

import classes from "./_SettingsTab.module.scss";


import { ServerTypes as ST } from "@/Types/ServerTypes";


export const SettingsTab = () => {
  const {currentBot: bot} = useCurrentBot();
  const phoneNumberState = useMaskChar({ line: bot?.user_info.phone_number, countFirstVisibleChars: 4 })
  const apikeyState = useMaskChar({ line: bot?.credentials.openai.api_key, countFirstVisibleChars: 15 })
  const updateCurrentBot = useStore((state) => state.updateCurrentBot);
  
  const startApiKey = useRef(bot?.credentials.openai.api_key)
  const startChatModel = useRef(bot?.credentials.openai.default_model)
  const [apiKey, SetApiKey] = useState(bot?.credentials.openai.api_key)
  const [AIModel, SetDefModel] = useState(bot?.credentials.openai.default_model)

  const isApiKeyValid = Validator.OpenAIKey(apiKey)
  const isAIModelValid = Validator.AIModel(AIModel)
  const isSaveButtonEnabled = (startApiKey.current !== apiKey || startChatModel.current !== AIModel)
  const isInputDisabled = !bot

  useEffect(() => {
    startApiKey.current = bot?.credentials.openai.api_key
    startChatModel.current = bot?.credentials.openai.default_model
    SetApiKey(bot?.credentials.openai.api_key)
    SetDefModel(bot?.credentials.openai.default_model)
  }, [bot])

  const visibleSettings = {
    session: bot?.credentials.telegram.user_session,
    apiId: bot?.credentials.telegram.api_id.toString(),
    apiHash: bot?.credentials.telegram.api_hash,
    apiAiKey: bot?.credentials?.openai.api_key,
    AiModel: bot?.credentials?.openai.default_model,
  };


  const saveSettings = async () => {
    if(!bot) return
    const settingsToSave: Partial<ST.StorageBot> = {
      credentials: {
        telegram: bot.credentials.telegram,
        openai: {
          api_key: apiKey || bot.credentials.openai.api_key,
          default_model: AIModel || bot.credentials.openai.default_model
        }
      },
    }
    const responce = await router.updateBot(bot.id, settingsToSave);
    if (responce.success) updateCurrentBot(responce.data)
  };

  return (
    <div className={classes.wrapper}>
      <div className={classes.container}>
        <div className={classes.section}>
          <h3 className={classes.sectionTitle}>Информация о боте</h3>
          
          <div className={classes.grid}>
            <div className={classes.field}>
              <span className={classes.label}>Name:</span>
              <span className={classes.value}>{bot?.bot_info.name || "—"}</span>
            </div>
            
            <div className={classes.field}>
              <span className={classes.label}>Description:</span>
              <span className={classes.value}>{bot?.bot_info.description || "—"}</span>
            </div>
            
            <div className={classes.field}>
              <span className={classes.label}>Telegram username:</span>
              <span className={classes.value}>{bot?.user_info.telegram_username || "—"}</span>
            </div>
            
            <div className={classes.field}>
              <span className={classes.label}>Phone number:</span>
              <div className={classes.phoneNumberField}>
                <span className={classes.value}>+{phoneNumberState.currentValue || "—"}</span>
                {phoneNumberState.currentValue && 
                  <ToggleVisibilityButton 
                    isVisible={phoneNumberState.isVisible} 
                    onToggle={() => phoneNumberState.toggle()}
                    className={classes.ToggleVisibilityButton}/>}                
              </div>

            </div>
            
            <div className={classes.field}>
              <span className={classes.label}>ApiId telegram:</span>
              <span className={classes.value}>{bot?.credentials.telegram.api_id || "—"}</span>
            </div>
          </div>
        </div>

        <div className={classes.divider} />

        <div className={classes.section}>
          <h3 className={classes.sectionTitle}>Настройки API</h3>
          
          <div className={classes.settingsGrid}>
            <div className={classes.settingField}>
              <div className={classes.settingsHeader}>
                <span className={classes.label}>OpenAi ApiKey:</span>
                {apikeyState.currentValue && <ToggleVisibilityButton 
                  isVisible={apikeyState.isVisible} 
                  onToggle={() => apikeyState.toggle()}
                  className={classes.ToggleVisibilityButton}/>}                
              </div>
              <DefaultInput
                value={apikeyState.currentValue}
                placeholder="sk-..."
                onChange={SetApiKey}
                className={classes.input}
                isValid={isApiKeyValid}
                disabled={isInputDisabled}
              />
            </div>
            
            <div className={classes.settingField}>
              <div className={classes.settingsHeader}>
                <span className={classes.label}>Default chat model:</span>
              </div>
              <DefaultInput
                value={visibleSettings.AiModel}
                placeholder="gpt-4..."
                onChange={SetDefModel}
                className={classes.input}
                isValid={isAIModelValid}
                disabled={isInputDisabled}
              />
            </div>
          </div>
        </div>
      </div>
      <Button
        type="blue-main"
        style={{ marginTop: 40 }}
        onClick={saveSettings}
        disabled={bot ? !isSaveButtonEnabled : true}
      >
        Сохранить
      </Button>
    </div>
  );
};
