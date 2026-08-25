import { Button } from "@/components";
import { NoDataBar, Skeleton } from "@/components/ui/__index";
import { useCheckServerStatus, useCurrentBot, useScheme } from "@/hooks";

import classes from "./_ProcessingSchemesTab.module.scss";
import { Scheme } from "./ProcessSchemesTab/_index";


const newScheme = {
  name: "name",
  endChannelName: "",
  targetChannelId: 0,
  chainsId: [],
}

export const ProcessingSchemesTab = () => {
  const { isLoading, serverStatus } = useCheckServerStatus()
  const { currentBot: bot, updateCurrentBot } = useCurrentBot() 
  const { createScheme } = useScheme()

  const createNewScheme = async () => {
    if(!bot) return
    
    createScheme(newScheme, bot.id)
      .then((newScheme) => updateCurrentBot({...bot, schemesId: [...bot.schemesId, newScheme.id]}))
      .catch(() => {})
  };

  if (isLoading) return <Skeleton type="PROMPTS"/>
  if (!serverStatus) return <NoDataBar titleType="SERVER_OFFLINE" className={classes.noData}/>
  if (!bot?.schemesId) return (<NoDataBar title="Не выбран бот" className={classes.noData}/>)
  return (
      <div className={classes.wrapper}>
        <Button
          onClick={createNewScheme}
          type={"blue-main"}
          disabled={bot ? false : true}
        >
          + Схема
        </Button>
        {
        bot.schemesId.length 
          ? bot.schemesId.map((id) => <Scheme schemeId={id} key={id}/>) 
          : <NoDataBar title="Тут пока пусто" subtitle="добавь схему" className={classes.noData}/>
        }
      </div> 
  );
};


  