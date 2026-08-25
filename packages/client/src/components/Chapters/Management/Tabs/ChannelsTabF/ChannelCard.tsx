import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import { memo, useEffect, useState } from "react";

import { ModalDelete } from "@/components";
import { ChannelIcon, SettingsButton, Skeleton } from "@/components/ui/__index";
import { Card_model1 } from "@/components/ui/__index";
import { DeleteButton } from "@/components/ui/Buttons/DeleteButton";
import { useModal, useCurrentBotId } from "@/hooks";
import { useChannelInfo } from "@/hooks/useChannelInfo";
import { router } from "@/router/router.js";
import { useStore } from "@/store/Storage";
import { ClientTypes as CT } from "@/Types/ClientTypes";

import { ModalUpdateChannel } from "../ModalWindows/ModalUpdateChannel";

import classes from "./_ChannelCard.module.scss";

type Prop = {
  channel: ET.SourceChannel | ET.TargetChannel
  type: CT.ChannelType
}

export const ChannelCard = memo( function ChannelCard ({ channel, type }: Prop) {
  const {data: channelInfo, fetchOldData, isError, isSuccess} = useChannelInfo()
  const state = isError ? "error" : isSuccess ? "success" : "loading"
  const channelId = channel.id; 

  const updateTargetChannel = useStore((state) => state.updateTargetChannel);
  const updateSourceChannel = useStore((state) => state.updateSourceChannel);
  const deleteSourceChannel = useStore((state) => state.deleteSourceChannel);
  const deleteTargetChannel = useStore((state) => state.deleteTargetChannel);
  const botId = useCurrentBotId()

  const modalSettingsChannel = useModal();
  const modalDeleteChannel = useModal();

  useEffect(() => {
    fetchOldData({channelId})
  }, [])

  const updateChannel = async (prop: ET.SourceChannel | ET.TargetChannel) => {
    if (type === "source_channels"){
      const properties = prop as ET.SourceChannel
      const responce = await router.updateSourceChannel(channelId, properties)
      if (responce.success) {
        modalSettingsChannel.close();
        updateSourceChannel(responce.data)
      }
    }
    if (type === "target_channels"){
      const properties = prop as ET.TargetChannel
      const responce = await router.updateTargetChannel(channelId, properties)
      if (responce.success) {
        modalSettingsChannel.close();
        updateTargetChannel(responce.data)
      }
    }

  };
  const deleteChannel = async () => {
    const responce =
      type === "source_channels"
        ? await router.deleteSourceChannel(channelId)
        : await router.deleteTargetChannel(channelId);

    if (responce.success) {
      modalDeleteChannel.close();
      if (type === "source_channels") deleteSourceChannel(channelId)
        else deleteTargetChannel(channelId);
    }
  };

  const Element_ChanneilInfo = () => {
    if (state === "loading") 
      return (
        <>
          <Skeleton type="SIMPLE_ELEMENT" className={classes.icon}/>
          <Skeleton type="SIMPLE_ELEMENT" />    
        </>
      )
    else 
      return (
        <>
          <ChannelIcon photoString={channelInfo?.photo} className={classes.icon}/>
          <div className={classes.title}><p>{channelInfo?.title || channel.title}</p></div>
        </>
      )
  };

  return (
    <Card_model1>
      <div className={classes.leftSide}>
        {Element_ChanneilInfo()}
      </div>
      <div className={classes.rightSide}>
        <SettingsButton onClick={modalSettingsChannel.open} size={40}/>
        <DeleteButton onClick={modalDeleteChannel.open} size={40}/>
      </div>


      {/* Модальные окна */}
      {modalDeleteChannel.isOpen && (
        <ModalDelete
          text="Удалить канал?"
          onDelete={deleteChannel}
          onClose={modalDeleteChannel.close}
        />
      )}
      {modalSettingsChannel.isOpen && channelInfo &&(
        <ModalUpdateChannel
          type={type}
          channel={channel}
          channelInfo={channelInfo}
          onClose={modalSettingsChannel.close}
          onSave={updateChannel}
        />
      )}
    </Card_model1>
  );
});
