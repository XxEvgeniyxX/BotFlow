import LoadingOutlined from "@ant-design/icons/LoadingOutlined";
import { GeneralTypes } from "@botflow/shared/src/GeneralTypes"
import { memo, useEffect, useRef } from "react";

import { ModalDelete } from "@/components";
import { Card_model1, DeleteButton, LogInOutButton, RefreshButton, Tooltip } from "@/components/ui/__index";
import { useAccounts } from "@/contexts";
import { useModal, useTelegramAccount } from "@/hooks";
import { ClientTypes as CT } from "@/Types/ClientTypes";

import classes from "./_AccountCard.module.scss";


const stat: Record<GeneralTypes.accountStatus, {className: string, tooltip: string | null}> = {
  "OFFLINE": {className: "offline", tooltip: "аккаунт оффлайн"},
  "ONLINE": {className: "online", tooltip: "онлайн"},
  "LOADING": {className: "loading", tooltip: null},
  "LOST CONNECT": {className: "lostConnection", tooltip: "обрыв соединения с сервером Telegram"},
  "TRY RECONNECT": {className: "tryRecconect", tooltip: "переподключение"},
  "AUTH SUCCESS": {className: "online", tooltip: null},
}
const criticalError = "Критическая ошибка сессии";
const logInOutButtonTooltipProps = {
  delay: 1000,
  colorTheme: "white" as const,
  className: classes.LogInOutTooltip,
  tip_top: -5, 
  tip_left: 8,
}

export type AccountCardProps = {
  account: CT.AccountData,
  serverSideStatus: keyof typeof stat
  reauthAccount: (...args: any[]) => void, 
}

export const AccountCard = memo( function AccountCard ({ account, serverSideStatus, reauthAccount }: AccountCardProps) {
    const { deleteAccount } = useAccounts()
    const modalDelete = useModal();
    const { logIn, logOut, isLoading, error } = useTelegramAccount()
    
    const prevStatus = useRef<GeneralTypes.accountStatus>(null)
    const clientSideStatus: keyof typeof stat = isLoading ? "LOADING" : serverSideStatus

    useEffect(() => {
      if (serverSideStatus !== prevStatus.current) {
        prevStatus.current = serverSideStatus
      }
    },[serverSideStatus])

    const logInHandler = () => {
      if (clientSideStatus === "OFFLINE") logIn(account.apiId)
    };
    const logOutHandler = () => {
      if (clientSideStatus === "OFFLINE" || clientSideStatus === "LOADING" || isLoading) return;
        else logOut(account.apiId)
    };
    const deleteAccountHandler = () => deleteAccount(account.id)

    const Element_AccountStatus = () => {
      if (clientSideStatus !== "LOADING")
        return (
          <span className={classes.statusWrapper}>
            <Tooltip text={stat[clientSideStatus].tooltip} className={classes.tooltip} leftBorder={40} left={1}>
              <div className={`${classes.status} ${classes[stat[clientSideStatus].className]} ${'status-' + stat[clientSideStatus].className}`} />
            </Tooltip>
          </span>
        );
      if (clientSideStatus === "LOADING")
        return (
          <span className={classes.statusWrapper}>
            <div className={classes.status} >
              <LoadingOutlined style={{ color: "#a5a5a5" }}/>
            </div>
          </span>
        );
    };

    // Флаги состояние кнопок входа/выхода
    const isLoginActive = clientSideStatus === "OFFLINE" || false;
    const isLogoutActive = clientSideStatus === "ONLINE" || clientSideStatus === "LOST CONNECT" || clientSideStatus === "TRY RECONNECT" || false;
    
    return (
      <Card_model1>
        <div className={classes.leftSide}>
          {Element_AccountStatus()}
          <div className={classes.username}>
            <p>{account.userInfo?.firstName || "нет имени"}</p>
          </div>
          <div className={classes.error}>
            <p>{error}</p>
          </div>
          
        </div>
        <div className={classes.rightSide}>
          {error === criticalError ? 
            <RefreshButton onClick={() => reauthAccount(account)} size={40}/>
            : <Tooltip text={"Вход в аккаунт"} {...logInOutButtonTooltipProps}>
                <LogInOutButton type="login" disabled={!isLoginActive} onClick={logInHandler} size={40}/>
              </Tooltip>
          }
          
          <Tooltip text={"Выход из аккаунта"} {...logInOutButtonTooltipProps}>
            <LogInOutButton 
              type="logout" 
              disabled={!isLogoutActive} 
              onClick={logOutHandler} 
              size={40}
            />            
          </Tooltip>


          <DeleteButton onClick={modalDelete.open} size={40}/>
        </div>



        {modalDelete.isOpen && (
          <ModalDelete
            text="Удалить аккаунт?"
            onDelete={deleteAccountHandler}
            onClose={modalDelete.close}
          />
        )}
      </Card_model1>
    );
  },
);
