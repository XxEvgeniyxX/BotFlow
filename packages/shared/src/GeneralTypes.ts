export namespace GeneralTypes {
  export type accountStatus =
    | "OFFLINE"
    | "ONLINE"
    | "LOADING"
    | "LOST CONNECT"
    | "TRY RECONNECT"
    | "AUTH SUCCESS";
    
  export type SocketEntities =
    | {
        type: "ACCOUNT_STATUS";
        body: { apiId: number; status: accountStatus };
      }
    | {
        type: "QR_CODE_LOGIN";
        body: { qr: string };
      }
    | {
        type: "ABORT_QR_AUTH";
        body: null
    };
  export type SocketTypes = SocketEntities["type"]
  export type SocketBodies = SocketEntities["body"]
}
