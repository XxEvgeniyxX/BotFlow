import { useEffect } from "react";

import { UISelect } from "@/components";
import { useBotsNames, useCurrentBot, usePrompts, useSourceChannels, useTargetChannels } from "@/hooks"

import classes from "./_BotConstructor.module.scss";
import { Interface } from "./Interface";




export const BotConstructor = () => {
  const { botsNames, getNames } = useBotsNames()
  const { currentBot, getById } = useCurrentBot();
  const { updateAll: updateSCh } = useSourceChannels()
  const { updateAll: updateTCh } = useTargetChannels()
  const { updateAll: updatePromts } = usePrompts()

  useEffect(() => {
    getNames().catch(() => {})
    updateSCh().catch(() => {})
    updateTCh().catch(() => {})
    updatePromts().catch(() => {})
  }, []);

  const onChangeBot = async (botId: number) => getById(botId).catch(() => {})

  const BOTS_NAMES = botsNames ? botsNames.map((elem) => ({ value: elem.id, label: elem.name })) : [];

  return (
    <div className={classes.BotConstructor}>
      <UISelect
        option={BOTS_NAMES}
        noOptionMessage={'Нет ботов, создай аккаунт'}
        style={{ gridArea: "select" }}
        onChange={onChangeBot}
        defaultLabel={currentBot?.bot_info.name || "Выбери бота"}
        className={classes.selector}
      ></UISelect>
      <Interface></Interface>
    </div>
  );
};
