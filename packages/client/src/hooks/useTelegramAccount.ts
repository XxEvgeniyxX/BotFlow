import { useState } from "react";

import { router } from "@/router/router";

type authProps = {
  apiId: number,
  apiHash: string,
}

export const useTelegramAccount = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logIn = async (apiId: number) => {
    setIsLoading(true);
    const responce = await router.logInAccount(apiId);
    setIsLoading(false);

    if (responce.success) {
      if (error) setError(null);
    } else {
      setError(responce.error);
    }
  };
  const logOut = async (apiId: number) => {
    setIsLoading(true);
    const responce = await router.logOutAccount(apiId);
    setIsLoading(false);
    
    if (responce.success) setError(null);
    else setError(responce.error);
  };
  const authorization = async (props: authProps, reAuthorization: boolean = false) => {
    setIsLoading(true)
    const responce = await router.authAccount({
      apiId: props.apiId,
      apiHash: props.apiHash,
    }, reAuthorization);
    setIsLoading(false)

    if (responce.success) return responce.data
      else {
        setError(responce.error)
        throw Error(responce.error)
      }
  }


  return {
    isLoading,
    error,
    logIn,
    logOut,
    authorization,
  };
};
