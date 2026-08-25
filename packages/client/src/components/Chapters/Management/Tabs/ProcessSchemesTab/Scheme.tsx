import { memo, useEffect } from "react";

import { Button, ModalDelete, ModalScheme, Chain } from "@/components";
import { SettingsButton, DeleteButton, ExpandButton, Tooltip, Skeleton } from "@/components/ui/__index";
import { useChain, useContentDropdownContainer, useCurrentBot, useScheme, useTargetChannels, useModal } from "@/hooks";

import classes from "./_Scheme.module.scss";

const ChainHeight = 110
const gap = 15

export type SchemeProps = {
  schemeId: number
}

export const Scheme = memo(function Scheme({ schemeId }: SchemeProps) {
  const { updateCurrentBot } = useCurrentBot()
  const { scheme, isLoading, getScheme, updateScheme, deleteScheme, updateState: updateSchemeState } = useScheme()
  const { createChain } = useChain()
  const chainsIds = scheme?.chainsId

  const { isOpen, isContentVisible, openSchemesContainer, closeSchemesContainer} = useContentDropdownContainer()

  const { targetChannels } = useTargetChannels();
  const targetChannel = targetChannels?.find((channel) => channel.id === scheme?.targetChannelId);

  const modalSettings = useModal()
  const modalDelete = useModal()

  useEffect(() => {
    getScheme(schemeId).catch(() => {});
  }, [schemeId]);

  const deleteSchemeHandler = () => {
    deleteScheme(schemeId)
      .then(() => updateCurrentBot((bot) => bot && {...bot, schemesId: bot.schemesId.filter(id => id !== schemeId)}))
      .catch(() => {})
  }
  const createNewChain = () => {
    if(!isOpen) openSchemesContainer()

    createChain({targetChannelId: targetChannel?.id}, schemeId)
      .then((newChain) => updateSchemeState(prev => prev && {...prev, chainsId: [...prev.chainsId, newChain.id]}))
      .catch(() => {})
  };

  const addChainButtonHandler = () => isLoading || createNewChain()
  const settingsButtonHandler = () => isLoading || modalSettings.open()
  const deleteButtonHandler = () => isLoading || modalDelete.open()
  const expandButtonHandler = () => isOpen ? closeSchemesContainer() : openSchemesContainer()
 

  const schemesContainerHeight = isLoading ? 50 : (chainsIds?.length ? chainsIds.length * (ChainHeight + gap) - gap : gap)
  return (
    <div className={classes.ChannelBlock}>
      <header className={classes.header}>
        {isLoading ? 
          <Skeleton type="SIMPLE_ELEMENT" className={classes.leftGroupSkeleton}/>
          : <div className={classes.leftGroup}>
              <h3>{scheme?.name || ""}</h3>
              <span className={`${classes.channelName} ${targetChannel ? classes.filled : classes.empty}`}>
                {targetChannel ? targetChannel.title : "канал не указан"}
              </span>          
          </div> 
        }
        <div className={classes.rightGroup}> 
          <Button 
            type={"blue-main"} 
            onClick={addChainButtonHandler}
            className={classes.addButton}
          >
            <span className={classes.plusIcon}>+</span> Цепочка
          </Button>
          <SettingsButton onClick={settingsButtonHandler} size={40}/>
          <DeleteButton onClick={deleteButtonHandler} size={40}/>
          <Tooltip text={isOpen ? 'свернуть' : 'развернуть'} delay={900} colorTheme="white" tip_left={3} tip_top={-5}>
              <ExpandButton onClick={expandButtonHandler} height={40} state={isOpen} />
          </Tooltip>
        </div>
      </header>

      <hr className={classes.border} />

      <div className={classes.schemesContainer} style={{height: isOpen ? schemesContainerHeight : "0px"}}>
        {isLoading ? 
          <Skeleton type="SIMPLE_ELEMENT" className={classes.chainsContainerSkeleton}/> 
          : <div className={classes.chainsContainer}>
            {isContentVisible && chainsIds?.map((id) => (
              <Chain chainId={id} updateSchemeState={updateSchemeState} key={id} targetChannelExist={Boolean(targetChannel)}/>
            ))}
          </div>        
        }
      </div>
      

      {modalDelete.isOpen && 
        <ModalDelete 
          text="Удалить схему?"
          onDelete={deleteSchemeHandler} 
          onClose={modalDelete.close} 
        />}
      {modalSettings.isOpen && scheme &&
        <ModalScheme 
          scheme={scheme} 
          targetChannel={targetChannel} 
          updateScheme={updateScheme}
          onClose={modalSettings.close}
        />}
    </div>
  );
})
