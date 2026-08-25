import { parsedChannelService } from "@service/Services.js";
import { Api } from "telegram";
import { ServerTypes as ST } from "@botflow/shared/src/ServerTypes.js";
import { getClientByBotId } from "./TelegramHelpers.js";
import { Logger } from "@scripts/utils/Logger.js";

const Logger_1 = new Logger()
const requestQueue: task[] = []
const delay = 3000;
let isWorking = false

type result = {
    channelId: number;
    lastUpdate: number;
    about: string;
    title: string;
    photo?: string;
}
type task = {
    channelId: number,
    botId: number,
    callback: (result: ST.ServerResponce) => void
}

export async function getUpdatedChannelProperties( channelId: number, botId: number) {
    const result = new Promise<ST.ServerResponce>((res) => {
        const callback = (result: ST.ServerResponce) => res(result)
        const task: task = {
            channelId,
            botId,
            callback
        }
        addTask(task)
    })

    return result
}

function addTask(task: task) {
    requestQueue.push(task)

    if (!isWorking) {
        taskLoop()
        isWorking = true
    }
}
function taskLoop() {
    const tasks: task[] = []
    const promises: Promise<void>[] = []
    
    for (let i = 0; i < 3; i++) {
        if (!requestQueue[0]) break

        tasks.push(requestQueue.shift()!)
    }
    if (!tasks.length) {
        isWorking = false
        return
    }

    tasks.forEach(task => {
        const promise = async () => {
            const data = await getData(task.channelId, task.botId)
            task.callback(data)
            return
        }
        promises.push(promise())
    })
    Promise.allSettled(promises).then(() => setTimeout(() => taskLoop(), delay))
}

async function getData( channelId: number, botId: number) {
  const account = getClientByBotId(botId);
  const responceStorePC = parsedChannelService.getById(channelId);
  const isExist = responceStorePC.className === "SuccessResponce" ? true : false;

  if (!account?.client){
    return new ST.ErrorResponce({
      error: "Бот не в сети",
      status: 500,
    });
  }
  try {
    const entity = await account.client.getEntity(channelId);
    const fullInfo = await account.client.invoke(new Api.channels.GetFullChannel({ channel: entity }));
    let photo: string | undefined

    // Загрузка аватарки канала
    if (
      fullInfo.fullChat.chatPhoto &&
      fullInfo.fullChat.chatPhoto.className !== "PhotoEmpty"
    ) {
      const chatPhoto = fullInfo.fullChat.chatPhoto;
      const size =
        chatPhoto.sizes.find((s) => s.type === "a") || chatPhoto.sizes[0];

      const downloadParams = {
        id: chatPhoto.id,
        accessHash: chatPhoto.accessHash,
        fileReference: chatPhoto.fileReference,
        isPhoto: true,
        thumbSize: size?.type,
      };
      let buffer = null;
      try {
        if (chatPhoto) {
          const result = await account.doInChildProcess(
            downloadParams,
            "documentDownloader",
          );
          const parsed: {main: string, thumbnail: string} = JSON.parse(result)
          buffer = Buffer.from(parsed.main, "base64");
          photo = `data:image/jpeg;base64,${buffer.toString("base64")}`;
        }
      } catch (error) {
        Logger_1.error(`Не удалось загрузить фото: ${error}`);
      }
    }

    const infoToSave: result = {
      channelId,
      lastUpdate: Date.now(),
      about: fullInfo.fullChat.about,
      title: fullInfo.chats.find(chat => chat.className !== "ChatEmpty")?.title || "Нет названия",
      ...(photo && { photo }),
    };

    if (isExist) parsedChannelService.update(channelId, infoToSave);
    else parsedChannelService.create({ id: channelId, ...infoToSave });

    return new ST.SuccessResponce({ data: infoToSave, status: 200 });
  } catch (error) {
    if (error instanceof Error && error?.message === "TIMEOUT")
      return new ST.ErrorResponce({
        error: "TimeOut",
        status: 500,
      });
    return new ST.ErrorResponce({
      error: "Ошибка сервера, либо канал закрытый",
      status: 500,
    });
  }
}