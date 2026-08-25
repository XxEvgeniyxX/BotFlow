import Bot from "./Bot.js";
import { botService } from "@service/Services.js";
import type TelegramAccount from "@scripts/telegram/TelegramAccount.js";
import { Logger } from "@scripts/utils/Logger.js"
import { ServerTypes as ST } from "@botflow/shared/src/ServerTypes.js";

const Logger_1 = new Logger()

class BotsManager {
  constructor(public bots: Map<string, Bot> = new Map()) {
    // экземпляры класса Bot, key = connectionId
  }
  /**
   * Метод для создания нового бота при его отсутствии
   * @param TGaccount
   * @returns
   */
  async _addNewBot(TGaccount: TelegramAccount) {
    const userInfo = TGaccount.userInfo;
    if (!userInfo)
      return new ST.ErrorResponce({
        error: "У TelegramAccount отсутствует userInfo",
      });
    if (!TGaccount.connectionId)
      return new ST.ErrorResponce({ error: "TelegramAccount не подключен" });

    const BotProps = {
      botName: userInfo.firstName,
      botDescription: `Бот аккаунта ${userInfo.firstName}, создан: ${new Date().toLocaleString()}`,
      tgUserId: userInfo.id,
      tgUsername: userInfo.username,
      phoneNumber: userInfo.phone,
      tgFirstName: userInfo.firstName,
      tgLastNameL: userInfo.lastName,
      userApiId: TGaccount.apiId,
    };

    const responce = botService.create(BotProps);
    if (responce.className === "ErrorResponce") return responce;

    const bot = responce.data;
    const newBot = new Bot(TGaccount, bot);

    this.bots.set(TGaccount.connectionId, newBot);
    TGaccount.botId = bot.id
    await newBot.launchBot();
    return new ST.SuccessResponce({ data: bot.id, status: 201 });
  }

  /**
   * Метод для запуска бота в уже запущенном аккаунте. Хранит запущенных ботов по id-ключу подключения телеграм аккаунта
   * @param TGaccount
   * @returns возвращает botId запущенного бота
   */
  async launchBot(TGaccount: TelegramAccount) {
    const responce = botService.getBotByApiId(TGaccount.apiId);
    if (responce.status === 404) return await this._addNewBot(TGaccount); //
    if (responce.className === "ErrorResponce") return responce;
    if (!TGaccount.connectionId)
      return new ST.ErrorResponce({ error: "TelegramAccount не подключен" });

    const bot = responce.data;
    const fullBotResponce = botService.getFullBotById(bot.id);
    if (fullBotResponce.className === "ErrorResponce") return fullBotResponce;
    const fullBot = fullBotResponce.data;

    const currenBot = this.bots.get(TGaccount.connectionId);
    if (currenBot) {
      await currenBot.launchBot();
      return new ST.SuccessResponce({ data: bot.id, status: 200 });
    }

    const newBot = new Bot(TGaccount, fullBot);

    this.bots.set(TGaccount.connectionId, newBot);
    await newBot.launchBot();
    return new ST.SuccessResponce({ data: bot.id, status: 200 });
  }

  stopBot(connectionId: string | null) {
    if (!connectionId) return new ST.ErrorResponce({error: "не указан connectionId"})

    const bot = this.bots.get(connectionId)
    if (!bot) return new ST.ErrorResponce({error: "Нет бота с данным connectionId"})

    bot.stopBot()
    this.bots.delete(connectionId)
    return new ST.SuccessResponce({data: null, status: 200})
  }
}
export default new BotsManager();
