import InputNumber from "antd/es/input-number/index";
import Radio from "antd/es/radio/index";
import Select from "antd/es/select/index";
import Switch from "antd/es/switch/index";
import TreeSelect from "antd/es/tree-select/index";
import { useState } from "react";

import { Button, DefaultInput, ModalWrapper } from "@/components";
import { ChannelIcon } from "@/components/ui/ChannelIcon";
import { compareArraysWithPrimitives as compareArrays } from "@/helpers/_index";
import { ClientTypes as CT } from "@/Types/ClientTypes";

import classes from "./_ModalChannels.module.scss";

import { ServerTypes as ST } from "@/Types/ServerTypes";

const { SHOW_PARENT } = TreeSelect;
const treeData = [
  {
    title: "Копировать все",
    value: "text photo video round voice sticker",
    key: "text photo video round voice sticker",
    children: [
      {
        title: "Текст",
        value: "text",
        key: "text",
      },
      {
        title: "Медиа",
        value: "photo video round voice sticker",
        key: "photo video round voice sticker",
        children: [
          {
            title: "Фото",
            value: "photo",
            key: "photo",
          },
          {
            title: "Видео",
            value: "video",
            key: "video",
          },
          {
            title: "Кружки",
            value: "round",
            key: "round",
          },
          {
            title: "Голосовые",
            value: "voice",
            key: "voice",
          },
          {
            title: "Стикеры",
            value: "sticker",
            key: "sticker",
          },
        ],
      },
    ],
  },
];
const options = [
  { label: "канал источник", value: "source_channels" },
  { label: "канал приёмник", value: "target_channels" },
];
const optionsForward = [
  { label: "Копировать все", value: "all" },
  { label: "Не копировать", value: "none" },
  { label: "Выборочно", value: "filter" },
];

type Props ={
  type: CT.ChannelType
  onSave: (...args: any) => unknown
  onClose: (...args: any) => unknown
  channel: ST.SourceChannel | ST.TargetChannel
  channelInfo: Omit<ST.ParsedChannel, "id">
}

