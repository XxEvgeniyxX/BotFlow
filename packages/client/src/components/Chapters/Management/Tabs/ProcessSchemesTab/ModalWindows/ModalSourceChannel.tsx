import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import { useState, useEffect, useRef } from "react";

import { UISelect, Button, ModalWrapper } from "@/components";
import { ChannelIcon } from "@/components/ui/ChannelIcon";
import { useChannelInfo } from "@/hooks/useChannelInfo";

import classes from "./_ModalSourceChannel.module.scss";



const emptyChannel = { title: "канал не выбран" };

type Prop = {
  sourceChannelId: number | null
  sourceChannels: ET.SourceChannel[]
  onSave: (...args: any) => unknown
  onClose: (...args: any) => unknown
}

export const ModalSourceChannel = ({
  sourceChannelId,
  sourceChannels,
  onSave,
  onClose,
}: Prop) => {
  const [channelId, SetChannelId] = useState(sourceChannelId);
  const {data, fetchOldData, isLoading} = useChannelInfo()

  const channel = sourceChannels.find((elem) => elem.id === channelId) || emptyChannel;
  const startChannelId = useRef(sourceChannelId);
  const saveButtonDisable = startChannelId.current === channelId ? true : false

  useEffect(() => {
    if (!channelId) return
    fetchOldData({channelId: channelId})
  }, [channelId]);

  const _onSave = () => {
    onSave({ sourceChannelId: channelId });
    onClose()
  };

  return (
    <ModalWrapper>
      <div className={classes.modalContent}>
        <h4 className={classes.title}>Выбор канала источника</h4>

        <UISelect
          option={sourceChannels.map((elem) => {
            return { label: elem.title, value: elem.id };
          })}
          noOptionMessage={'нет подходящих каналов'}
          defaultLabel={channelId ? channel.title : "выбери канал"} 
          onChange={SetChannelId}
          zIndexPortal={9999}
        ></UISelect> 

        <div className={classes.channelInfoBlock}>
          <ChannelIcon photoString={data?.photo} isLoading={isLoading} className={classes.icon}/>
          <p className={classes.subTitle}> {data?.title || channel.title} </p>
        </div>
        <div className={classes.buttons}>
          <Button onClick={_onSave} type={"blue-main"} disabled={saveButtonDisable}>
            Сохранить
          </Button>
          <Button onClick={onClose} type={"grey-transparent"}>Закрыть</Button>          
        </div>

      </div>
    </ModalWrapper>
  );
};
