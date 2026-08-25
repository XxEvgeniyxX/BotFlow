import { WebSocketServer } from "ws";
import WebSocket from "ws";
import { v4 as uuidv4 } from "uuid";
import { Logger } from "@scripts/utils/Logger.js"
import type { GeneralTypes } from "@botflow/shared/src/GeneralTypes.js";
import type { Server } from "http";

const Logger_1 = new Logger()

let client: WebSocket | null = null;
const listeners = new Map<
  string,
  { type: string; callback: (data?: GeneralTypes.SocketEntities["body"]) => unknown }
>();

export const initWebSocket = (server: Server) => {
  const wss = new WebSocketServer({ server });
  wss.on("connection", (ws) => {
    Logger_1.info("WebSocket connected");
    ws.on("close", () => {
      Logger_1.info("WebSocket disconnecting");
      client = null;
      listeners.clear();
    });
    ws.on("message", (msg) => {
      const message: GeneralTypes.SocketEntities = JSON.parse(msg.toString());
      listeners.forEach((listener) => {
        if (listener.type !== message.type) return;
        if (typeof listener.callback === 'function') {   // Защита от минификатора
          listener.callback(message.body);
        } else {
          Logger_1.warn(`Callback for type ${listener.type} is not a function`);
        }
      });
    });

    client = ws;
  });
};

export const sendWebSocket = (data: GeneralTypes.SocketEntities) => {
  client?.send(JSON.stringify(data));
};
export const addWebSocketListener = (
  type: string,
  callback: (data?: GeneralTypes.SocketEntities["body"]) => unknown,
) => {
  if (typeof callback !== 'function') {
    throw new Error('Callback must be a function');
  }
  const id = uuidv4();
  listeners.set(id, { type, callback });

  const deleteCallback = () => listeners.delete(id);
  return {
    delete: deleteCallback,
  };
};
