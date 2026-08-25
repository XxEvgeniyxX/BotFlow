import { EntitiesTypes as ET } from "@botflow/shared/src/EntitiesTypes";
import { useCallback, useEffect, useState } from "react";

import { ContentWrapper, Button } from "@/components/index";
import { NoDataBar } from "@/components/ui/NoDataBar";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAccounts } from "@/contexts";
import { useCheckServerStatus, useModal } from "@/hooks";
import { WebSocketGeneral as socket } from "@/services/WebSocketService";

import classes from "./_SectionAccounts.module.scss";
import { AccountList } from "./AccountList";
import { ModalAuthorizateAccount as ModalAuthAccount } from "./ModalWindows/ModalAuthorizateAccount";





const QRCODE = "QR_CODE_LOGIN";
const ABORT_AUTH = "ABORT_QR_AUTH"

export const SectionAccounts = () => {
  const { serverStatus, pingServer } = useCheckServerStatus()
  const { accounts, isLoading, error, getAccounts } = useAccounts()

  const [qrLink, SetQrLink] = useState<string | null>(null);
  const [brokenAccount, SetBrokenAccount] = useState<ET.AccountData | null>(null);
  const modalAuthAccount = useModal();
  console.log(modalAuthAccount.isOpen)

  useEffect(() => {
    const listener = socket.addListener(QRCODE, (data) => SetQrLink(data.qr))
    pingServer()
    getAccounts()
    return () => {
      listener.delete()
    }
  }, []);

  const abortAuthHandler = () => socket.send({ type: ABORT_AUTH, body: null })
  const successAuthHandler = () => getAccounts()
  const reauthAccount = useCallback(
    (account: ET.AccountData) => { 
      SetBrokenAccount(account); 
      modalAuthAccount.open();
    }, []
  )
  
  const closeAuthModal = () => {
    modalAuthAccount.close();
    SetBrokenAccount(null);
    SetQrLink(null)
  };
  const openAuthModal = () => {
    SetQrLink(null);
    SetBrokenAccount(null);
    modalAuthAccount.open();
    console.log("click")
  }

  if (serverStatus === false && !isLoading) return (
    <div className={classes.wrapper}>
      <ContentWrapper title={"Telegram Аккаунты"}>
        <NoDataBar titleType="SERVER_OFFLINE" className={classes.noDataBar}/>
      </ContentWrapper>
    </div>
  )
  if (error) return (
    <div className={classes.wrapper}>
      <ContentWrapper title={"Telegram Аккаунты"}>
        <NoDataBar title="Ошибка" subtitle={error} className={classes.noDataBar}/>
      </ContentWrapper>
    </div>
  )
  if (isLoading) return (
    <div className={classes.wrapper}>
      <ContentWrapper title={"Telegram Аккаунты"}>
        <Skeleton type="ACCOUNTS" />
      </ContentWrapper>
    </div>
  )
  return (
    <div className={classes.wrapper}>
      <ContentWrapper title={"Telegram Аккаунты"}>
        <Button
          type="blue-main"
          className={classes.addAccountButton}
          onClick={openAuthModal}
        >
          + аккаунт
        </Button>
        {
          (!isLoading && !error && !accounts?.length) 
          ? <NoDataBar titleType="NO_ACCOUNTS" /> 
          : <AccountList
              reauthAccount={reauthAccount}
            />     
        }
      </ContentWrapper>

      {modalAuthAccount.isOpen && (
        <ModalAuthAccount
          onClose={closeAuthModal}
          qrLink={qrLink}
          onSuccessAuth={successAuthHandler}
          abortAuth={abortAuthHandler}
          brokenAccount={brokenAccount}
        />
      )}
    </div>
  );
};
