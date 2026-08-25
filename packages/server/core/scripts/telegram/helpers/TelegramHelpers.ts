import AccountsManager from "@scripts/telegram/AccountsManager.js";
import { parsedChannelService } from "@service/Services.js";
import { Logger } from "@scripts/utils/Logger.js"
import { Api } from "telegram";
import { ServerTypes as ST } from "@botflow/shared/src/ServerTypes.js";
import type TelegramAccount from "@scripts/telegram/TelegramAccount.js";

const Logger_1 = new Logger()


export function getClientByBotId(botId: number) {
  let account: TelegramAccount | undefined = undefined;
  for (let a of AccountsManager.accounts) {
    if (a[1].botId !== botId) continue;     
    account = a[1];
  }
  if (!account?.isConnected) return undefined; 
  return account;
}


export function getOldChannelProperties(channelId: number) {
  const responceStorePC = parsedChannelService.getById(channelId);
  if (responceStorePC.className === "ErrorResponce") return responceStorePC
  else return new ST.SuccessResponce({
    data: responceStorePC.data,
    status: 200,
  });

}
export function parseEntities(entities: Api.TypeMessageEntity[] | undefined) {
  if (!entities) return [];
  return entities.map((ent) => {
    const baseParams = { offset: ent.offset, length: ent.length };
    if (ent.className === "InputMessageEntityMentionName")
      return new Api.InputMessageEntityMentionName({
        ...baseParams,
        userId: ent.userId,
      });
    if (ent.className === "MessageEntityBankCard")
      return new Api.MessageEntityBankCard({ ...baseParams });
    if (ent.className === "MessageEntityBlockquote")
      return new Api.MessageEntityBlockquote({ ...baseParams });
    if (ent.className === "MessageEntityBold")
      return new Api.MessageEntityBold({ ...baseParams });
    if (ent.className === "MessageEntityBotCommand")
      return new Api.MessageEntityBotCommand({ ...baseParams });
    if (ent.className === "MessageEntityCashtag")
      return new Api.MessageEntityCashtag({ ...baseParams });
    if (ent.className === "MessageEntityCode")
      return new Api.MessageEntityCode({ ...baseParams });
    if (ent.className === "MessageEntityCustomEmoji")
       // Для кастомных эмоджи нужен ТГ премиум
      return new Api.MessageEntityCustomEmoji({
        ...baseParams,
        documentId: ent.documentId,
      });
    if (ent.className === "MessageEntityEmail")
      return new Api.MessageEntityEmail({ ...baseParams });
    if (ent.className === "MessageEntityHashtag")
      return new Api.MessageEntityHashtag({ ...baseParams });
    if (ent.className === "MessageEntityItalic")
      return new Api.MessageEntityItalic({ ...baseParams });
    if (ent.className === "MessageEntityMention")
      return new Api.MessageEntityMention({ ...baseParams });
    if (ent.className === "MessageEntityMentionName")
      return new Api.MessageEntityMentionName({
        ...baseParams,
        userId: ent.userId,
      });
    if (ent.className === "MessageEntityPhone")
      return new Api.MessageEntityPhone({ ...baseParams });
    if (ent.className === "MessageEntityPre")
      return new Api.MessageEntityPre({
        ...baseParams,
        language: ent.language,
      });
    if (ent.className === "MessageEntitySpoiler")
      return new Api.MessageEntitySpoiler({ ...baseParams });
    if (ent.className === "MessageEntityStrike")
      return new Api.MessageEntityStrike({ ...baseParams });
    if (ent.className === "MessageEntityTextUrl")
      return new Api.MessageEntityTextUrl({ ...baseParams, url: ent.url });
    if (ent.className === "MessageEntityUnderline")
      return new Api.MessageEntityUnderline({ ...baseParams });
    if (ent.className === "MessageEntityUnknown")
      return new Api.MessageEntityUnknown({ ...baseParams });
    if (ent.className === "MessageEntityUrl")
      return new Api.MessageEntityUrl({ ...baseParams });
    return ent;
  });
}
export function parseAttributes(
  attributes: Api.TypeDocumentAttribute[] | undefined,
) {
  if (!attributes) return [];
  return attributes.map((attr) => {
    if (attr.className === "DocumentAttributeAudio")
      return new Api.DocumentAttributeAudio({
        voice: true,
        duration: attr.duration, // длительность в секундах
        waveform: attr.waveform ? Buffer.from(attr.waveform) : Buffer.from([]), // опционально
      });
    if (attr.className === "DocumentAttributeVideo")
      return new Api.DocumentAttributeVideo({
        roundMessage: attr.roundMessage || false,
        duration: attr.duration,
        w: attr.w,
        h: attr.h,
      });
    if (attr.className === "DocumentAttributeFilename")
      return new Api.DocumentAttributeFilename({
        fileName: attr.fileName,
      });
    if (attr.className === "DocumentAttributeCustomEmoji")
      return new Api.DocumentAttributeCustomEmoji({
        alt: attr.alt,
        stickerset: attr.stickerset,
      });
    if (attr.className === "DocumentAttributeImageSize")
      return new Api.DocumentAttributeImageSize({
        w: attr.w,
        h: attr.h,
      });
    if (attr.className === "DocumentAttributeSticker")
      return new Api.DocumentAttributeSticker({
        alt: attr.alt,
        stickerset: (function getStickerset(
          stickerset: Api.TypeInputStickerSet,
        ) {
          if (stickerset.className === "InputStickerSetAnimatedEmoji")
            return new Api.InputStickerSetAnimatedEmoji();
          if (stickerset.className === "InputStickerSetAnimatedEmojiAnimations")
            return new Api.InputStickerSetAnimatedEmojiAnimations();
          if (stickerset.className === "InputStickerSetDice")
            return new Api.InputStickerSetDice({
              emoticon: stickerset.emoticon,
            });
          if (
            stickerset.className ===
            "InputStickerSetEmojiChannelDefaultStatuses"
          )
            return new Api.InputStickerSetEmojiChannelDefaultStatuses();
          if (stickerset.className === "InputStickerSetEmojiDefaultStatuses")
            return new Api.InputStickerSetEmojiDefaultStatuses();
          if (stickerset.className === "InputStickerSetEmojiDefaultTopicIcons")
            return new Api.InputStickerSetEmojiDefaultTopicIcons();
          if (stickerset.className === "InputStickerSetEmojiGenericAnimations")
            return new Api.InputStickerSetEmojiGenericAnimations();
          if (stickerset.className === "InputStickerSetID")
            return new Api.InputStickerSetID({
              id: stickerset.id,
              accessHash: stickerset.accessHash,
            });
          if (stickerset.className === "InputStickerSetPremiumGifts")
            return new Api.InputStickerSetPremiumGifts();
          if (stickerset.className === "InputStickerSetShortName")
            return new Api.InputStickerSetShortName({
              shortName: stickerset.shortName,
            });
          return new Api.InputStickerSetEmpty();
        })(attr.stickerset),
      });
    if (attr.className === "DocumentAttributeAnimated")
      return new Api.DocumentAttributeAnimated();
    if (attr.className === "DocumentAttributeHasStickers")
      return new Api.DocumentAttributeHasStickers();
    return attr;
  });
}
