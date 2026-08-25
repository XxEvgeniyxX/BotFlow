import type { TelegramClient } from "telegram";
import { Api } from "telegram";
import type { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes.js";


export async function pollingChannel(
  client: TelegramClient,
  params: {
    state: EntitiesTypes.ChannelState;
  },
): Promise<{
  success: boolean;
  data?: { messages: Api.Message[]; newState: EntitiesTypes.ChannelState };
  error?: unknown;
}> {
  try {
    const { state } = params;

    const result = await client.invoke(
      new Api.updates.GetChannelDifference({
        channel: new Api.InputChannel({
          channelId: state.channelId,
          accessHash: state.accessHash,
        }),
        filter: new Api.ChannelMessagesFilterEmpty(),
        pts: state.pts,
        limit: 10,
      })
    );

    const messages: Api.Message[] = [];

    if (result instanceof Api.updates.ChannelDifference) {
      for (const message of result.newMessages) {
        if (message instanceof Api.Message) {
          messages.push(message);
        }
      }

      const newState: EntitiesTypes.ChannelState = {
        pts: result.pts,
        accessHash: state.accessHash,
        channelId: state.channelId,
        timeout: result.timeout !== undefined ? result.timeout : state.timeout,
      };

      return { success: true, data: { messages, newState } };
    } 
    else if (result instanceof Api.updates.ChannelDifferenceEmpty) {
      const newState: EntitiesTypes.ChannelState = {
        pts: result.pts,
        accessHash: state.accessHash,
        channelId: state.channelId,
        timeout: result.timeout !== undefined ? result.timeout : state.timeout,
      };

      return { success: true, data: { messages: [], newState } };
    } 
    else if (result instanceof Api.updates.ChannelDifferenceTooLong) {
      const newState: EntitiesTypes.ChannelState = {
        pts: result.dialog instanceof Api.Dialog ? result.dialog.pts || 0 : 0,
        accessHash: state.accessHash,
        channelId: state.channelId,
        timeout: state.timeout,
      };

      return { success: true, data: { messages: [], newState } };
    }

    return { success: true, data: { messages: [], newState: state } };

  } catch (error) {
    return { success: false, error };
  }
}