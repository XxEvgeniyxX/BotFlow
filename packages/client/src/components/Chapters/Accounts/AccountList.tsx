import { GeneralTypes } from "@botflow/shared/src/GeneralTypes";
import { useEffect, useState} from "react";

import { Skeleton } from "@/components/ui/Skeleton";
import { useAccounts } from "@/contexts";
import { useAccountStatuses } from "@/hooks";
import { router } from "@/router/router";

import classes from "./_AccountList.module.scss"
import { AccountCard } from "./AccountCard"



const ListStyle = { listStyle: "none" };
interface Props {
  reauthAccount: (...args: any) => void,
}

export const AccountList = ({ reauthAccount }: Props) => {
  const { accounts } = useAccounts()
  const { accountStatuses } = useAccountStatuses();
  const [initStates, setInitStates] = useState<Record<number, GeneralTypes.accountStatus>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!accounts) return
    Promise.all(
      accounts.map(acc => 
        router.getAccountStatus(acc.apiId)
          .then(res => ({ [acc.apiId]: res.success ? res.data.status : "OFFLINE" }))
          .catch(() => ({ [acc.apiId]: "OFFLINE" }))
      )
    ).then(results => {
      setInitStates(Object.assign({}, ...results));
      setLoaded(true);
    });
  }, [accounts]);

  if (!accounts) return
  if (!loaded) return (
    accounts.map((a) => (
      <Skeleton type="SIMPLE_ELEMENT" className={classes.skeleton} key={a.apiId}/>
    ))
  )

  return (
    <li style={ListStyle}> 
      {accounts.map((account) => (
        <AccountCard key={account.apiId}
          account={account}
          serverSideStatus={accountStatuses[account.apiId] || initStates[account.apiId]}
          reauthAccount={reauthAccount}>
        </AccountCard>
      ))}
    </li>
  );
};
