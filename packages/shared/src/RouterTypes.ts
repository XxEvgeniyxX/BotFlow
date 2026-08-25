import type { Request } from "express";
import type { EntitiesTypes } from "./EntitiesTypes.js";

export namespace RouterTypes {
  export interface TRequest<T = any> extends Request { body: T; }
  export type QueryReq_Id = Request<{ id: string }, {},{}, {}>
  export type QueryReq_ChannelInfo = Request< {},{}, {},{ channelId: string, botId: string }>

  export type BotPatch = Partial<EntitiesTypes.StorageBot> & { id: EntitiesTypes.StorageBot["id"] }
  export type SchemePatch = Partial<EntitiesTypes.Scheme> & { id: EntitiesTypes.Scheme["id"] }
  export type ChainPatch = Partial<EntitiesTypes.Chain> & { id: EntitiesTypes.Chain["id"] }
  export type PromptPatch = Partial<EntitiesTypes.Prompt> & { id: EntitiesTypes.Prompt["id"] }
  export type SourceChPatch = Partial<EntitiesTypes.SourceChannel> & { id: EntitiesTypes.SourceChannel["id"] }
  export type TargetChPatch = Partial<EntitiesTypes.TargetChannel> & { id: EntitiesTypes.TargetChannel["id"] }
  export type AccountPatch = Partial<EntitiesTypes.AccountData> & { id: EntitiesTypes.AccountData["id"] }
  export type HelperChProp = { channelId: EntitiesTypes.channelId, botId: EntitiesTypes.StorageBot["id"], isRefresh: boolean }

  export type SchemePost = Omit<EntitiesTypes.Scheme,"id"> & { botId: EntitiesTypes.StorageBot["id"] };
  export type ChainPost = Partial<EntitiesTypes.Chain> & { schemeId: EntitiesTypes.Scheme["id"] };
  export type PromptPost = EntitiesTypes.Prompt
  export type SourceChPost = EntitiesTypes.SourceChannel
  export type TargetChPost = EntitiesTypes.TargetChannel
  export type AccountAuth = { accountData: EntitiesTypes.minAccountData; reAuthorization: boolean; };
  export type AccountLogIn = { apiId: EntitiesTypes.AccountData["apiId"] }

  export type parsedChannelDelete = { channelId: number, botId: number }

  export type IdOnly = { id: number }
}