import { useEffect } from "react";

import "./_Reset.scss";
import { NavPanel, WorkSpace } from "@/components";
import { WebSocketGeneral as socket } from "@/services/WebSocketService"

import classes from "./_App.module.scss";
import { useStore } from "./store/Storage";

const ACCOUNT_STATUS = "ACCOUNT_STATUS";

const App = () => {
  const setAccountStatus = useStore(store => store.setAccountStatus)
  
  useEffect(() => {
      const listeners = [
          socket.addListener(ACCOUNT_STATUS, (data) => setAccountStatus(data.apiId, data.status))
      ]

      return () => listeners.forEach(listener => listener.delete())
  }, [])

  return (
    <div className={classes.app}>
      <NavPanel/>
      <WorkSpace/>
    </div>
  );
};

export default App;
