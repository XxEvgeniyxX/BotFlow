import { StringSession } from "telegram/sessions/index.js";
import { Api, TelegramClient } from "telegram";
import { v4 as uuidv4 } from "uuid";
import { fork } from "child_process";
import { sendWebSocket, addWebSocketListener } from "@/scripts/utils/websocket.js";
import BotsManager from "@scripts/BotScripts/BotsManager.js";
import { Logger } from "@scripts/utils/Logger.js"
import { getWorkerPath } from "@scripts/helpers/getWorkerPath.js";
import type { WorkerParams, WorkerResponce, WorkerTypes } from "./workers/BaseWorker.js";
import { ServerTypes as ST } from "@botflow/shared/src/ServerTypes.js";
import type { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes.js";
import type { GeneralTypes } from "@botflow/shared/src/GeneralTypes.js"
import { LogLevel } from "telegram/extensions/Logger.js";

const Logger_1 = new Logger()

const sendQrCode = (qr: string) =>
  sendWebSocket({ type: "QR_CODE_LOGIN", body: { qr } });

const workerPath = getWorkerPath();
const RECCONECTION_TIME = 10000;

export default class TelegramAccount {
  public session: string | null;
  public apiId: number;
  public apiHash: string;
  public connectionId: string | null;
  public botId: number | null;
  public userInfo: Api.User | null;
  public isConnected: boolean;
  #status: GeneralTypes.accountStatus;
  public isCheckConLoopStarted: boolean;
  public stopChekConnectLoop: () => void;
  public stopRecconect: () => void;
  public isBotStarted: boolean;
  public isAuthorizate: boolean;
  public disconnected: boolean;
  public client: TelegramClient | null;
  public loopUpdateTime: number;
  public sendAccountStatus: (statusCode: GeneralTypes.accountStatus) => void;

  constructor(accountData: EntitiesTypes.minAccountData) {
    this.session = accountData.session || null;
    this.apiId = accountData.apiId;
    this.apiHash = accountData.apiHash;
    this.connectionId = null;
    this.botId = accountData.botId || null;
    this.userInfo = accountData.userInfo || null;
    this.isConnected = false;
    this.#status = "OFFLINE";
    this.isAuthorizate = false;
    this.isCheckConLoopStarted = false;
    this.stopChekConnectLoop = () => {};
    this.stopRecconect = () => {};
    this.isBotStarted = false;
    this.disconnected = false;
    this.client = null;
    this.loopUpdateTime = 10000;
    this.sendAccountStatus = (statusCode) =>
      sendWebSocket({
        type: "ACCOUNT_STATUS",
        body: { apiId: this.apiId, status: statusCode },
      });
  }

  get status() {
    return this.#status;
  }

  _createTGClient(update = false) {
    const session = this.session
      ? update
        ? new StringSession("")
        : new StringSession(this.session)
      : new StringSession("");
    const client = new TelegramClient(session, this.apiId, this.apiHash, {
      connectionRetries: 1,
      reconnectRetries: -1,
      downloadRetries: 0,
      autoReconnect: false,
    });
    client.setLogLevel(LogLevel.NONE);
    return { client, session };
  }
  async _connectClient(client: TelegramClient) {
    return new Promise((res, rej) => {
      const timeOut = setTimeout(() => {
        rej(new Error("telegram server not connected"));
      }, 10000);

      client
        .connect()
        .then(() => {
          clearTimeout(timeOut);
          res(true);
        })
        .catch((err) => {
          clearTimeout(timeOut);
          Logger_1.error(`Ошибка в _connectClient: ${err}`);
          rej(new Error(err));
        });
    });
  }
  async _reconnectClient() {
    if (this.disconnected || !this.client) return;
    this.sendAccountStatus("TRY RECONNECT");
    this.#status = "TRY RECONNECT";
    Logger_1.warn(`Переподключение аккаунта ${this.userInfo?.firstName}...`);

    await this.client.destroy();

    this.client = this._createTGClient().client;
    try {
      const tryConnect = new Promise(async (res) => {
        try {
          if (this.client) await this._connectClient(this.client);
          else throw Error;
          res(0);
        } catch (error) {
          res(1);
        }
      });
      const abort = new Promise((res) => (this.stopRecconect = () => res(2)));
      const isConnect = await Promise.race([tryConnect, abort]); // 0 - успешно, 1 - таймаут, 2 - прервано
      switch (isConnect) {
        case 0:
          Logger_1.info(`Аккаунт ${this.userInfo?.firstName} успешно переподключен`);
          this.sendAccountStatus("ONLINE");
          this.onConnect();
          return;
        case 1:
          Logger_1.warn(`Не удалось переподключить аккаунт ${this.userInfo?.firstName}, следующая попытка через ${RECCONECTION_TIME / 1000} секунд`);
          this.sendAccountStatus("LOST CONNECT");
          this.#status = "LOST CONNECT";
          const recconect = setTimeout(() => this._reconnectClient(), RECCONECTION_TIME);
          this.stopRecconect = () => {
            Logger_1.info(`Переподключение аккаунта ${this.userInfo?.firstName} прервано`);
            clearTimeout(recconect);
          };
          return;
        case 2:
          Logger_1.info(`Переподключение аккаунта ${this.userInfo?.firstName} прервано`);
          return;
        default:
          break;
      }
    } catch (error) {
      Logger_1.error(`Переподключение аккаунта ${this.userInfo?.firstName} прервано с критической ошибкой: ${error}`);
      this.sendAccountStatus("LOST CONNECT");
      this.#status = "LOST CONNECT";
    }
  }
  async _checkConnectionLoop(selfCall = false) {
    if (this.disconnected || !this.client) return;
    if (!selfCall && this.isCheckConLoopStarted) return;
    if (!selfCall && !this.isCheckConLoopStarted) this.isCheckConLoopStarted = true;

    this.sendAccountStatus("LOADING");
    this.#status = "LOADING";
    try {
      const ping = this.client
        .getMe()
        .then(() => 0)
        .catch(() => this.client?.checkAuthorization().then(() => 0));
      const timeOut = new Promise((res) => setTimeout(() => res(1), 5000));
      const abort = new Promise(
        (res) => (this.stopChekConnectLoop = () => res(2)),
      );
      const isConnect = await Promise.race([ping, timeOut, abort]); // 0 - успешно, 1 - таймаут, 2 - прервано
      switch (isConnect) {
        case 0:
          new Promise<void>((res, rej) => {
            const timer = setTimeout(() => res(), this.loopUpdateTime);
            this.stopChekConnectLoop = () => {
              clearTimeout(timer);
              rej();
            }}
          )
            .then(() => this._checkConnectionLoop(true))
            .catch(() => {
              this.isConnected = false;
            });
          if (selfCall) this.sendAccountStatus("ONLINE");
          this.#status = "ONLINE";
          this.isConnected = true
          return;
        case 1:
          Logger_1.warn(`Потеряно соединение с аккаунтом ${this.userInfo?.firstName}`);
          this.isConnected = false;
          this.isCheckConLoopStarted = false;
          this._reconnectClient();
          BotsManager.stopBot(this.connectionId)
          return;
        case 2:
          Logger_1.debug(`_checkConnectionLoop аккаунта  ${this.userInfo?.firstName} остановлен`);
          this.isConnected = false;
          this.isCheckConLoopStarted = false;
          BotsManager.stopBot(this.connectionId)
          return;
        default:
          break;
      }
    } catch (error) {
      Logger_1.error(`Ошибка в _checkConnectionLoop аккаунта ${this.userInfo?.firstName}: ${error}`);
      Logger_1.warn(`Потеряно соединение с аккаунтом ${this.userInfo?.firstName}`);
      this.isConnected = false;
      this._reconnectClient();
    }
  }

  /**
   * Эта функция пока не используется
   * @param client 
   * @returns 
   */
  async _pingClient(client: TelegramClient) {
    if (this.disconnected) return;
    const ping = client.getMe().then(() => true);
    const timeOut = new Promise((res) => setTimeout(() => res(false), 5000));
    return await Promise.race([ping, timeOut]);
  }

  async authorizationWithQR() {
    if (this.isConnected) {
      return new ST.ErrorResponce({
        error: "Уже есть активный аккаунт",
        status: 409,
      });
    }

    let abortAuth = false; // Отслеживание отмены авторизации
    const listener = addWebSocketListener("ABORT_QR_AUTH", () => {
      abortAuth = true;
      this.LogOut();
    });

    try {
      const { client, session } = this._createTGClient();
      this.client = client;
      await this._connectClient(this.client);
      this._checkConnectionLoop();

      await this.client.signInUserWithQrCode(
        { apiId: this.client.apiId, apiHash: this.client.apiHash },
        {
          onError: (err) => {
            throw err;
          },
          qrCode: async (qrCode) => {
            if (abortAuth) {
              this.LogOut();
              throw Error("abort authorization");
            }
            const token = qrCode.token.toString("base64");
            const qrUrl = `tg://login?token=${token}`;
            sendQrCode(qrUrl);
          },
        },
      );

      this.session = session.save();
      this.isBotStarted = true;
      const connectionData = await this.onConnect();
      if (!connectionData) throw Error("Ошибка получения данных");
      const accountData: Omit<EntitiesTypes.AccountData, "botId" | "id"> = {
        apiId: this.apiId,
        apiHash: this.apiHash,
        session: session.save(),
        userInfo: connectionData.userInfo,
      };
      this.sendAccountStatus("AUTH SUCCESS");
      return new ST.SuccessResponce({ data: accountData, status: 200 });
    } catch (error) {
      if (error instanceof Error) {
        Logger_1.error(`Ошибка авторизации аккаунта ${this.userInfo?.firstName} ${error.message}`);
        return new ST.ErrorResponce({
          error: error.message,
          status: 500,
        });
      } else {
        Logger_1.error(`Неизвестная ошибка авторизации аккаунта ${this.userInfo?.firstName} ${error}`);
        return new ST.ErrorResponce({
          error: "Неизвестная ошибка авторизации",
          status: 500,
        });
      }
    } finally {
      listener.delete();
    }
  }
  async LogIn() {
    if (this.isConnected) {
      return new ST.ErrorResponce({ error: "Аккаунт уже в сети", status: 409 });
    }
    if (!this.session) {
      return new ST.ErrorResponce({ error: "session invalid", status: 409 });
    }
    this.client = this._createTGClient().client;
    try {
      //if (Math.random() <= 0.2) throw Error("AUTH_KEY_DUPLICATED");
      await this._connectClient(this.client);

      const isAuth = await this.client.checkAuthorization();
      if (isAuth) {
        this.isBotStarted = true;
        await this.onConnect();

        return new ST.SuccessResponce({ data: null, status: 200 });
      }
      return new ST.ErrorResponce({
        error: "Не удается подключиться к аккаунту",
        status: 500,
      });
    } catch (error) {
      if (!(error instanceof Error)) {
        Logger_1.error(`Неизвестная ошибка авторизации аккаунта ${this.userInfo?.firstName} ${error}`);
        return new ST.ErrorResponce({
          error: "Неизвестная ошибка",
          status: 500,
        });
      }
      if (error.message.includes("AUTH_KEY_DUPLICATED")) {
        Logger_1.error(`Критическая ошибка сессии аккаунта ${this.userInfo?.firstName}, необходима повторная авторизация аккаунта.`);
        return new ST.ErrorResponce({
          error: "Критическая ошибка сессии",
          status: 406,
        });
      }
      Logger_1.error(`Ошибка авторизации аккаунта ${this.userInfo?.firstName} ${error.message}`);
      this.sendAccountStatus("OFFLINE");
      return new ST.ErrorResponce({
        error: error.message,
        status: 500,
      });
    }
  }
  async LogOut() {
    if (this.disconnected)
      return new ST.SuccessResponce({ data: null, status: 204 });
    try {
      this.stopRecconect();
      this.stopChekConnectLoop();
      await this.client?.destroy();
      BotsManager.stopBot(this.connectionId)
      this.client = null;
      this.connectionId = null;
      this.isConnected = false;
      this.isAuthorizate = false;
      this.#status = "OFFLINE";
      this.isCheckConLoopStarted = false;
      this.isBotStarted = false;
      this.disconnected = true;
      this.sendAccountStatus("OFFLINE");
      Logger_1.info(`Аккаунт ${this.userInfo?.firstName} отключен`);
      return new ST.SuccessResponce({ data: null, status: 204 });
    } catch (error) {
      if (!(error instanceof Error))
        return new ST.ErrorResponce({
          error: "Неизвестная ошибка",
          status: 500,
        });
      return new ST.ErrorResponce({ error: error.message, status: 500 });
    }
  }
  async onConnect() {
    if (!this.client) return;
    this.isConnected = true;
    this.isAuthorizate = true;
    this.disconnected = false;
    this.#status = "ONLINE";
    this.userInfo = await this.client.getMe();
    this.connectionId = uuidv4();
    this.stopChekConnectLoop();
    this.isCheckConLoopStarted = false;
    this._checkConnectionLoop();
    if (this.isBotStarted) {
      await BotsManager.launchBot(this);
    }
    this.sendAccountStatus("ONLINE");
    Logger_1.info(`Успешный вход в аккаунт ${this.userInfo.firstName} ✅`);
    return { userInfo: this.userInfo, connectionId: this.connectionId };
  }

  async doInChildProcess(params: WorkerParams, workerType: WorkerTypes) {
    return new Promise((resolve: (data: any) => any, reject) => {
      const worker = fork(workerPath, [
        this.session || "",
        this.apiId.toString(),
        this.apiHash,
        workerType,
        JSON.stringify(params),
      ]);

      const handleMessage = (message: WorkerResponce) => {
        cleanup();
        if (message.success) {
          resolve(message.data);
        } else {
          reject(`Ошибка worker: ${message.error}`);
        }
      };

      const handleError = (error: Error) => {
        cleanup();
        reject(`Ошибка worker: ${error.message}`);
      };

      const handleExit = (code: number | null) => {
        if (code !== 0 && code !== null) {
          cleanup();
          reject(new Error(`Worker exited with code ${code}`));
        }
      };

      const cleanup = () => {
        worker.off("message", handleMessage);
        worker.off("error", handleError);
        worker.off("exit", handleExit);
      };

      worker.on("message", handleMessage);
      worker.on("error", handleError);
      worker.on("exit", handleExit);
    });
  }
}
