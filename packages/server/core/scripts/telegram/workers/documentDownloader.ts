import { Api, TelegramClient } from "telegram";
import type { DocumentDownloaderParams } from "./BaseWorker.js";
import { Logger } from "@scripts/utils/Logger.js"

const Logger_1 = new Logger()

export type downloadedFiles = {
  main: Buffer<ArrayBufferLike>,
  thumbnail: Buffer<ArrayBufferLike> | undefined
}

export async function documentDownloader(
  client: TelegramClient,
  params: DocumentDownloaderParams,
) {
  try {
    let progress = 0;
    const generalDocParams = {
      id: params.id,
      accessHash: params.accessHash,
      fileReference: Buffer.from(params.fileReference),
    };

    const chekDownloadState = (prevState: number, isFirstCall = false) => {
      const curState = progress;
      if (curState > prevState || isFirstCall)
        setTimeout(() => {
          chekDownloadState(curState);
        }, 10000);
      else throw Error("Загрузка остановилась");
    };
    chekDownloadState(progress, true);

    if (!params.isPhoto) {
      const location = new Api.InputDocumentFileLocation({
        ...generalDocParams,
        thumbSize: "",
      });

      const buffer = await client.downloadFile(location, {
        progressCallback: (downloaded) => (progress = Number(downloaded)),
      }) as Buffer<ArrayBufferLike>;
      if (!buffer) throw Error("buffer пуст");
      
      const result: downloadedFiles = {
        main: buffer,
        thumbnail: undefined
      }

      if (params.thumbSize) {
        const thumbLocation = new Api.InputDocumentFileLocation({
          ...generalDocParams,
          thumbSize: params.thumbSize,
        });
        const buffer = await client.downloadFile(thumbLocation, {
          progressCallback: (downloaded) => (progress = Number(downloaded)),
        }) as Buffer<ArrayBufferLike>;
        if (!buffer) throw Error("thumbnail buffer пуст");
        else result.thumbnail = buffer
      }

      const resultString = {
        main: result.main.toString("base64"),
        thumbnail: result.thumbnail?.toString("base64")
      }
      const res = JSON.stringify(resultString)

      return { success: true, data: res };
    } else {
      const thumbSizePriority = params.thumbSize
        ? [params.thumbSize]
        : ["y", "x", "m", "i"];
      for (let thumbSize of thumbSizePriority) {
        const location = new Api.InputPhotoFileLocation({
          ...generalDocParams,
          thumbSize,
        });
        try {
          const buffer = await client.downloadFile(location, {
            progressCallback: (downloaded) => (progress = Number(downloaded)),
          });
          if (!buffer) throw Error("buffer пуст");

          const result = {main: buffer.toString("base64")}
          return { success: true, data: JSON.stringify(result) };
        } catch (error) {
          Logger_1.error(`Ошибка загрузки файла: ${error}`);
        }
      }
      throw Error("Не удалось скачать фото");
    }
  } catch (error) {
    Logger_1.error(`Ошибка в downloader: ${error}`)
    return { success: false, error };
  }
}
