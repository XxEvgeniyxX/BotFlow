import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { documentDownloader } from "./documentDownloader.js";
import { sendMessageAlbum } from "./sendMessageAlbum.js";
import { sendMessageSingle } from "./sendMessageSingle.js";
import { pollingChannel } from "./pollingChannel.js";
import { Document } from "@scripts/BotScripts/MessageProcess/Message.js";
import { Api } from "telegram";
import type { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes.js";
import { LogLevel } from "telegram/extensions/Logger.js";

export interface DocumentDownloaderParams {
  id: bigInt.BigInteger;
  accessHash: bigInt.BigInteger;
  fileReference: Api.bytes;
  isPhoto: boolean;
  thumbSize?: string | undefined;
}
export interface SendMessageAlbumParams {
  message: string;
  documents: Document[];
  channelId: number;
  invertMedia: boolean;
  entities?: Api.TypeMessageEntity[] | undefined;
  attributes?: Api.TypeDocumentAttribute[] | undefined;
}
export interface sendMessageSingleParams {
  message: string;
  documents: Document;
  channelId: number;
  invertMedia: boolean;
  entities?: Api.TypeMessageEntity[] | undefined;
  attributes?: Api.TypeDocumentAttribute[] | undefined;
}
export interface pollingChannelParams {
  state: EntitiesTypes.ChannelState
}

interface WorkerRespSuccess {
  success: true;
  data: any;
}
interface WorkerRespError {
  success: false;
  error: Error;
  data?: any;
}
export type WorkerResponce = WorkerRespSuccess | WorkerRespError;
export type WorkerParams =
  | DocumentDownloaderParams
  | SendMessageAlbumParams
  | sendMessageSingleParams
  | pollingChannelParams;
export type WorkerTypes = keyof WorkersMap;

type WorkerFunction<T> = (client: TelegramClient, params: T) => Promise<any>;
type WorkersMap = {
  documentDownloader: WorkerFunction<DocumentDownloaderParams>;
  sendMessageAlbum: WorkerFunction<SendMessageAlbumParams>;
  sendMessageSingle: WorkerFunction<sendMessageSingleParams>;
  pollingChannel: WorkerFunction<pollingChannelParams>;
};

const workersType: WorkersMap = {
  documentDownloader: async (client, params) =>
    await documentDownloader(client, params),
  sendMessageAlbum: async (client, params) =>
    await sendMessageAlbum(client, params),
  sendMessageSingle: async (client, params) =>
    await sendMessageSingle(client, params),
  pollingChannel: async (client, params) => 
    await pollingChannel(client, params)
};

function runWorkerType<K extends keyof typeof workersType>(
  type: K,
  parameters: { client: TelegramClient; params: Parameters<WorkersMap[K]>[1] },
): Promise<{ success: boolean; [key: string]: any }> {
  return workersType[type](parameters.client, parameters.params as any);
}
function isValidWorkerType(key: string): key is keyof typeof workersType {
  return key in workersType;
}

async function worker() {
  const [sessionString, apiId, apiHash, workerType, workerParams] = process.argv.slice(2);
  if (
    !sessionString ||
    !apiId ||
    !apiHash ||
    !workerType ||
    !workerParams ||
    !isValidWorkerType(workerType)
  )
    process.exit(0);

  const params = JSON.parse(workerParams);
  const client = new TelegramClient(
    new StringSession(sessionString),
    Number(apiId),
    apiHash,
    {
      connectionRetries: 1,
      autoReconnect: false,
    },
  );
  client.setLogLevel(LogLevel.NONE);

  try {
    await client.connect();
    const result = await runWorkerType(workerType, { client, params });
    if (!result.success) throw Error(result.error);

    process.send!({ success: true, data: result.data });
  } catch (error: any) {
    process.send!({ success: false, error: error?.message });
  } finally {
    await client.disconnect();
    process.exit(0);
  }
}

worker();
