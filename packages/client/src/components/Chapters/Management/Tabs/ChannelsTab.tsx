import ConfigProvider from "antd/es/config-provider/index";
import Radio from "antd/es/radio/index";
import { useEffect, useState } from "react";

import { Button } from "@/components";
import { NoDataBar, Skeleton} from "@/components/ui/__index";
import { useCheckServerStatus, useModal, useCurrentBot, useSourceChannels, useTargetChannels, useParsedChannels } from "@/hooks";
import { ClientTypes as CT } from "@/Types/ClientTypes";

import classes from "./_ChannelsTab.module.scss";
import { ChannelCard } from "./ChannelsTabF/ChannelCard.js";
import { ParsedChannelCard } from "./ChannelsTabF/ParsedChannelCard.js";
import { ModalCreateChannel } from "./ModalWindows/ModalCreateChannel";


const options = [
  { label: "источники", value: "source_channels" },
  { label: "приёмники", value: "target_channels" },
  { label: "обработанные", value: "parsed_channels" },
];

export const ChannelsTab = () => {
  const {isLoading, serverStatus} = useCheckServerStatus()

  // Селекторы Zustand
  const { sourceChannels } = useSourceChannels();
  const { targetChannels } = useTargetChannels(); 
  const { currentBot } = useCurrentBot();
  const { updateChannelsIds, updateChannelsTitles } = useParsedChannels();

  const modalCreateChannel = useModal();

  // Выбранный тип канала
  const [selectChannelType, SetSelectChannelType] = useState<CT.ChannelType | "parsed_channels">("source_channels");

  useEffect(() => {
    updateChannelsIds();
    updateChannelsTitles();
  }, [])
  
  const Element_ChannelList = () => {
    if (selectChannelType === "source_channels")
      return sourceChannels.length ? sourceChannels.map((channel) => (
        <ChannelCard
          channel={channel}
          key={channel.id}
          type={"source_channels"}
        />
      )) : (<NoDataBar title="Нет каналов" subtitle="Нужно добавить каналы"/>);
      
    if (selectChannelType === "target_channels")
      return targetChannels.length ? targetChannels.map((channel) => (
        <ChannelCard
          channel={channel}
          key={channel.id}
          type={"target_channels"}
        />
      )) : (<NoDataBar title="Нет каналов" subtitle="Нужно добавить каналы"/>);
      
    if (selectChannelType === "parsed_channels"){
      if (!currentBot) return <NoDataBar title="Нет каналов" subtitle="Не выбран бот"/>
      if (!currentBot.parsedChannelIds.length) 
        return <NoDataBar title="Нет каналов" subtitle="Тут появляются все каналы, которые обрабатывал выбранный аккаунт, когда был активен"/>
      else 
        return (
        currentBot.parsedChannelIds.map((channelId) => (
          <ParsedChannelCard
            key={channelId}
            channelId={channelId}
            botId={currentBot?.id}
          />))
        )
    }
      
    return <div className={classes.notSelect}>Ошибка</div>;
  };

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
            defaultValue="source_channels"
            optionType="button"
            buttonStyle="solid"
            onChange={(e) => SetSelectChannelType(e.target.value)}
            style={{ width: 200, zIndex: 1, }}
          />
        </ConfigProvider>

        {selectChannelType !== "parsed_channels" &&         
        <Button
          className={classes.addChannelButton}
          onClick={modalCreateChannel.open}
          type={"blue-main"}
        >
          Новый канал
        </Button>}

      </div>
      <div className={classes.list}>
        {Element_ChannelList()}
      </div>

      {/* Модалки */}
      {modalCreateChannel.isOpen && selectChannelType !== "parsed_channels" && (
        <ModalCreateChannel
          type={selectChannelType}
          onClose={modalCreateChannel.close}
        />
      )}
    </div> 
  )
};
