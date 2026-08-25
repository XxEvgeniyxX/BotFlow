import { Api, Api as ApiTypes } from "telegram";
import { Document, Media, Message } from "./Message.js";
import type { DocumentParams, MediaParams, MessageParams } from "./Message.js";
import { Logger } from "@scripts/utils/Logger.js"

const Logger_1 = new Logger()

type entities = "MessageEntityUnknown" | "MessageEntityMention" | "MessageEntityHashtag"  | "MessageEntityBotCommand"  | "MessageEntityUrl"  | "MessageEntityEmail"  | "MessageEntityBold"  | "MessageEntityItalic"  | "MessageEntityCode"  | "MessageEntityPre"  | "MessageEntityTextUrl"  | "MessageEntityMentionName"  | "InputMessageEntityMentionName"  | "MessageEntityPhone"  | "MessageEntityCashtag"  | "MessageEntityUnderline"  | "MessageEntityStrike"  | "MessageEntityBankCard"  | "MessageEntitySpoiler"  | "MessageEntityCustomEmoji"  | "MessageEntityBlockquote";

export class MessageProcessor {
  private static TIMER = 1000;
  private static Messages = new Map<number, ApiTypes.Message[]>();
  static #entityHandlers: Partial<
    Record<entities, { start: string; end: string; offset: number }>
  > = {
    MessageEntityBold: { start: "<b>", end: "</b>", offset: 3 },
    MessageEntityItalic: { start: "<i>", end: "</i>", offset: 3 },
    MessageEntityUnderline: { start: "<u>", end: "</u>", offset: 3 },
    MessageEntityStrike: { start: "<s>", end: "</s>", offset: 3 },
    MessageEntitySpoiler: { start: "<spoiler>", end: "</spoiler>", offset: 9 },
    MessageEntityTextUrl: { start: "<a href=''>", end: "</a>", offset: 10 },
    MessageEntityMention: { start: "<a href=''>", end: "</a>", offset: 10 },
    MessageEntityCode: { start: "<code>", end: "</code>", offset: 6 },
    MessageEntityBlockquote: {
      start: "<blockquote>",
      end: "</blockquote>",
      offset: 12,
    },
  };
  public static async receivingMessage(
    message: ApiTypes.Message,
    account: any,
  ): Promise<Message | undefined> {
    try {
      const groupedId = message.groupedId?.valueOf();

      if (!groupedId) {
        return this.processMessage([message], account);
      }

      const messages = this.Messages.get(groupedId) || [];
      const newMessages = [...messages, message];
      this.Messages.set(groupedId, newMessages);

      if (messages.length === 0) {
        return new Promise((resolve) => {
          setTimeout(async () => {
            const messages = this.Messages.get(groupedId);
            if (!messages) return;

            this.Messages.delete(groupedId);
            const result = await this.processMessage(messages, account);
            resolve(result);
          }, this.TIMER);
        });
      }      
    } catch (error) {
      if (error instanceof Error) throw Error(`Ошибка в receivingMessage: ${error.message}`)
        else throw Error(`Ошибка в receivingMessage: ${error}`)
    }

  }

  private static async processMessage(
    messages: ApiTypes.Message[],
    account: any,
  ) {
    const messageParams: Partial<MessageParams> = {
      media: [],
      mediaType: "photo",
    };
    const mediaFiles: Promise<false | Media>[] = [];
    messages.sort((a, b) => a.id - b.id);
    try {
      for (const message of messages) {
        if (message.message !== "" || !messageParams.message) {
          messageParams.message = message.message;
          messageParams.messageHTML = this.rewriteWithHTMLformatting(
            message.message,
            message.entities,
          );
          messageParams.date = message.date;
          messageParams.entities = message.entities;
          messageParams.invertMedia = (message as any).invertMedia || false; // Интерфейс message не содержит параметра invertMedia
        }
        if (message.fwdFrom?.fromId?.className === "PeerChannel")
          messageParams.fwdFrom =
            +`-100${message.fwdFrom.fromId.channelId.valueOf()}`;
        if (message.fwdFrom?.fromId?.className === "PeerChat")
          messageParams.fwdFrom =
            +`-100${message.fwdFrom.fromId.chatId.valueOf()}`;
        if (message.fwdFrom?.fromId?.className === "PeerUser")
          messageParams.fwdFrom = null;
        if (message.fwdFrom === null) messageParams.fwdFrom = null;
        if (message.peerId.className === "PeerChannel")
          messageParams.channelId = +`-100${Number(message.peerId.channelId)}`;
        if (
          message.media?.className === "MessageMediaDocument" ||
          message.media?.className === "MessageMediaPhoto"
        )
          mediaFiles.push(this.processMedia(message.media, account)); 
      }
      const mediaResult = await Promise.all(mediaFiles);
      if (mediaResult.length === 0) {
        messageParams.media = null;
        messageParams.mediaType = null;
      }
      for (let media of mediaResult) {
        if (media === false || !mediaFiles.length) {
          messageParams.media = null;
          break;
        }
        if (media.className !== "MessageMediaPhoto")
          messageParams.mediaType = "document";
        messageParams.media?.push(media);
      }
      const readyMessageParams = messageParams as MessageParams;
      const myMessage = new Message(readyMessageParams);
      return myMessage;      
    } catch (error) {
      if (error instanceof Error) throw Error(`Ошибка в processMessage: ${error.message}`)
        else throw Error(`Ошибка в processMessage: ${error}`)
    }

  }

