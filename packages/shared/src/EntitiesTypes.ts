import { Api } from "telegram";
import type { BigInteger } from 'big-integer';

export namespace EntitiesTypes {
  export type channelId = number;
  export type PromptTypes = "content_filters" | "rewrite_styles";
  export interface Scheme {
    id: number;
    name: string;
    endChannelName: string;
    targetChannelId: channelId | null;
    chainsId: number[];
  }
  export interface FullScheme extends Scheme {
    chains: Chain[];
  }
  export interface Chain {
    id: number;
    sourceChannelId: channelId | null;
    promptFilterId: number | null;
    promptRewriteId: number | null;
    targetChannelId: channelId | null;
  }
  export interface SourceChannel {
    id: channelId;
    username: string;
    title: string;
    settings: {
      enabled: boolean;
      mode: string[];
      forwardMessage: string;
      whiteForwardList: string[] | null;
    };
  }
  export interface TargetChannel {
    id: channelId;
    username: string;
    title: string;
    settings: {
      enabled: boolean;
      delay: number;
      maxPosts: number;
    };
  }
  export interface Prompt {
    id: number;
    name: string;
    prompt: string;
    type: PromptTypes;
    empty: boolean;
  }
  export interface StorageBot {
    id: channelId;
    bot_info: {
      name: string;
      description: string;
      created_at: number;
    };
    user_info: {
      telegram_user_id: string;
      telegram_username: string | null;
      phone_number: string;
      first_name: string;
      last_name: string | null;
    };
    credentials: {
      telegram: {
        user_session: string;
        api_id: number;
        api_hash: string;
      };
      openai: {
        api_key: string;
        default_model: string;
      };
    };
    system: {
      status: string;
      last_activity: string;
    };
    source_channels: number[];
    target_channels: number[];
    ai_prompts: number[];
    schemesId: number[];
    parsedChannelIds: number[];
  }
  export interface FullBot extends StorageBot {
    schemes: FullScheme[];
  }
  export interface AccountData {
    id: number;
    apiId: number;
    apiHash: string;
    session: string;
    userInfo: Api.User;
    botId: number;
  }
  export interface minAccountData {
    apiId: number;
    apiHash: string;
    session?: string;
    botId?: number;
    userInfo?: any;
  }
  export interface ParsedChannel {
    id: number;
    channelId: channelId;
    lastUpdate: number;
    about: string;
    title: string;
    photo?: string;
  }
  export interface ChannelState {
    pts: number;
    accessHash: BigInteger;
    channelId: BigInteger;
    timeout: number;
  }

  export type Entities =
    | Scheme
    | Chain
    | SourceChannel
    | TargetChannel
    | Prompt
    | StorageBot
    | AccountData
    | ParsedChannel;
}
