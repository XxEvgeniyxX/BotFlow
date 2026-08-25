import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import InputNumber from "antd/es/input-number/index";
import Radio from "antd/es/radio/index";
import Select from "antd/es/select/index";
import Switch from "antd/es/switch/index";
import TreeSelect from "antd/es/tree-select/index";
import { useEffect, useState } from "react";

import { Button, ModalWrapper, UISelect } from "@/components";
import { ChannelIcon } from "@/components/ui/ChannelIcon";
import { Validator } from "@/helpers/_index";
import { useParsedChannels, useSourceChannels, useTargetChannels } from "@/hooks";
import { useChannelInfo } from "@/hooks/useChannelInfo";
import { ClientTypes as CT } from "@/Types/ClientTypes";

import classes from "./_ModalChannels.module.scss";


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

type Props = {
  type: CT.ChannelType
  onClose: (...args: any) => unknown
}

export const ModalCreateChannel = ({ type, onClose }: Props) => {
  // Состояние ожидания ответа сервера
  const [isWaitServerResponce, SetIsWaitServResp] = useState(false)

  const {data, fetchOldData, reset, isLoading} = useChannelInfo()
  const {parsedChannelsIds, parsedChannelsTitles} = useParsedChannels();
  const {createOnServer: createTargetCh} = useTargetChannels();
  const {createOnServer: createSourceCh} = useSourceChannels()

  // Состояния полей ввода
  const [channelType, setChannelType] = useState(type || "source_channels");
  const [channelId, setChannelId] = useState<number | null>(null);
  const [channelTitle, setChannelTitle] = useState<string | null>(null); // отвечал за ручной ввод имени канала, оставлен, т.к. возможно будет реализовано
  const [startChnlState, setStartChnlState] = useState(false);
  const [copyMode, setCopyMode] = useState(["text photo video round voice sticker"]);
  const [copyForward, setCopyForward] = useState("all");
  const [whiteForwardList, setWhiteForwardList] = useState([]);
  const [delayPost, setDelayPost] = useState(0);
  const [maxPosts, setMaxPosts] = useState(10);

  // Флаги валидности заполнения полей
  const isValidId = data ? true : channelId ? Validator.channelId(String(channelId)) : false
  const isValidTitle = data ? true : channelTitle ? Validator.title(channelTitle) : false

  useEffect(() => {
    const id = Number(channelId)
    if (parsedChannelsIds.includes(id)) fetchOldData({channelId: id})
      else reset()
  }, [channelId])

  // Пропсы для компонентов
  const copyModeProps = {
    treeData,
    value: copyMode,
    onChange: (value: string[]) => setCopyMode(value),
    treeCheckable: true,
    showCheckedStrategy: SHOW_PARENT,
    placeholder: "Выберите что копировать из канала",
    style: {
      width: "100%",
    },
    status: copyMode.length == 0 ? "error" as const : "" as const,
  };
  const whiteForwardListProps = {
    mode: "tags" as const,
    style: { width: "100%" },
    placeholder: "Введи каналы @username",
    onChange: setWhiteForwardList,
    defaultValue: whiteForwardList,
    status: copyForward == "filter" as const && whiteForwardList === null ? "error" as const : "" as const,
  };

  const isSaveButEnabled = () => {
    if (!isValidId || !isValidTitle) return false;
    if (isWaitServerResponce) return false

    if (copyMode.length == 0 && channelType == "source_channels") return false;
    if (whiteForwardList.length == 0 &&
      copyForward == "filter" &&
      channelType == "source_channels"
    ) return false;
    return true;
  };

  const createChannel = async () => {
    SetIsWaitServResp(true)

    if (channelType == "source_channels") {
      const prop = {
        id: Number(channelId),
        title: data?.title || channelTitle,
        settings: {
          enabled: startChnlState,
          mode: copyMode.map((mode) => mode.split(" ")).flat(),
          forwardMessage: copyForward,
          whiteForwardList: copyForward == "filter" ? whiteForwardList : null,
        }
      } as ET.SourceChannel
      createSourceCh(prop)
        .then(() => onClose())
    }
    if (channelType == "target_channels") {
      const prop = {
        id: Number(channelId),
        title: data?.title || channelTitle,
        settings: {
          enabled: startChnlState,
          delay: delayPost,
          maxPosts,
        }
      } as ET.TargetChannel
      createTargetCh(prop)
        .then(() => onClose())
    }

    SetIsWaitServResp(false)
  };

  const Element_Settings = () => {
    if (channelType == "source_channels")
      return (
        <section className={classes.settings}>
          <div>
            <h5 className={classes.subTitle}>Начальное состояние</h5>
            <Switch
              defaultChecked={startChnlState}
              onChange={setStartChnlState}
            />
            <p className={startChnlState ? classes.green : classes.red}>
              {startChnlState ? "активен" : "остановлен"}
            </p>
          </div>
          <div>
            <h5 className={classes.subTitle}>Режим копирования (в разработке)</h5>
            <div style={{ flex: 1 }}>
              <TreeSelect {...copyModeProps} />
            </div>
          </div>
          <div>
            <h5 className={classes.subTitle}>Копировать пересланные сообщения</h5>
            <Radio.Group
              options={optionsForward}
              defaultValue={copyForward}
              onChange={(e) => setCopyForward(e.target.value)}
            />
            {copyForward === "filter" && <Select {...whiteForwardListProps} />}
          </div>
        </section>
      );
    if (channelType == "target_channels")
      return (
        <section className={classes.settings}>
          <div>
            <h5 className={classes.subTitle}>Начальное состояние</h5>
            <Switch
              onChange={setStartChnlState}
              defaultChecked={startChnlState}
            />
            <p className={startChnlState ? classes.green : classes.red}>
              {startChnlState ? "активен" : "остановлен"}
            </p>
          </div>
          <div>
            <h5 className={classes.subTitle}>Задержка перед публикацией (в разработке)</h5>
            <InputNumber
              min={0}
              max={60}
              placeholder="минуты"
              defaultValue={delayPost}
              onChange={(v)=>v && setDelayPost(Number(v))}
              changeOnWheel
            />
          </div>
          <div>
            <h5 className={classes.subTitle}>Максимум постов в сутки (в разработке)</h5>
            <InputNumber
              min={1}
              max={1000}
              placeholder="введи число"
              defaultValue={maxPosts}
              onChange={(v)=>v && setMaxPosts(Number(v))}
              changeOnWheel
            />
          </div>
        </section>
      );
  };

  return (
    <ModalWrapper>
      <div className={classes.modalContent}>
        <h4 className={classes.title}>Добавление канала</h4>

        <div className={classes.channelInfoBlock}>
          <UISelect 
            option={parsedChannelsTitles.map((data) => {
              return {label: data.title, value: data.id}
            })}
            defaultLabel={'выбери канал'}
            noOptionMessage={'Нет доступных каналов'}
            onChange={setChannelId}
            className={classes.ChannelSelector}
            zIndexPortal={9999}
          />
          <ChannelIcon photoString={data?.photo} className={classes.icon} isLoading={isLoading}/>         
        </div>


        <Radio.Group
          className={classes.Radio}
          block
          options={options}
          defaultValue={channelType}
          optionType="button"
          buttonStyle="solid"
          onChange={(e) => setChannelType(e.target.value)}
          
        />
        <div className={classes.settingsWrapper}>
          <h4 className={classes.title}>Настройки</h4>
          {Element_Settings()}
        </div>

        <div className={classes.buttons}>
          <Button
            type={"blue-main"}
            disabled={!isSaveButEnabled()}
            onClick={createChannel}
          >
            Создать
          </Button>
          <Button type={"grey-transparent"} onClick={onClose}>
            Закрыть
          </Button>          
        </div>

      </div>
    </ModalWrapper>
  );
};
