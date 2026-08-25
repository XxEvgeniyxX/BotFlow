import { Api } from "telegram";
import fs from "fs";
import type { Api as ApiTypes } from "telegram";
import type { BigInteger } from "big-integer";
import { Logger } from "@scripts/utils/Logger.js"
import type TelegramAccount from "@scripts/telegram/TelegramAccount.js";
import type { DocumentDownloaderParams } from "@scripts/telegram/workers/BaseWorker.js";

const Logger_1 = new Logger()

export interface DocumentParams {
  mimeType: string;
  dcId: number;
  id: BigInteger;
  accessHash: BigInteger;
  fileReference: Buffer;
  thumbs?: ApiTypes.TypePhotoSize[] | undefined
  attributeFilename: ApiTypes.DocumentAttributeFilename | undefined;
  attributes: ApiTypes.TypeDocumentAttribute[];
  size: number;
  spoiler?: boolean;
}
export interface MediaParams {
  media: Api.MessageMediaDocument | Api.MessageMediaPhoto;
  document: Document;
}
export interface MessageParams {
  fwdFrom: number | null;
  channelId: number;
  date: number;
  message: string;
  messageHTML: string;
  media: Media[] | null;
  mediaType: "photo" | "document" | null;
  entities: Api.TypeMessageEntity[] | undefined;
  invertMedia: boolean;
  rewriteWithAI: boolean;
}

export class Message {
  public className: "Message";
  public fwdFrom: number | null;
  public channelId: number;
  public date: number;
  public message: string;
  public messageHTML: string;
  public media: Media[] | null;
  public mediaType: "photo" | "document" | null;
  public entities: Api.TypeMessageEntity[] | undefined;
  public invertMedia: boolean;
  public rewriteWithAI: boolean;
  constructor(params: MessageParams) {
    this.className = "Message";
    this.fwdFrom = params.fwdFrom;
    this.date = params.date;
    this.message = params.message;
    this.messageHTML = params.messageHTML;
    this.rewriteWithAI = false;
    this.media = params.media;
    this.mediaType = params.mediaType;
    this.channelId = params.channelId;
    this.entities = params.entities;
    this.invertMedia = params.invertMedia;
    this.formatText();
  }

  private formatText() {
    if (!this.entities) return;
  }
}
export class Media {
  public className: "MessageMediaDocument" | "MessageMediaPhoto";
  public spoiler: boolean | undefined;
  public document: Document;
  constructor(params: MediaParams) {
    this.className = params.media.className;
    this.spoiler = params.media.spoiler;
    this.document = params.document;
  }
}
export class Document {
  public mimeType: string;
  public localPath: string;
  public localPathPreview?: string;
  public thumbs: ApiTypes.TypePhotoSize[]
  public size: number;
  public thumSize: number | undefined;
  public attributes: ApiTypes.TypeDocumentAttribute[];
  public spoiler: boolean;
  private id!: BigInteger;
  private accessHash!: BigInteger;
  private fileReference!: ApiTypes.bytes;
  private attributeFilename: ApiTypes.DocumentAttributeFilename | undefined;
  private extensions: Record<string, string> = {
    "video/mp4": "mp4",
    "application/x-tgsticker": "jpg",
    "audio/ogg": "ogg",
    photo: "jpg",
  };
  private mediaDir!: string;

  constructor(params: DocumentParams) {
    this.mimeType = params.mimeType;
    this.localPath = "";
    this.attributeFilename = params.attributeFilename;
    this.size = params.size;
    this.attributes = params.attributes;
    this.spoiler = params.spoiler || false;
    this.thumbs = params.thumbs || []
    Object.defineProperties(this, {
      extensions: {
        value: {
          "video/mp4": "mp4",
          "application/x-tgsticker": "jpg",
          "audio/ogg": "ogg",
          photo: "jpg",
        },
        enumerable: false,
      },
      dcId: {
        value: params.dcId,
        enumerable: false,
      },
      id: {
        value: params.id,
        enumerable: false,
      },
      accessHash: {
        value: params.accessHash,
        enumerable: false,
      },
      fileReference: {
        value: params.fileReference,
        enumerable: false,
      },
      mediaDir: {
        value: "./downloads/media/",
        enumerable: false,
      },
    });
  }

  public async lowLevelApiDownload(
    account: TelegramAccount,
    isPhoto: boolean,
  ): Promise<Boolean> {
    const thumb = this.thumbs[0]?.type
    const downloadParams: DocumentDownloaderParams = {
      id: this.id,
      accessHash: this.accessHash,
      fileReference: this.fileReference,
      isPhoto,
      ...(thumb && {thumbSize: thumb})
    };
    
    
    try {
      const mediaFiles: string = await account.doInChildProcess( downloadParams, "documentDownloader" );
      const parsed: {main: string, thumbnail: string} = JSON.parse(mediaFiles)
      const documentBuffer = Buffer.from(parsed.main, "base64")

      const saveMainFile = this.saveFileLocal(documentBuffer);
      if (saveMainFile === "") throw Error("ошибка сохранения");
      if (parsed.thumbnail) {
        const thumbnailBuffer =  Buffer.from(parsed.thumbnail, "base64")
        const saveThumbnail = this.saveFileLocal(thumbnailBuffer, true)
        this.localPathPreview = saveThumbnail
        this.thumSize = thumbnailBuffer.byteLength
      }

      this.localPath = saveMainFile;

      return true;
    } catch (error) {
      throw Error(`Ошибка при загрузке файла в lowLevelApiDownload: ${error}`)
    }
  }

  private saveFileLocal(buffer: Buffer, isThumbnail?: boolean): string {
    let extension = isThumbnail ? "jpg" : this.extensions[this.mimeType];
    if (!extension) {
      if (this.attributeFilename) {
        const fileName = this.attributeFilename.fileName;
        const filePath = this.mediaDir + fileName;
        fs.writeFileSync(filePath, buffer);
        return filePath;
      } else return "";
    }

    const id = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const filePath = `${this.mediaDir}${id}.${extension}`;

    fs.writeFileSync(filePath, buffer);
    return filePath;
  }
}
