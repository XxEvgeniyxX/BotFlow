import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import { Dispatch, memo, SetStateAction, useEffect } from "react";

import { ModalDelete, Arrow1 } from "@/components";
import { Skeleton } from "@/components/ui/__index";
import { DeleteButton } from "@/components/ui/Buttons/DeleteButton";
import { useChain, useModal } from "@/hooks";
import { usePrompts, useSourceChannels } from "@/hooks";

import classes from "./_Chain.module.scss";
import { ModalSourceChannel, ModalPromptFilter, ModalPromptRewrite } from "./ModalWindows/__index";

type Props = {
  chainId: number
  updateSchemeState: Dispatch<SetStateAction<ET.Scheme | undefined>>
  targetChannelExist: boolean
}

export const Chain = memo(function Chain ({ chainId, updateSchemeState, targetChannelExist }: Props) {
  const { chain, isLoading, getChain, updateChain: updateChainOnServer, deleteChain: deleteChainOnServer } = useChain()
  const { sourceChannels } = useSourceChannels();
  const { prompts } = usePrompts();

  const sourceChannelId = chain ? chain.sourceChannelId : null;
  const promptFilterId = chain ? chain.promptFilterId : null;
  const promptRewriteId = chain ? chain.promptRewriteId : null;

  const sourceChannelName = sourceChannels.find((channel) => channel.id === sourceChannelId)?.title;
  const promptFilterName = prompts.find((prompt) => prompt.id === promptFilterId)?.name;
  const promptRewriteName = prompts.find((prompt) => prompt.id === promptRewriteId)?.name;

  const saveChain = async (data: Partial<ET.Chain>) => {
    if(isLoading) return false

    updateChainOnServer(data, chainId).catch(() => {})
  };
  const delChain = () => {
    if (isLoading) return
    
    deleteChainOnServer(chainId)
      .then(() => updateSchemeState(prev => prev && {...prev, chainsId: prev.chainsId.filter(id => id !== chainId)}))
      .catch(() => {})
  }

  const modalDelete = useModal();
  const modalSourceChannel = useModal()
  const modalPromptFilter = useModal()
  const modalPromptRewrite = useModal()

  // Флаг завершенности цепочки
  const isChainComplete = isLoading ? true : (sourceChannelId && promptFilterId && promptRewriteId && targetChannelExist);

  const deleteButtonHandler = () => isLoading || modalDelete.open()

  useEffect(() => {
    getChain(chainId).catch(() => {});
  }, []);

  return (
    <div className={`${classes.chain} ${!isChainComplete ? classes.chainIncomplete : ''}`}>
      <div className={classes.steps}>
        {/* Канал источник */}
        {isLoading 
          ? <Skeleton type="SIMPLE_ELEMENT" className={classes.stepSkeleton}/>
          : <div 
            className={`${classes.step} ${sourceChannelId ? classes.active : classes.inactive}`}
            onClick={modalSourceChannel.open}
          >
            <div className={classes.stepNumber}>1</div>
            <div className={classes.stepContent}>
              <h4 className={classes.stepTitle}>Канал источник</h4>
              <p className={classes.stepValue}>
                {sourceChannelName || "Не выбран"}
              </p>
            </div>
          </div>  
        }


        <Arrow1 className={classes.arrow} />

        {/* Промпт фильтрации */}
        {isLoading 
          ? <Skeleton type="SIMPLE_ELEMENT" className={classes.stepSkeleton}/> 
          : <div 
            className={`${classes.step} ${promptFilterId ? classes.active : classes.inactive}`}
            onClick={modalPromptFilter.open}
          >
            <div className={classes.stepNumber}>2</div>
            <div className={classes.stepContent}>
              <h4 className={classes.stepTitle}>Фильтрация</h4>
              <p className={classes.stepValue}>
                {promptFilterName || "Не выбран"}
              </p>
            </div>
          </div> 
        }


        <Arrow1 className={classes.arrow} />

        {/* Промпт редактирования */}
        {isLoading 
          ? <Skeleton type="SIMPLE_ELEMENT" className={classes.stepSkeleton}/>      
          : <div 
            className={`${classes.step} ${promptRewriteId ? classes.active : classes.inactive}`}
            onClick={modalPromptRewrite.open}
          >
            <div className={classes.stepNumber}>3</div>
            <div className={classes.stepContent}>
              <h4 className={classes.stepTitle}>Редактирование</h4>
              <p className={classes.stepValue}>
                {promptRewriteName || "Не выбран"}
              </p>
            </div>
          </div>    
        }


        <Arrow1 className={classes.arrow} />

        {/* Публикация */}
        <div className={`${classes.step} ${classes.stepFinal} ${(isChainComplete && !isLoading) ? classes.active : classes.inactive}`}>
          <div className={classes.stepNumber}>4</div>
          <div className={classes.stepContent}>
            <h4 className={classes.stepTitle}>Публикация</h4>
          </div>
        </div>
      </div>

      {/* Кнопка удаления */}
      <div className={classes.deleteWrapper}>
        <DeleteButton onClick={deleteButtonHandler} size={40}/>
      </div>

      {/* Модальные окна */}
      {modalDelete.isOpen && (
        <ModalDelete
          text="Удалить цепочку?"
          onDelete={delChain}
          onClose={modalDelete.close}
        />
      )}
      {modalSourceChannel.isOpen && (
        <ModalSourceChannel
          sourceChannelId={sourceChannelId}
          sourceChannels={sourceChannels}
          onSave={saveChain}
          onClose={modalSourceChannel.close}
        />
      )}
      {modalPromptFilter.isOpen && (
        <ModalPromptFilter
          promptFilterId={promptFilterId}
          prompts={prompts}
          onSave={saveChain}
          onClose={modalPromptFilter.close}
        />
      )}
      {modalPromptRewrite.isOpen && (
        <ModalPromptRewrite
          promptRewriteId={promptRewriteId}
          prompts={prompts}
          onSave={saveChain}
          onClose={modalPromptRewrite.close}
        />
      )}
    </div>
  )
});