export const ModalUpdateChannel = ({ type, onSave, onClose, channel, channelInfo }: Props) => {
  // Состояние ожидания ответа сервера
  const [isWaitServerResponce, SetIsWaitServResp] = useState(false)

  const channelType = type;
  const settings = channel.settings;
  // Исходные параметры канала
  const startSettings = {
    channelId: channel.id,
    username: channel.username,
    channelTitle: channelInfo.title,
    startChnlState: settings.enabled,
    copyMode: "mode" in settings ? settings.mode : ["text photo video round voice sticker"],
    copyForward: "forwardMessage" in settings ? settings.forwardMessage : "",
    whiteForwardList: "whiteForwardList" in settings ? settings.whiteForwardList || [""] : [""],
    delayPost: "delay" in settings ? settings.delay : 0,
    maxPosts: "maxPosts" in settings ? settings.maxPosts : 0,
  };

  // Состояния полей ввода
  const [channelState, SetChannelState] = useState(startSettings.startChnlState);
  const [copyMode, setCopyMode] = useState(startSettings.copyMode);
  const [copyForward, SetCopyForward] = useState(startSettings.copyForward);
  const [whiteForwardList, SetWhiteForwardList] = useState(startSettings.whiteForwardList);
  const [delayPost, SetDelayPost] = useState(startSettings.delayPost);
  const [maxPosts, SetMaxPosts] = useState(startSettings.maxPosts);


  // Пропсы для компонентов
  const copyModeProps = channelType === "source_channels" && {
    treeData,
    value: copyMode,
    onChange: (value: string[]) => setCopyMode(value.length ? value.map(v => v.split(" ")).flat() : []),
    treeCheckable: true,
    showCheckedStrategy: SHOW_PARENT,
    placeholder: "Выберите что копировать из канала",
    style: {
      width: "100%",
    },
    status: copyMode.length == 0 ? "error" as const : "" as const,
  };
  const whiteForwardListProps = channelType === "source_channels" && {
    mode: "tags" as const,
    style: { width: "100%" },
    placeholder: "Введи каналы @username",
    onChange: SetWhiteForwardList,
    defaultValue: whiteForwardList,
    status:
      copyForward === "filter" as const && !whiteForwardList?.length ? "error" as const : "" as const,
  };


  const isSaveButEnabled = () => {
    if (isWaitServerResponce) return false

    if (channelType === "source_channels" && copyMode.length === 0)
      return false;
    if (copyForward === "filter" && !whiteForwardList?.length) return false;
    if (
      channelState === startSettings.startChnlState &&
      compareArrays(copyMode, startSettings.copyMode) &&
      copyForward === startSettings.copyForward &&
      (compareArrays(whiteForwardList, startSettings.whiteForwardList) || copyForward !== "filter") &&
      delayPost === startSettings.delayPost &&
      maxPosts === startSettings.maxPosts
    )
      return false;
    return true;
  };

  const packingSettings = () => {
    if (channelType === "source_channels") {
      return {
        enabled: channelState,
        mode: copyMode.map((mode) => mode.split(" ")).flat(),
        forwardMessage: copyForward,
        whiteForwardList: copyForward === "filter" ? whiteForwardList : [],
      };
    }
    if (channelType === "target_channels") {
      return {
        enabled: channelState,
        delay: delayPost,
        maxPosts,
      };
    }
  };
  const saveChannel = async () => {
    SetIsWaitServResp(true)
    const prop = {
      settings: packingSettings(),
    };
    const result = await onSave(prop);
    if (result) onClose()
    if (!result) SetIsWaitServResp(false)
  };

  const Element_Settings = () => {
    if (channelType == "source_channels")
      return (
        <div className={classes.settings}>
          <div>
            <h5 className={classes.subTitle}>{"Состояние"}</h5>
            <Switch
              defaultChecked={startSettings.startChnlState}
              onChange={SetChannelState}
            />
            <p className={channelState ? classes.green : classes.red}>
              {channelState ? "активен" : "остановлен"}
            </p>
          </div>
          <div>
            <h5 className={classes.subTitle}>Режим копирования</h5>
            <div style={{ flex: 1 }}>
              <TreeSelect {...copyModeProps} />
            </div>
          </div>
          <div>
            <h5 className={classes.subTitle}>Копировать пересланные сообщения</h5>
            <Radio.Group
              options={optionsForward}
              defaultValue={copyForward}
              onChange={(e) => SetCopyForward(e.target.value)}
            />
            {copyForward === "filter" && <Select {...whiteForwardListProps} />}
          </div>
        </div>
      );
    if (channelType == "target_channels")
      return (
        <div className={classes.settings}>
          <div>
            <h5 className={classes.subTitle}>{"Состояние"}</h5>
            <Switch
              onChange={SetChannelState}
              defaultChecked={startSettings.startChnlState}
            />
            <p className={channelState ? classes.green : classes.red}>
              {channelState ? "активен" : "остановлен"}
            </p>
          </div>
          <div>
            <h5 className={classes.subTitle}>Задержка перед публикацией</h5>
            <InputNumber
              min={0}
              max={60}
              placeholder="минуты"
              defaultValue={delayPost}
              onChange={(v)=> v === null || SetDelayPost(v)}
              changeOnWheel
            />
          </div>
          <div>
            <h5 className={classes.subTitle}>Максимум постов в сутки</h5>
            <InputNumber
              min={1}
              max={1000}
              placeholder="введи число"
              defaultValue={maxPosts}
              onChange={(v)=> v === null || SetMaxPosts(v)}
              changeOnWheel
            />
          </div>
        </div>
      );
  };

  return (
    <ModalWrapper>
      <div className={classes.modalContent}>
        <h4 className={classes.title}>Настройки канала</h4>

        <div className={classes.channelInfoBlock}>

          <DefaultInput
            className={classes.ChannelSelector}
            value={startSettings.channelTitle}
            disabled={true}
          ></DefaultInput>   
          <ChannelIcon photoString={channelInfo.photo} className={classes.icon}/>       
        </div>


        <Radio.Group
          className={classes.Radio}
          block
          options={options}
          defaultValue={channelType}
          optionType="button"
          buttonStyle="solid"
          disabled={true}
        />
        <div className={classes.settingsWrapper}>
          <h4 className={classes.title}>Настройки</h4>
          {Element_Settings()}
        </div>

        <div className={classes.buttons}>
          <Button type={"blue-main"} disabled={!isSaveButEnabled()} onClick={saveChannel}>
            Сохранить
          </Button>
          <Button className={classes.ButtonSave} onClick={onClose} type={"grey-transparent"}>
            Закрыть
          </Button>
        </div>
      </div>
    </ModalWrapper>
  );
};
