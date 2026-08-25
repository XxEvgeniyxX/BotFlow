import { CustomFile } from "telegram/client/uploads.js";
import { parseAttributes, parseEntities } from "@scripts/telegram/helpers/TelegramHelpers.js";
import type { sendMessageSingleParams } from "./BaseWorker.js";
import type { TelegramClient } from "telegram";
import { Api } from "telegram";

export async function sendMessageSingle(
  client: TelegramClient,
  params: sendMessageSingleParams,
) {
  const document = params.documents;
  const attributes = parseAttributes(params.attributes);
  const entities = parseEntities(params.entities);
  const fileName = document.localPath.slice(
    document.localPath.lastIndexOf("/") + 1,
  );
  const fileThumbnailName = document.localPathPreview ? document.localPath.slice(
    document.localPath.lastIndexOf("/") + 1,
  ) : undefined;

  const file: CustomFile = new CustomFile(
    fileName,
    document.size,
    document.localPath,
  );
  const fileThumbnail = document.localPathPreview && fileThumbnailName && document.thumSize ? new CustomFile(
    fileThumbnailName,
    document.thumSize,
    document.localPathPreview,
  ) : undefined;

  let readyMedia: Api.TypeInputMedia;

  try {
    // загрузка файла на сервер тг
    let readyFile:
      | Api.InputFile
      | Api.InputFileBig
      | Api.InputMediaUploadedPhoto;

    const uploadedFile = await client.uploadFile({
      file,
      workers: 1,
    });
    const uploadedThumbnail = fileThumbnail ? await client.uploadFile({
      file: fileThumbnail,
      workers: 1,
    }) : undefined;

    if (document.mimeType === "photo") {
      readyMedia = new Api.InputMediaUploadedPhoto({
        file: uploadedFile,
        spoiler: document?.spoiler,
      });
    } else {
      readyFile = uploadedFile;
      readyMedia = new Api.InputMediaUploadedDocument({
        file: readyFile,
        mimeType: document.mimeType,
        attributes: attributes,
        spoiler: document.spoiler,
        ...(uploadedThumbnail && {thumb: uploadedThumbnail})
      });
    }
  } catch (error) {
    return { success: false, error };
  }

  try {
    await client.invoke(
      new Api.messages.SendMedia({
        peer: params.channelId,
        media: readyMedia,
        message: params.message,
        invertMedia: params.invertMedia,
        entities: entities || [],
      }),
    );

    return { success: true, data: {} };
  } catch (error) {
    return { success: false, error: `Ошибка в sendMessageSingle: ${error}` };
  }
}