  private static async processMedia(
    media:
      | ApiTypes.MessageMediaDocument
      | ApiTypes.MessageMediaPhoto
      | undefined,
    account: any,
  ): Promise<false | Media> {
    try {
      let document: Document | undefined;
      if (!media) return false;
      document = await this.processDocument(media, account);
      if (!document) return false;

      const mediaParams: MediaParams = {
        media,
        document,
      };
      const readyMedia = new Media(mediaParams);
      return readyMedia;      
    } catch (error) {
      if (error instanceof Error) throw Error(`Ошибка в processMedia: ${error.message}`)
        else throw Error(`Ошибка в processMedia: ${error}`)
    }

  }

  private static async processDocument(
    media: ApiTypes.MessageMediaDocument | ApiTypes.MessageMediaPhoto,
    account: any,
  ) {
    let params: DocumentParams;
    let isPhoto: boolean;
    const thumb = media.className === "MessageMediaDocument" && media.document?.className === "Document" && media.document.thumbs

    try {
      if ( media.className === "MessageMediaDocument" && media.document?.className === "Document" ) {
        const document = media.document;
        const mimeType = document.mimeType;
        params = {
          mimeType: mimeType,
          dcId: document.dcId,
          id: document.id,
          accessHash: document.accessHash,
          fileReference: document.fileReference,
          size: Number(document.size),
          thumbs: media.document.thumbs,
          attributeFilename: document.attributes.find(
            (attr) => attr.className === "DocumentAttributeFilename",
          ),
          attributes: document.attributes,
          spoiler: media.spoiler || false,
        };
        isPhoto = false;
      } else if ( media.className === "MessageMediaPhoto" && media.photo?.className === "Photo" ) {
        const photo = media.photo;
        //   надо исправить  <<
        const size: number = photo.sizes
          .find((size) => size.className === "PhotoSizeProgressive")
          ?.sizes.at(-1)!;
        //   >>
        params = {
          mimeType: "photo",
          dcId: photo.dcId,
          id: photo.id,
          accessHash: photo.accessHash,
          fileReference: photo.fileReference,
          attributeFilename: undefined,
          attributes: [],
          size: size,
          spoiler: media.spoiler || false,
        };
        isPhoto = true;
      } else return;

      const doc = new Document(params);
      const result = await doc.lowLevelApiDownload(account, isPhoto);
      if (result) return doc
      else {
        return undefined
      }      
    } catch (error) {
      if (error instanceof Error) throw Error(`Ошибка в processDocument: ${error.message}`)
        else throw Error(`Ошибка в processDocument: ${error}`)
    }

  }

  private static rewriteWithHTMLformatting(
    messageText: string,
    messageEntities: Api.TypeMessageEntity[] | undefined,
  ) {
    if (!messageEntities) return messageText;
    let currentOffset = 0;
    let openTags: string[] = [];
    const openEntities = [...messageEntities];
    const closeEntities = [...messageEntities];
    for (let pos = 0; pos <= messageText.length; ) {
      const closeEntityIndex = closeEntities.findLastIndex(
        (ent) => ent.offset + ent.length + currentOffset === pos,
      );
      if (closeEntityIndex !== -1) {
        const entity = closeEntities[closeEntityIndex];
        if (!entity || !this.#entityHandlers[entity.className]) {
          pos++;
          closeEntities.splice(closeEntityIndex, 1);
          continue;
        }
        const closeTag = openTags.pop();
        messageText =
          messageText.slice(0, pos) + closeTag + messageText.slice(pos);
        currentOffset += closeTag?.length!;
        pos += closeTag?.length!;
        closeEntities.splice(closeEntityIndex, 1);
        continue;
      }

      const openEntityIndex = openEntities.findIndex(
        (ent) => ent.offset + currentOffset === pos,
      );
      if (openEntityIndex === -1) {
        pos++;
        continue;
      }
      const entity = openEntities[openEntityIndex];
      const handler = entity && this.#entityHandlers[entity.className];
      if (!handler) {
        pos++;
        openEntities.splice(openEntityIndex, 1);
        continue;
      }
      messageText =
        messageText.slice(0, pos) + handler.start + messageText.slice(pos);
      openTags.push(handler.end);
      currentOffset += handler.start.length;
      pos += handler.start.length;
      openEntities.splice(openEntityIndex, 1);
    }
    return messageText;
  }
}
