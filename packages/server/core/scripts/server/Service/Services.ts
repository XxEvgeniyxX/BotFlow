import BaseService from "./BaseService.js";
import { botStorage, sourceChannelStorage, targetChannelStorage, promptStorage, schemeStorage, chainStorage, accountDataStorage, parsedChannelsDataStorage } from "../Storage/Storages.js";
import { ServerTypes as ST } from "@botflow/shared/src/ServerTypes.js";
import type { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes.js";

class BotService extends BaseService<EntitiesTypes.StorageBot> {
  storage = botStorage;

  /**
   * Метод для получения имен всех ботов
   * @returns
   */
  getAllNames() {
    const storageResponce = this.storage.getAll();
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const result = storageResponce.data.map((bot) => ({
      name: bot.bot_info.name,
      id: bot.id,
    }));
    return new ST.SuccessResponce({ data: result, status: 200 });
  }
  /**
   * Метод для получения по Id бота содержащего полную структуру схем-цепочек
   * @param botId
   * @returns
   */
  getFullBotById(botId: number) {
    const storageResponce = this.storage.getById(botId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    try {
      const schemes = storageResponce.data.schemesId.map((schemeId) => {
        const getSchemeResponce = schemeService.getFullSchemeById(schemeId);
        if (getSchemeResponce.className === "ErrorResponce")
          throw Error("Ошибка при чтении схемы");
        return getSchemeResponce.data;
      });

      const result: EntitiesTypes.FullBot = { ...storageResponce.data, schemes };
      return new ST.SuccessResponce({ data: result, status: 200 });
    } catch (error) {
      return BaseService.defaultCatch(error);
    }
  }
  /**
   * Метод для получения бота по apiId Telegram аккаунта, который к нему привязан
   * @param apiId
   * @returns
   */
  getBotByApiId(apiId: number) {
    const storageResponce = this.storage.getAll();
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const result = storageResponce.data.find(
      (bot) => bot.credentials.telegram.api_id == apiId,
    );
    if (!result)
      return new ST.ErrorResponce({
        error: "нет бота с данным apiId",
        status: 404,
      });
    return new ST.SuccessResponce({ data: result, status: 200 });
  }
  /**
   * Метод для добавления значения в свойство бота представленное number[]
   * @param botId - Id изменяемого бота
   * @param elementId - Добавляемое значение(ID)
   * @param elementType - Имя свойства, которое необходимо дополнить
   * @returns
   */
  addElementId(
    botId: number,
    elementId: number,
    elementType:
      | "source_channels"
      | "target_channels"
      | "ai_prompts"
      | "schemesId"
      | "parsedChannelIds",
  ) {
    const storageResponce = this.storage.getById(botId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    if (storageResponce.data[elementType].includes(elementId)) 
      return new ST.ErrorResponce({error: "Добавляемое значение уже существует", status: 409})

    const currentProp = storageResponce.data[elementType];

    currentProp.push(elementId);
    return this.storage.update(botId, { [elementType]: currentProp });
  }
  /**
   * Метод аналогичен addElementId, но предназначен для удаления значения
   * @param botId - Id изменяемого бота
   * @param elementId - Удаляемое значение(ID)
   * @param elementType - Имя свойства, которое необходимо изменить
   * @returns
   */
  deleteElementId(
    botId: number,
    elementId: number,
    elementType:
      | "source_channels"
      | "target_channels"
      | "ai_prompts"
      | "schemesId"
      | "parsedChannelIds",
  ) {
    const storageResponce = this.storage.getById(botId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const currentProp = storageResponce.data[elementType];
    if (!currentProp.includes(elementId))
      return new ST.ErrorResponce({
        status: 404,
        error: "Не найдено",
      });

    currentProp.splice(
      currentProp.findIndex((id) => id === elementId),
      1,
    );

    return this.storage.update(botId, { [elementType]: currentProp });
  }
  /**
   * Метод аналогичен deleteElementId, но используется для удаления значения из всех ботов, к примеру при удалении канала-источника его Id удаляется из всех ботов
   * @param elementId - Удаляемый элемент
   * @param elementType - Имя удаляемого свойства
   * @returns
   */
  deleteInAllBots(
    elementId: number,
    elementType:
      | "source_channels"
      | "target_channels"
      | "ai_prompts"
      | "schemesId"
      | "parsedChannelIds",
  ) {
    const storageResponce = this.storage.getAll();
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const bots = storageResponce.data.map((bot) => {
      if (!bot[elementType].includes(elementId)) return bot;

      bot[elementType] = bot[elementType].filter((id) => id !== elementId);
      return bot;
    });
    return this.storage.updateAll(bots);
  }

  create(props: any) {
    const bot = {
      id: props?.botId || BaseService.generateNewId(),
      bot_info: {
        name: props?.botName || "Новый бот",
        description: props?.botDescription || "Описание",
        created_at: Date.now(),
      },
      user_info: {
        telegram_user_id: props?.tgUserId || null,
        telegram_username: props?.tgUsername || null,
        phone_number: props?.phoneNumber || null,
        first_name: props?.tgFirstName || null,
        last_name: props?.tgLastName || null,
      },
      credentials: {
        telegram: {
          user_session: props?.userSession || null,
          api_id: props?.userApiId || null,
          api_hash: props?.userApiHash || null,
        },
        openai: {
          api_key: props?.openaiApiKey || null,
          default_model: props?.openaiModel || null,
        },
      },
      system: {
        status: "",
        last_activity: "",
      },
      source_channels: props?.source_channels || [],
      target_channels: props?.target_channels || [],
      ai_prompts: props?.ai_prompts || [],
      schemesId: props?.schemesId || [],
      parsedChannelIds: [],
    };
    return this.storage.create(bot);
  }
  update(botId: number, updatedData: Partial<EntitiesTypes.StorageBot>) {
    const responce = this.storage.update(botId, updatedData);
    if(responce.className === "ErrorResponce") return responce

    return this.getFullBotById(botId)
  }

  delete(botId: number) {
    const storageResponce = this.storage.getById(botId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;
    const schemesId = storageResponce.data.schemesId;

    const botDeleteResponce = this.storage.delete(botId);
    if (botDeleteResponce.className === "ErrorResponce")
      return botDeleteResponce;

    schemesId.forEach((id) => schemeService.delete(id));
    return botDeleteResponce;
  }
}
class SchemeService extends BaseService<EntitiesTypes.Scheme> {
  storage = schemeStorage;
  /**
   * Метод для получения схемы содержащей объекты цепочек(Chains)
   * @param schemeId
   * @returns
   */
  getFullSchemeById(schemeId: number) {
    const storageResponce = this.storage.getById(schemeId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    try {
      const chains = storageResponce.data.chainsId.map((chainId) => {
        const getChainResponce = chainService.getById(chainId);
        if (getChainResponce.className === "ErrorResponce")
          throw Error("Ошибка при чтении цепочки");
        return getChainResponce.data as EntitiesTypes.Chain;
      });
      const result: EntitiesTypes.FullScheme = { ...storageResponce.data, chains };

      return new ST.SuccessResponce({ data: result, status: 200 });
    } catch (error) {
      return BaseService.defaultCatch(error);
    }
  }
  /**
   * Метод обновляет значение targetChannelId у схемы(Scheme) и всех цепочек(Chain) привязанных к ней
   * @param schemeId
   * @param targetChannelId
   * @returns
   */
  setTargetChannel(schemeId: number, targetChannelId: number) {
    const storageResponce = this.storage.getById(schemeId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const updateSchemeResponce = this.storage.update(schemeId, {
      targetChannelId,
    });
    if (updateSchemeResponce.className === "ErrorResponce")
      return updateSchemeResponce;

    const chainsId = storageResponce.data.chainsId;
    if (chainsId.length === 0) return updateSchemeResponce;

    const updateChainResponce = chainService.onTargetChannelSet(
      chainsId,
      targetChannelId,
    );
    if (updateChainResponce.className === "ErrorResponce")
      return updateChainResponce as ST.ErrorResponce;

    return updateSchemeResponce;
  }

  update(schemeId: number, updatedData: Partial<EntitiesTypes.Scheme>) {
    if (updatedData.targetChannelId) {
      const setTCH_Responce = this.setTargetChannel(
        schemeId,
        updatedData.targetChannelId,
      );
      if (setTCH_Responce.className === "ErrorResponce") return setTCH_Responce;
    }

    const updateSchemeResponce = this.storage.update(schemeId, updatedData);
    return updateSchemeResponce;
  }
  /**
   * Метод отчищает значения targetChannelId у всех цепочек
   * @param channelId - targetChannelId
   * @returns
   */
  onTargetChannelDelete(channelId: number) {
    const storageResponce = this.storage.getAll();
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const updatedData = storageResponce.data.map((elem) =>
      elem.targetChannelId === channelId
        ? { ...elem, targetChannelId: null }
        : elem,
    );
    return this.storage.updateAll(updatedData);
  }
  /**
   * Метод добавляет chainId к схеме
   * @param chainId
   * @param schemeId
   * @returns
   */
  addChainId(chainId: number, schemeId: number) {
    const storageResponce = this.storage.getById(schemeId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const result = [...storageResponce.data.chainsId, chainId];
    const updateSchemeResponce = this.storage.update(schemeId, {
      chainsId: result,
    });
    return updateSchemeResponce;
  }
  /**
   * Метод для удаления Id цепочки из схемы. Должен использоваться при удалении цепочки, так-как одна цепочка привязана только к одной схеме
   * @param chainId
   * @returns
   */
  onChainDelete(chainId: number) {
    const storageResponce = this.storage.getAll();
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const index = storageResponce.data.findIndex((scheme) =>
      scheme.chainsId.includes(chainId),
    );
    if (!storageResponce.data[index])
      return new ST.SuccessResponce({ data: null, status: 200 });

    const schemeId = storageResponce.data[index].id;
    const updatedChainsId = storageResponce.data[index].chainsId.filter(
      (id) => id !== chainId,
    );

    const updateSchemeResponce = this.storage.update(schemeId, {
      chainsId: updatedChainsId,
    });
    if (updateSchemeResponce.className === "ErrorResponce")
      return updateSchemeResponce;
    return new ST.SuccessResponce({ data: null, status: 200 });
  }

  create(prop: Partial<EntitiesTypes.Scheme>, botId: number) {
    const newScheme = {
      id: prop?.id || BaseService.generateNewId(),
      name: prop?.name || "Новая схема",
      endChannelName: prop?.endChannelName || "",
      targetChannelId: prop?.targetChannelId || null,
      chainsId: prop?.chainsId || [],
    };
    const createSchemeResponce = this.storage.create(newScheme);
    if (createSchemeResponce.className === "ErrorResponce")
      return createSchemeResponce;

    const updateBotResponce = botService.addElementId(
      botId,
      newScheme.id,
      "schemesId",
    );
    if (updateBotResponce.className === "ErrorResponce")
      return updateBotResponce;

    return createSchemeResponce;
  }

  delete(schemeId: number) {
    const storageResponce = this.storage.getById(schemeId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const deleteSchemeResponce = this.storage.delete(schemeId);
    if (deleteSchemeResponce.className === "ErrorResponce")
      return deleteSchemeResponce;

    const updateBotResponce = botService.deleteInAllBots(schemeId, "schemesId");
    if (updateBotResponce.className === "ErrorResponce")
      return updateBotResponce;

    const chainsId = storageResponce.data.chainsId;
    chainsId.forEach((id) => chainService.delete(id));

    return deleteSchemeResponce;
  }
}
class ChainService extends BaseService<EntitiesTypes.Chain> {
  storage = chainStorage;
  /**
   * Метод для задания sourceChannelId в цепочке
   * @param chainId
   * @param channelId
   * @returns
   */
  setSourceChannel(chainId: number, channelId: number) {
    const storageResponce = this.storage.getById(chainId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    return this.storage.update(chainId, { sourceChannelId: channelId });
  }

  /**
   * Метод для удаления Id канал-источника из всех цепочек. Используется при удалении канала-источника
   * @param channelId
   * @returns
   */
  onSourceChannelDelete(channelId: number) {
    const storageResponce = this.storage.getAll();
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const updatedData = storageResponce.data.map((elem) =>
      elem.sourceChannelId === channelId
        ? { ...elem, sourceChannelId: null }
        : elem,
    );
    return this.storage.updateAll(updatedData);
  }
  /**
   * Метод для удаления Id канал-приемника из всех цепочек. Используется при удалении канала-приемника
   * @param channelId
   * @returns
   */
  onTargetChannelDelete(channelId: number) {
    const storageResponce = this.storage.getAll();
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const updatedData = storageResponce.data.map((chain) =>
      chain.targetChannelId === channelId
        ? { ...chain, targetChannelId: null }
        : chain,
    );
    return this.storage.updateAll(updatedData);
  }
  /**
   * Метод для удаления Id промпта из всех цепочек. Используется при удалении промпта
   * @param promptId
   * @returns
   */
  onPromptDelete(promptId: number) {
    const storageResponce = this.storage.getAll();
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const updatedData = storageResponce.data.map((chain) => {
      if (chain.promptFilterId === promptId)
        return { ...chain, promptFilterId: null };
      if (chain.promptRewriteId === promptId)
        return { ...chain, promptRewriteId: null };
      return chain;
    });
    return this.storage.updateAll(updatedData);
  }
  /**
   * Метод для задания Id канала-приемника выбранной группе цепочек. Используется при назначении канал-приемника к схеме
   * @param chainsId - массив Id цепочек
   * @param channelId
   * @returns
   */
  onTargetChannelSet(chainsId: number[], channelId: number) {
    const storageResponce = this.storage.getAll();
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const updatedData = storageResponce.data.map((chain) =>
      chainsId.includes(chain.id)
        ? { ...chain, targetChannelId: channelId }
        : chain,
    );
    return this.storage.updateAll(updatedData);
  }

  create(prop: Partial<EntitiesTypes.Chain>, schemeId: number) {
    const newChain = {
      id: prop?.id || BaseService.generateNewId(),
      sourceChannelId: prop?.sourceChannelId || null,
      promptFilterId: prop?.promptFilterId || null,
      promptRewriteId: prop?.promptRewriteId || null,
      targetChannelId: prop?.targetChannelId || null,
    };
    const createChainResponce = this.storage.create(newChain);
    if (createChainResponce.className === "ErrorResponce")
      return createChainResponce;

    const updateSchemeResponce = schemeService.addChainId(
      newChain.id,
      schemeId,
    );
    if (updateSchemeResponce.className === "ErrorResponce")
      return updateSchemeResponce;

    return createChainResponce;
  }
  update(chainId: number, updatedData: Partial<EntitiesTypes.Chain>) {
    return this.storage.update(chainId, updatedData);
  }
  delete(chainId: number) {
    const chainDeleteResponce = this.storage.delete(chainId);
    if (chainDeleteResponce.className === "ErrorResponce")
      return chainDeleteResponce;

    const schemeUpdateResponce = schemeService.onChainDelete(chainId);
    if (schemeUpdateResponce.className === "ErrorResponce")
      return schemeUpdateResponce;

    return chainDeleteResponce;
  }
}
class PromptService extends BaseService<EntitiesTypes.Prompt> {
  storage = promptStorage;
  create(
    prop: Partial<EntitiesTypes.Prompt> & {
      name: string;
      prompt: string;
      type: EntitiesTypes.PromptTypes;
    },
  ) {
    const newPrompt = {
      id: prop?.id || BaseService.generateNewId(),
      name: prop.name,
      prompt: prop.prompt,
      type: prop.type,
      empty: prop?.empty || false,
    };
    return this.storage.create(newPrompt);
  }
  update(promptId: number, updatedData: Partial<EntitiesTypes.Prompt>) {
    return this.storage.update(promptId, updatedData);
  }
  delete(promptId: number) {
    const storageResponce = this.storage.getById(promptId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const deletePromptResponce = this.storage.delete(promptId);
    if (deletePromptResponce.className === "ErrorResponce")
      return deletePromptResponce;

    const updateChainsPesponce = chainService.onPromptDelete(promptId);
    if (updateChainsPesponce.className === "ErrorResponce")
      return updateChainsPesponce;

    return deletePromptResponce;
  }
}
class SourceChannelService extends BaseService<EntitiesTypes.SourceChannel> {
  storage = sourceChannelStorage;

  delete(id: number) {
    const deleteChannelResponce = this.storage.delete(id);
    if (deleteChannelResponce.className === "ErrorResponce")
      return deleteChannelResponce;

    const updateChainResponce = chainService.onSourceChannelDelete(id);
    if (updateChainResponce.className === "ErrorResponce")
      return updateChainResponce;

    return deleteChannelResponce;
  }
  update(channelId: number, updatedData: Partial<EntitiesTypes.SourceChannel>) {
    return this.storage.update(channelId, updatedData);
  }
  create(
    prop: Pick<EntitiesTypes.SourceChannel, "id" | "settings"> &
      Partial<Omit<EntitiesTypes.SourceChannel, "id" | "settings">>,
  ) {
    const newChannel = {
      id: prop.id,
      username: prop.username || "@new_channel",
      title: prop.title || "Новый канал",
      settings: prop.settings,
    };
    return this.storage.create(newChannel);
  }
}
class TargetChannelService extends BaseService<EntitiesTypes.TargetChannel> {
  storage = targetChannelStorage;

  delete(id: number) {
    const deleteChannelResponce = this.storage.delete(id);
    if (deleteChannelResponce.className === "ErrorResponce")
      return deleteChannelResponce;

    const updateSchemeResponce = schemeService.onTargetChannelDelete(id);
    if (updateSchemeResponce.className === "ErrorResponce")
      return updateSchemeResponce;

    const updateChainResponce = chainService.onTargetChannelDelete(id);
    if (updateChainResponce.className === "ErrorResponce")
      return updateChainResponce;

    return deleteChannelResponce;
  }
  update(channelId: number, updatedData: Partial<EntitiesTypes.TargetChannel>) {
    return this.storage.update(channelId, updatedData);
  }
  create(
    prop: Pick<EntitiesTypes.TargetChannel, "id" | "settings"> &
      Partial<Omit<EntitiesTypes.TargetChannel, "id" | "settings">>,
  ) {
    const newChannel = {
      id: prop.id,
      username: prop.username || "@new_channel",
      title: prop.title || "Новый канал",
      settings: prop.settings,
    };
    return this.storage.create(newChannel);
  }
}
class AccountDataService extends BaseService<EntitiesTypes.AccountData> {
  storage = accountDataStorage;

  /**
   * Метод для сохранения сессии по apiId аккаунта
   * @param session
   * @param aipId
   * @returns
   */
  saveSession(session: string, aipId: number) {
    const storageResponce = this.storage.getById(aipId);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    const updateResponce = this.storage.update(aipId, { session });
    return updateResponce;
  }
  async getAccountStatus(apiId: number) {
    const { default: accountManager } =
      await import("../../telegram/AccountsManager.js");
    const responce = accountManager.accounts.get(apiId);
    if (!responce)
      return new ST.ErrorResponce({ error: "Не найден аккаунт", status: 404 });

    return new ST.SuccessResponce({
      data: { status: responce.status },
      status: 200,
    });
  }
  create(account: Omit<EntitiesTypes.AccountData, "id">) {
    const newAccaunt = {
      id: account.apiId,
      apiId: account.apiId,
      apiHash: account.apiHash,
      session: account.session,
      userInfo: account.userInfo,
      botId: account.botId,
    };
    const storageResponce = this.storage.create(newAccaunt);
    return storageResponce;
  }
  /**
   * Полное удаление данных об аккаунте
   * @param apiId
   * @returns
   */
  delete(id: number) {
    const getAccountResponce = this.storage.getById(id);
    if (getAccountResponce.className === "ErrorResponce")
      return getAccountResponce;

    const getBotResponce = botService.getById(getAccountResponce.data.botId);
    if (getBotResponce.className === "ErrorResponce") return getBotResponce;

    const delBotResponce = botService.delete(getBotResponce.data.id);
    if (delBotResponce.className === "ErrorResponce") return delBotResponce;

    return this.storage.delete(id);
  }
  update(accountId: number, updatedData: Partial<EntitiesTypes.AccountData>) {
    return this.storage.update(accountId, updatedData);
  }
  /**
   * Удаление данных аккаунта только из хранилища аккаунтов. Используется при поломки сессии телеграма
   * @param apiId
   * @returns
   */
  deletePartial(id: number) {
    return this.storage.delete(id);
  }
}
class ParsedChannelService extends BaseService<EntitiesTypes.ParsedChannel> {
  storage = parsedChannelsDataStorage;
  getAllTitles() {
    const responce = this.storage.getAll()
    if (responce.className === "ErrorResponce") return responce

    const ids = responce.data.map(channel => {
      return { title: channel.title, id: channel.id }
    })
    return new ST.SuccessResponce({data: ids, status: 200})
  }
  create(prop: EntitiesTypes.ParsedChannel) {
    return this.storage.create(prop);
  }
  update(channelId: number, updatedData: Partial<EntitiesTypes.ParsedChannel>) {
    return this.storage.update(channelId, updatedData);
  }
  delete(channelId: number, botId: number) {
    const responce1 = botService.deleteElementId(botId, channelId, "parsedChannelIds")
    if (responce1.className === "ErrorResponce") return responce1

    return this.storage.delete(channelId)
  }
}

export const botService = new BotService();
export const schemeService = new SchemeService();
export const chainService = new ChainService();
export const promptService = new PromptService();
export const sourceChannelService = new SourceChannelService();
export const targetChannelService = new TargetChannelService();
export const accountDataService = new AccountDataService();
export const parsedChannelService = new ParsedChannelService();
