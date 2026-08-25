import { Api, type TelegramClient } from "telegram";
import { Message } from "./MessageProcess/Message.js";
import { messageParse } from "telegram/client/index.js";
import { parseEntities } from "@/scripts/telegram/helpers/TelegramHelpers.js";
import { Logger } from "@scripts/utils/Logger.js"
import type { SendMessageParams } from "telegram/client/messages.js";
import type { sendMessageSingleParams, SendMessageAlbumParams } from "@scripts/telegram/workers/BaseWorker.js";
import type TelegramAccount from "@scripts/telegram/TelegramAccount.js";



const Logger_1 = new Logger()

type Props = {
  account: TelegramAccount
  client: TelegramClient
  myMessage: Message
  targetChannelId: number
  delay: number 
}

export async function publicatePost(props: Props) {
  const {account, client, myMessage, targetChannelId, delay = 0} = props
  const accountName = account.userInfo?.firstName as string
  const messageParams: {
    message: string;
    file?: string[];
    parseMode?: string | undefined;
    formattingEntities?: Api.TypeMessageEntity[];
  } = {
    message: myMessage.message,
    //schedule: Date.now() + delay,
  };

  if (myMessage.rewriteWithAI) {
    const [msg, ent] = await messageParse._parseMessageText(
      client,
      myMessage.messageHTML,
      "html",
    );
    messageParams.formattingEntities = parseEntities(ent);
    messageParams.message = msg;
  }
  if (!myMessage.rewriteWithAI) {
    messageParams.message = myMessage.message;
    if (myMessage.entities) {
      messageParams.formattingEntities = parseEntities(myMessage.entities);
    }
  }

  if (myMessage.media) {
    messageParams.file = myMessage.media.map(
      (media) => media.document.localPath,
    );
    if (myMessage.media.length === 1) {
      const params: sendMessageSingleParams = {
        channelId: targetChannelId,
        message: messageParams.message || "",
        documents: myMessage.media[0]?.document!,
        invertMedia: myMessage.invertMedia,
        entities: messageParams.formattingEntities,
        attributes: myMessage.media[0]?.document.attributes,
      };
      await account.doInChildProcess(params, "sendMessageSingle")
        .then(() => Logger_1.info(`Бот аккаунта ${accountName} успешно скопировал пост ✅ с 1 медиа`))
        .catch((err) => Logger_1.error(`Ошибка отправки singleMedia из аккаунта ${accountName}: ${err}`));
    } else {
      const params: SendMessageAlbumParams = {
        channelId: targetChannelId,
        message: messageParams.message || "",
        documents: myMessage.media.map((media) => media.document),
        invertMedia: myMessage.invertMedia,
        entities: messageParams.formattingEntities,
        attributes: [],
      };
      await account.doInChildProcess(params, "sendMessageAlbum")
        .then(() => Logger_1.info(`Бот аккаунта ${accountName} успешно скопировал пост ✅ с ${params.documents.length} медиа`))
        .catch((err) => Logger_1.error(`Ошибка отправки album из аккаунта ${accountName}: ${err}`));
    }

  } else {
    const readyParams = messageParams as SendMessageParams;
    await client
      .sendMessage(targetChannelId, readyParams)
      .then(() => Logger_1.info(`Бот аккаунта ${accountName} успешно скопировал пост ✅ без медиа`))
      .catch((err) => {
        Logger_1.error(`Ошибка отправки поста без медиа: ${err}`);
      });
  }

  
}
