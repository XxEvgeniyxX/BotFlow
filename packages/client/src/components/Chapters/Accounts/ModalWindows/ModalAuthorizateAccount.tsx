import LoadingOutlined from "@ant-design/icons/LoadingOutlined";
import { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes";
import { ServerTypes as ST } from "@botflow/shared/src/ServerTypes";
import { useState } from "react";
import QRCode from "react-qr-code";

import { Button, DefaultInput } from "@/components";
import { ModalWrapper } from "@/components/generalModalWindow/__index";
import { Validator } from "@/helpers/_index";
import { useTelegramAccount } from "@/hooks";

import classes from "./_ModalAuthAccount.module.scss";


type Props = {
  onClose: () => void
  qrLink: string | null,
  onSuccessAuth: (...args: any[]) => void,
  abortAuth: () => void,
  brokenAccount: EntitiesTypes.AccountData | null,
}

export const ModalAuthorizateAccount = ({
  onClose,
  qrLink = null,
  onSuccessAuth,
  abortAuth,
  brokenAccount = null,
}: Props) => {
  const reAuthorization = Boolean(brokenAccount)
  const { isLoading, error, authorization} = useTelegramAccount()
  const [apiId, SetApiId] = useState(brokenAccount?.apiId ? String(brokenAccount?.apiId) : undefined);
  const [apiHash, SetApiHash] = useState(brokenAccount?.apiHash || undefined);
  const isValidId = reAuthorization || Validator.apiId(apiId)
  const isValidHash = reAuthorization || Validator.apiHash(apiHash)


  const changeApiHandler = (apiId: string) => SetApiId(apiId);
  const changeHashHandler = (apiHash: string) => SetApiHash(apiHash)
  const isAuthButtEnabled = () => {
    if (isLoading) return false;
    if (isValidId && isValidHash) return true;
    return false;
  };
  const closeHandler = () => {
    abortAuth();
    onClose();
  };
  const startAuthHandler = async () => {
    if(!apiHash || !apiId) return
    authorization(brokenAccount || { apiId: Number(apiId), apiHash }, reAuthorization)
      .then((data) => {
        onSuccessAuth(data)
        onClose()
      })
      .catch(() => {})
  };
  return (
    <ModalWrapper>
      <div className={classes.wrapper}>
        <div className={classes.header}>
          <h4>
            {brokenAccount
              ? `Реавторизация аккаунта ${brokenAccount.userInfo.firstName}`
              : "Авторизация нового аккаунта"}
          </h4>
          {reAuthorization ? (
            <p>
              1) Введи apiId и apiHash из TelegramAPI <br /> 2) Отсканируй QR
              код в приложении
            </p>
          ) : null}
        </div>
        <DefaultInput
          onChange={changeApiHandler}
          placeholder={"apiId"}
          isValid={isValidId}
          style={{ marginBottom: 6 }}
          disabled={reAuthorization}
          value={apiId}
        ></DefaultInput>
        <DefaultInput
          onChange={changeHashHandler}
          placeholder={"apiHash"}
          isValid={isValidHash}
          style={{ marginBottom: 6 }}
          disabled={reAuthorization}
          value={apiHash}
        ></DefaultInput>
        {isLoading || <p>{error}</p>}
        {isLoading && !qrLink && (
          <div className={classes.loading}>
            <LoadingOutlined style={{ color: "#a5a5a5", fontSize: 50 }} />
          </div>
        )}
        {qrLink && (
          <QRCode
            value={qrLink}
            size={300}
            bgColor="#ffffff"
            fgColor="#000000"
            level="H"
          />
        )}
        <Button
          onClick={startAuthHandler}
          disabled={!isAuthButtEnabled()}
          className={classes.Button}
        >
          Авторизация
        </Button>
        <Button onClick={closeHandler} className={classes.Button}>
          Закрыть
        </Button>
      </div>
    </ModalWrapper>
  );
};
