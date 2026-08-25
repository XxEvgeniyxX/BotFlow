import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import { useEffect, useRef, useState } from "react";

import { UISelect, Button } from "@/components";
import { ModalWrapper } from "@/components/generalModalWindow/__index";
import { ChannelIcon } from "@/components/ui/ChannelIcon";
import { useTargetChannels } from "@/hooks";
import { useChannelInfo } from "@/hooks/useChannelInfo";

import classes from "./ModalScheme.module.scss";


type Props = {
  scheme: ET.Scheme
  targetChannel?: ET.TargetChannel
  updateScheme: (props:{name?: string, targetChannelId?: number}, schemeId: number) => unknown
  onClose: () => void
}

export const ModalScheme = ({
  scheme,
  targetChannel,
  updateScheme,
  onClose,
}: Props) => {
  const [channelId, SetChannelId] = useState(targetChannel?.id);
  const [curSchemeName, SetCurSchemeName] = useState(scheme.name);
  const {data, fetchOldData, isLoading} = useChannelInfo()

  const {targetChannels} = useTargetChannels();

  const startChannelId = useRef(targetChannel?.id);
  const startSchemeName = useRef(scheme.name);

  const saveButtonDisable = (startChannelId.current !== channelId || 
    startSchemeName.current !== curSchemeName) && curSchemeName !== "" ? false : true

  const saveScheme = () => {
    if (startChannelId.current !== channelId)
      updateScheme({ name: curSchemeName, targetChannelId: channelId }, scheme.id);
    else updateScheme({ name: curSchemeName }, scheme.id);
  };
  const onSave = () => {
    saveScheme()
    onClose()
  }

  useEffect(() => {
    if (!channelId) return
    fetchOldData({channelId: channelId})
  }, [channelId]);

  return (
    <ModalWrapper>
        <div className={classes.modalContent}>
            <h4 className={classes.title}>Название схемы</h4> 
            <input
                className={classes.input}
                value={curSchemeName}
                placeholder={"Введите название схемы..."}
                onChange={(v) => SetCurSchemeName(v.target.value)}
            />

            <h4 className={classes.subtitle}>Канал для постов</h4>
              <UISelect
                  option={targetChannels.map((channel) => ({
                    label: channel.title,
                    value: channel.id,
                  }))}
                  noOptionMessage={'нет подходящий каналов'}
                  defaultLabel={targetChannel?.title || "Выберите канал"}
                  onChange={SetChannelId} 
                  zIndexPortal={9999}
              />
              <div className={classes.channelInfoBlock}>
                <ChannelIcon photoString={data?.photo} isLoading={isLoading} className={classes.icon}/>
                <p className={classes.subTitle}> {data?.title || targetChannel?.title} </p>
              </div>
            
            <div className={classes.buttons}>
              <Button
                  className={classes.saveButton}
                  disabled={saveButtonDisable}
                  onClick={onSave}
                  type={"blue-main"}
              >
                  Сохранить
              </Button>
              <Button
                  className={classes.closeButton}
                  onClick={onClose}
                  type={"grey-transparent"}
              >
                  Закрыть
              </Button>
            </div>
        </div>
    </ModalWrapper>
  );
};
