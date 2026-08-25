import { CustomFile } from "telegram/client/uploads.js";
import { parseAttributes, parseEntities } from "@scripts/telegram/helpers/TelegramHelpers.js";
import { Logger } from "@scripts/utils/Logger.js"
import { Api } from "telegram";
import type { SendMessageAlbumParams } from "./BaseWorker.js";
import type { TelegramClient } from "telegram";

const Logger_1 = new Logger()
type uploadedFiles = {
  main: Api.InputFile | Api.InputFileBig,
  thumbnail: Api.InputFile | Api.InputFileBig | undefined
}

export async function sendMessageAlbum(
  client: TelegramClient,
  params: SendMessageAlbumParams,
) {
  const documents = params.documents;
  const docAttributes = params.documents.map((document) =>
    parseAttributes(document.attributes),
  );
  const entities = parseEntities(params.entities);

  let uploadingFiles: Promise<uploadedFiles>[] = [];
  for (const doc of documents) {
    const fileMainName = doc.localPath.slice(doc.localPath.lastIndexOf("/") + 1);
    const fileThumbnailName = doc.localPathPreview && doc.localPathPreview.slice(doc.localPath.lastIndexOf("/") + 1);
    
    const customMainFile = new CustomFile(fileMainName, doc.size, doc.localPath);
    const customThumbnailFile = fileThumbnailName && doc.thumSize && doc.localPathPreview ? 
      new CustomFile(fileThumbnailName, doc.thumSize, doc.localPathPreview) : undefined

    const upload = new Promise<uploadedFiles>(async (resolve) => {
      const resultMain = await client.uploadFile({ file: customMainFile, workers: 1 })
      const resultThumbnail = customThumbnailFile && await client.uploadFile({ file: customThumbnailFile, workers: 1 })
      resolve({main: resultMain, thumbnail: resultThumbnail})
    })
    uploadingFiles.push(upload);
  }
  const uploadedFiles = await Promise.all(uploadingFiles);

  let ready: Api.TypeInputMedia[] = [];
  for (let i = 0; i < documents.length; i++) {
    const fileMain = uploadedFiles[i]?.main;
    const fileThumbnail = uploadedFiles[i]?.thumbnail;
    const document = documents[i];
    if (!fileMain || !document) continue;

    const mimeType = document.mimeType;
    const attribute = docAttributes[i];

    const inputfile = new Api.InputMediaUploadedDocument({
      file: fileMain,
      mimeType,
      attributes: attribute || [],
      ...(fileThumbnail && {thumb: fileThumbnail})
    });
    const inputPhoto = new Api.InputMediaUploadedPhoto({ file: fileMain });

    const messageMedia = await client.invoke(
      new Api.messages.UploadMedia({
        peer: "me",
        media: mimeType === "photo" ? inputPhoto : inputfile,
      }),
    );

    if (
      messageMedia.className === "MessageMediaPhoto" &&
      messageMedia.photo?.className === "Photo"
    )
      ready.push(
        new Api.InputMediaPhoto({
          id: new Api.InputPhoto({
            id: messageMedia.photo.id,
            accessHash: messageMedia.photo.accessHash,
            fileReference: messageMedia.photo.fileReference,
          }),
          spoiler: document.spoiler,
        }),
      );
    if (
      messageMedia.className === "MessageMediaDocument" &&
      messageMedia.document?.className === "Document"
    )
      ready.push(
        new Api.InputMediaDocument({
          id: new Api.InputDocument({
            id: messageMedia.document.id,
            accessHash: messageMedia.document.accessHash,
            fileReference: messageMedia.document.fileReference,
          }),
          spoiler: document.spoiler,
        }),
      );
  }

  let multiMedia: Api.InputSingleMedia[] = [];
  for (let i = 0; i < documents.length; i++) {
    const doc = documents[i];
    const uploadedFile = uploadedFiles[i];
    const inputMedia = ready[i];
    if (!doc || !uploadedFile || !inputMedia) continue;
    multiMedia.push(
      new Api.InputSingleMedia({
        media: inputMedia,
        message: i === 0 ? params.message : "",
        entities: entities || [],
      }),
    );
  }

  try {
    await client.invoke(
      new Api.messages.SendMultiMedia({
        peer: params.channelId,
        multiMedia: multiMedia,
        invertMedia: params.invertMedia,
      }),
    );

    return { success: true, data: {} };
  } catch (error) {
    return { success: false, error: `Ошибка в sendMessageAlbum: ${error}` };
  }
}
