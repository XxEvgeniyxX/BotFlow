import { botService, chainService, promptService, schemeService, sourceChannelService, targetChannelService } from "@scripts/server/Service/Services.js";
import { MessageProcessor } from "./MessageProcess/MessageProcessor.js";
import { Api, type TelegramClient } from "telegram";
import { publicatePost } from "./PublicatePost.js";
import { filterPostWithAI, rewritePostWithAI } from "./AiProcess/Ai_methods.js";
import OpenAI from "openai";
import { Logger } from "@scripts/utils/Logger.js"
import type { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes.js";
import type TelegramAccount from "@scripts/telegram/TelegramAccount.js";
import type { Message } from "./MessageProcess/Message.js";

const Logger_1 = new Logger()


interface chainHandlers {
  sourceChannel: EntitiesTypes.SourceChannel;
  targetChannel: EntitiesTypes.TargetChannel;
  promptFilter: EntitiesTypes.Prompt;
  promptRewrite: EntitiesTypes.Prompt;
}

export default class Bot {
  public bot: EntitiesTypes.StorageBot;
  public TGaccount: TelegramAccount;
  public client: TelegramClient;
  public sourceChannelsIds: number[];
  public targetChannelsIds: number[];
  public chainHandlers: chainHandlers[];
    
  private channelStates: Map<number, EntitiesTypes.ChannelState> = new Map();
  private pollingTimeouts: Map<number, NodeJS.Timeout> = new Map();
  private processedMessageIds: Set<number> = new Set(); // Защита от дубликатов
  private isDelete: boolean
  
  constructor(TGaccount: TelegramAccount, bot: EntitiesTypes.StorageBot) {
    this.bot = bot;
    this.TGaccount = TGaccount;
    this.client = TGaccount.client!;
    this.sourceChannelsIds = [];
    this.targetChannelsIds = [];
    this._updateBotData()
    this.chainHandlers = []
    this.isDelete = false
  }

  _updateBotData() {
    const botResponce = botService.getFullBotById(this.bot.id);
    if (botResponce.className === "ErrorResponce") return;
    const fullBot = botResponce.data;
    this.sourceChannelsIds = fullBot.schemes
      .map((scheme) => scheme.chains.map((chain) => chain.sourceChannelId))
      .flat()
      .filter((id) => id !== null);
    this.targetChannelsIds = fullBot.schemes.map(scheme => scheme.targetChannelId).filter((id) => id !== null);
  }
  _updateChainHandlers() {
    const schemesIds: number[] = [...this.bot.schemesId];
    const newHandlers = []
    for (const schemeId of schemesIds) {
      const schemeResponce = schemeService.getById(schemeId);
      if (schemeResponce.className === "ErrorResponce") break;
      const scheme = schemeResponce.data;

      for (const chainId of scheme.chainsId) {
        const chainResponce = chainService.getById(chainId);
        if (chainResponce.className === "ErrorResponce") break;
        const chain = chainResponce.data;
        
        if (
          !chain.sourceChannelId ||
          !chain.targetChannelId ||
          !chain.promptFilterId ||
          !chain.promptRewriteId
        ) break;

        const sourceChannelResponce = sourceChannelService.getById(chain.sourceChannelId);
        const targetChannelResponce = targetChannelService.getById(chain.targetChannelId);
        const promptFilterResponce = promptService.getById(chain.promptFilterId);
        const promptRewriteResponce = promptService.getById(chain.promptRewriteId);

        if (
          sourceChannelResponce.className === "ErrorResponce" ||
          targetChannelResponce.className === "ErrorResponce" ||
          promptFilterResponce.className === "ErrorResponce" ||
          promptRewriteResponce.className === "ErrorResponce"
        ) break;

        newHandlers.push({
          sourceChannel: sourceChannelResponce.data,
          targetChannel: targetChannelResponce.data,
          promptFilter: promptFilterResponce.data,
          promptRewrite: promptRewriteResponce.data,
        });
      }
    }
    this.chainHandlers = newHandlers
  }
  _saveChannelId(channelId: EntitiesTypes.channelId) {
    botService.addElementId(this.bot.id, channelId, "parsedChannelIds");
  }

  // Получение всех каналов аккаунта
  async getAllChannels(): Promise<number[]> {
    try {
      const dialogs = await this.client.getDialogs({});
      const channels: number[] = [];
      
      for (const dialog of dialogs) {
        if (dialog.isChannel && dialog.entity instanceof Api.Channel) {
          const channelId = Number(`-100${dialog.entity.id}`);
          channels.push(channelId);
        }
      }
      
      return channels;
    } catch (e) {
      Logger_1.error(`Error getting all channels: ${e}`);
      return [];
    }
  }

  // Инициализация канала
  async initializeChannel(channelId: number): Promise<void> {
    if (this.isDelete) return
    try {
      const channel = await this.client.getEntity(channelId);
      
      if (!(channel instanceof Api.Channel) || !channel.accessHash) {
        Logger_1.error(`Cannot initialize ${channelId}: invalid channel`);
        return;
      }

      this._saveChannelId(channelId)
      const dialogs = await this.client.invoke(
        new Api.messages.GetPeerDialogs({
          peers: [
            new Api.InputDialogPeer({
              peer: new Api.InputPeerChannel({
                channelId: channel.id,
                accessHash: channel.accessHash,
              }),
            }),
          ],
        })
      );

      let pts = 0;
      if (dialogs.dialogs[0] instanceof Api.Dialog && typeof dialogs.dialogs[0].pts === 'number') {
        pts = dialogs.dialogs[0].pts;
      }

      this.channelStates.set(channelId, {
        pts: pts,
        accessHash: channel.accessHash,
        channelId: channel.id,
        timeout: 10,
      });

      Logger_1.debug(`Initialized channel ${channelId} with pts: ${pts}`);

    } catch (e) {
      console.error(`Init error for channel ${channelId}:`, e);
    }
  }

  // Запуск поллинга для канала
  startChannelPolling(channelId: number): void {
    if (this.isDelete) return
    if (this.pollingTimeouts.has(channelId)) {
      return;
    }
    if (this.targetChannelsIds.includes(channelId)) {
      return;
    }

    const poll = async () => {
      try {
        if (this.isDelete) return
        const state = this.channelStates.get(channelId);
        if (!state) {
          Logger_1.warn(`[POLL ${channelId}] No state found`)
          return;
        }
        Logger_1.debug(`[POLL ${channelId}] started`)

        const result = await this.TGaccount.doInChildProcess({state}, "pollingChannel")

        // Обрабатываем новые сообщения
        for (const message of result.messages) {
          this.handleNewMessage(message, channelId);
        }

        this.channelStates.set(channelId, result.newState);

        // Планируем следующий поллинг
        const nextTimeout = (result.newState.timeout || 10) * 1000;
        this.pollingTimeouts.set(
          channelId,
          setTimeout(poll, nextTimeout)
        );
      } catch (e: any) {
        Logger_1.error(`[POLL ${channelId}] Error: ${e?.message || e}`);
        this.pollingTimeouts.set(
          channelId,
          setTimeout(poll, 300000)
        );
      }
    };

    poll();
  }

  // Остановка поллинга для канала
  stopChannelPolling(channelId: number): void {
    try {
      const timeout = this.pollingTimeouts.get(channelId);
      if (timeout) {
        clearTimeout(timeout);
        this.pollingTimeouts.delete(channelId);
      }
      this.channelStates.delete(channelId);      
    } catch (error) {
      if (error instanceof Error) throw Error(`Ошибка в stopChannelPolling: ${error.message}`)
        else throw Error(`Неизвестная ошибка в stopChannelPolling: ${error}`)
    }

  }

  // Синхронизация каналов: добавляем новые, удаляем невалидные
  async syncChannels(): Promise<void> {
    const currentChannels = await this.getAllChannels();
    const monitoredChannels = Array.from(this.channelStates.keys());

    const newChannels = currentChannels.filter(id => !monitoredChannels.includes(id));
    
    const removedChannels = monitoredChannels.filter(id => !currentChannels.includes(id));

    for (const channelId of newChannels) {
      Logger_1.debug(`Adding new channel: ${channelId}`)
      await this.initializeChannel(channelId);
      this.startChannelPolling(channelId);
    }

    for (const channelId of removedChannels) {
      Logger_1.debug(`Removing channel: ${channelId}`);
      this.stopChannelPolling(channelId);
    }

    if (newChannels.length > 0 || removedChannels.length > 0) {
      Logger_1.debug(`Sync complete. Added: ${newChannels.length}, Removed: ${removedChannels.length}`);
    }
  }

  // Обработка нового сообщения
  async handleNewMessage(message: Api.Message, channelId: number): Promise<void> {
    if (this.isDelete) { 
      Logger_1.error("Бот был удален")
      return
    }
    if (this.processedMessageIds.has(message.id)) {
      Logger_1.error("Сообщение уже обрабатывается")
      return
    }

    this.processedMessageIds.add(message.id);

    if (this.processedMessageIds.size > 1000) {
      const idsArray = Array.from(this.processedMessageIds);
      this.processedMessageIds = new Set(idsArray.slice(-500));
    }

    try {
      this._updateBotData();

      // Проверяем, нужно ли обрабатывать сообщения с этого канала
      const isValidChannel = this.sourceChannelsIds.includes(channelId);
      if (!isValidChannel) {
        Logger_1.debug(`Сообщения с канала ${channelId} не обрабатываются`);
        return;
      }

      this._updateChainHandlers()
      const fwdFrom = message?.fwdFrom;
      const validChainHandlers: chainHandlers[] = []
      for (const handler of this.chainHandlers) {
        if (channelId !== handler.sourceChannel.id) continue; 
        
        if (!handler.sourceChannel.settings.enabled) {
          Logger_1.debug("канал отключен");
          break; // Если канал источник отключен, то не работают все цепочки с ним
        }
        if (handler.sourceChannel.settings.forwardMessage === "none" && fwdFrom) {
          Logger_1.debug("копирование пересланных сообщений отключено");
          break; // Если в канале источнике отключены пересланные сообщения, то не работают все цепочки с ним
        }

        if (
          handler.sourceChannel.settings.forwardMessage === "filter" &&
          fwdFrom &&
          (fwdFrom.fromId?.className === "PeerChannel") &&
          !handler.sourceChannel.settings.whiteForwardList?.includes('-100' + fwdFrom.fromId.channelId.toString())
        ) {
          Logger_1.debug("сообщение с канала нет в белом списке");
          break;  // Если в канале источнике нет в белом списке разрешенных каналов, то не работают все цепочки с ним
        }
        if (!handler.targetChannel.settings.enabled) {
          continue;
        }
        validChainHandlers.push(handler)
      }
      if (validChainHandlers.length > 0) {
        Logger_1.debug("Начата обработка сообщения")
        const myMessage = await MessageProcessor.receivingMessage(
          message,
          this.TGaccount,
        )
        
        if (myMessage) {
          await this.messageProccessAlongChains(myMessage, validChainHandlers);
        }
      } else Logger_1.warn("Нет валидных цепочек")

    } catch (error) {
      if (error instanceof Error) Logger_1.error(`Ошибка в handleNewMessage: ${error.message}`)
        else Logger_1.error(`Неизвестная ошибка в handleNewMessage: ${error}`)

      this.processedMessageIds.delete(message.id)
    }
  }

  // Запуск мониторинга каналов
  async launchBot() {
    if (!this.TGaccount.isConnected) await this.client.connect();
    const allChannels = await this.getAllChannels();

    for (const id of allChannels) {
      this.stopChannelPolling(id)
    }
    this.channelStates.clear()
    this.processedMessageIds.clear()

    for (const channelId of allChannels) {
      await this.initializeChannel(channelId);
      this.startChannelPolling(channelId);
    }

    this.client.addEventHandler(async (event) => {
      if (event instanceof Api.UpdateChannel) {
        await this.syncChannels();
      }
    });

    Logger_1.info(`Бот ${this.bot.user_info.first_name} начал мониторинг каналов`);
  }
  stopBot() {
    try {
      const keys = Array.from(this.channelStates.keys())
      keys.forEach((id) => this.stopChannelPolling(id))
      this.processedMessageIds.clear()
      this.isDelete = true
      Logger_1.info(`Бот ${this.bot.user_info.first_name} остановлен`)      
    } catch (error) {
      if (error instanceof Error) throw Error(`Ошибка в Bot.stopBot: ${error.message}`)
        else throw Error(`Неизвестная ошибка в Bot.stopBot: ${error}`)
    }

  }

  async messageProccessAlongChains(myMessage: Message, chainHandlers: chainHandlers[]) {
    if (this.isDelete) return

    try {
      for (const handler of chainHandlers) {
        const agentParams: { model: OpenAI.ChatModel; apiKey: string } = {
          model: this.bot.credentials.openai.default_model as OpenAI.ChatModel,
          apiKey: this.bot.credentials.openai.api_key,
        };
        
        if (!handler.promptFilter.empty) {
          Logger_1.debug("Запрос к AI на фильтрацию...");
          const isValidPost = await filterPostWithAI(
            agentParams,
            handler.promptFilter.prompt,
            myMessage.message,
          );
          if (!isValidPost) continue;
        }
        
        if (!handler.promptRewrite.empty) {
          Logger_1.debug("Запрос к AI на редактирование...");
          const rewritedPost = await rewritePostWithAI(
            agentParams,
            handler.promptRewrite.prompt,
            myMessage.messageHTML,
          );
          if (!rewritedPost) continue;
          myMessage.messageHTML = rewritedPost;
          myMessage.rewriteWithAI = true;
        }

        await publicatePost({
          account: this.TGaccount,
          client: this.client, 
          myMessage, 
          targetChannelId: handler.targetChannel.id, 
          delay: handler.targetChannel.settings.delay
        });
      }      
    } catch (error) {
      if (error instanceof Error) throw Error(`Ошибка в messageProccessAlongChains: ${error.message}`)
        else throw Error(`Неизвестная ошибка в messageProccessAlongChains: ${error}`)
    }

  }
}
