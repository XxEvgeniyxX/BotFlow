import { useEffect } from "react";

import { Card_model1, ChannelIcon, DeleteButton, RefreshButton, Skeleton } from "@/components/ui/__index";
import { useCurrentBot } from "@/hooks";
import { useChannelInfo } from "@/hooks/useChannelInfo";

import classes from "./_ParsedChannelCard.module.scss";

type Props = {
  channelId: number
  botId: number
}

export const ParsedChannelCard = ({ channelId, botId }: Props) => {
  const {data: channelInfo, fetchOldData, fetchNewData, deleteData, isError, isSuccess, error} = useChannelInfo()
  const { updateCurrentBotFromServer, currentBot } = useCurrentBot()
  const state = isError ? "error" : isSuccess ? "success" : "loading"

  const refreshInfo = () => {
    if(state === "error" || state === "success") 
      fetchNewData({channelId, botId})
  }
  const deleteChannel = () => {
    if (!currentBot?.id) return
    deleteData(channelId, currentBot?.id).then(() => updateCurrentBotFromServer()).catch(() => {})
  }
  useEffect(() => {
    fetchOldData({channelId, botId})
  }, []);

  const Element_channel = () => {
    if (state === "loading") return (
      <div className={classes.skeletons}>
        <Skeleton type="SIMPLE_ELEMENT" className={classes.icon}/>
        <Skeleton type="SIMPLE_ELEMENT" className={classes.titleSkeleton}/>
      </div>
    )
    if (channelInfo) {
      return (
        <>
          <div className={classes.channel}>
            <ChannelIcon photoString={channelInfo.photo} className={classes.icon}/> 
            <div className={classes.channelInfo}>
              <p className={classes.title}>
                {channelInfo?.title}
              </p>
              <p className={classes.channelId}>
                Id: {channelInfo?.channelId}
              </p>
              <p className={classes.lastUpdate}>
                Данные от: {new Date(channelInfo.lastUpdate).toLocaleDateString()}
              </p>
            </div>
          </div>
          {state === "error" && 
          <div className={classes.error}>
            <p>Ошибка: {error}</p>
          </div>}
        </>
      );
    }
  };

  return (
    <Card_model1 className={classes.container}>
      {Element_channel()}
      
      <div className={classes.buttonsContainer}>
        <RefreshButton onClick={refreshInfo} className={classes.refreshButton}/>
        <DeleteButton onClick={deleteChannel} size={40} className={classes.deleteButton}/>      
      </div>
    </Card_model1>
  );
};
