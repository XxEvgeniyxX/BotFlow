import TelegramAccount from "./TelegramAccount.js";
import { accountDataService } from "@service/Services.js";
import BotsManager from "@scripts/BotScripts/BotsManager.js";
import { ServerTypes as ST } from "@botflow/shared/src/ServerTypes.js";
import type { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes.js";

class TelegramAccountManager {
  public isActive: boolean; // Показывает, запущен ли менеджер аккаунтов
  public accounts: Map<number, TelegramAccount>; // Хранение аккаунтов по apiId
  constructor() {
    this.isActive = false;
    this.accounts = new Map();
    this._initializeManager();
  }
  /**
   * Метод для инициализации менеджера аккаунтов. Заполняет this.accounts аккаунтами, сохраненными в storage
   * @returns
   */
  _initializeManager() {
    const storageResponce = accountDataService.getAll();
    if (storageResponce.className === "ErrorResponce") return;

    for (let accaunt of storageResponce.data) {
      const accauntData = { ...accaunt, status: "OFFLINE" };
      this.accounts.set(accaunt.apiId, new TelegramAccount(accauntData));
    }
    this.isActive = true;
  }

  /**
   * Метод для получения существующих аккаунтов
   * @returns массив TelegramAccount без session и client
   */
  getAccounts() {
    if (this.isActive) {
      const accaunts: Omit<TelegramAccount, "session" | "client">[] = [];
      for (let acc of this.accounts) {
        const obj: Partial<TelegramAccount> = { ...acc[1] };
        delete obj.session;
        delete obj.client;
        accaunts.push(obj as Omit<TelegramAccount, "session" | "client">);
      }

      return new ST.SuccessResponce({ data: accaunts, status: 200 });
    } else
      return new ST.ErrorResponce({
        error: "AccauntManager не запущен",
        status: 500,
      });
  }

  /**
   * Метод для добавления запущенного аккаунта, используется при авторизации
   * @param account
   * @returns
   */
  addAccount(account: TelegramAccount) {
    if (this.accounts.get(account.apiId)) return
    else this.accounts.set(account.apiId, account)
  }

  /**
   * Метод для входа в существующий аккаунт
   * @param apiId
   * @returns
   */
  async logInAccaunt(apiId: number) {
    const accaunt = this.accounts.get(apiId);
    if (!accaunt)
      return new ST.ErrorResponce({ error: "Не найден аккаунт", status: 404 });

    return await accaunt.LogIn();
  }
  /**
   * Метод для выхода из существующего аккаунта
   * @param apiId
   * @returns
   */
  async logOutAccount(apiId: number) {
    const account = this.accounts.get(apiId);
    if (!account)
      return new ST.ErrorResponce({ error: "Не найден аккаунт", status: 404 });

    return await account.LogOut();
  }
  /**
   * Метод запускает авторизацию нового аккаунта по QR, и после запускает бота
   * @param accauntData
   * @returns
   */
  async authorizateAccauntQR(accauntData: EntitiesTypes.minAccountData) {
    const { apiId } = accauntData;
    if (this.accounts.has(apiId))
      // Проверяем не существует ли уже аккаунт с данным apiId
      return new ST.ErrorResponce({
        error: "account with this apiId already exists",
        status: 409,
      });

    const newAccaunt = new TelegramAccount(accauntData);
    const accountAuthorization = await newAccaunt.authorizationWithQR(); //  Авторизация аккаунта
    if (accountAuthorization.className === "ErrorResponce")
      return accountAuthorization;

    // const botCreateResponce = await BotsManager.launchBot(newAccaunt); // Создание и запуск бота
    // if (botCreateResponce.className === "ErrorResponce")
    //   return botCreateResponce;

    const data = {
      apiId: accauntData.apiId,
      apiHash: accauntData.apiHash,
      botId: newAccaunt.botId as number,
      session: accountAuthorization.data.session,
      userInfo: accountAuthorization.data.userInfo,
    };

    const storageResponce = accountDataService.create(data); //  сохранение данных об аккаунте
    if (storageResponce.className === "SuccessResponce")
      this.addAccount(newAccaunt)
    return new ST.SuccessResponce({ data: null, status: 201 });
  }
  /**
   * Метод для повторной авторизации сломанного клиента, автоматически вызывает частичное удаление
   * @param accountData
   * @returns
   */
  async reuthorizationAccountQR(accountData: EntitiesTypes.minAccountData) {
    const { apiId } = accountData;
    const account = this.accounts.get(apiId);
    if (!account)
      return new ST.ErrorResponce({ error: "Не найден аккаунт", status: 404 });

    const logOutResponce = await account.LogOut(); //  Разлогинивание аккаунта
    if (logOutResponce.className === "ErrorResponce") return logOutResponce;

    const newAccaunt = new TelegramAccount(accountData);
    const accountAuthorization = await newAccaunt.authorizationWithQR(); //  Авторизация аккаунта
    if (accountAuthorization.className === "ErrorResponce")
      return accountAuthorization;

    const botCreateResponce = await BotsManager.launchBot(newAccaunt); // Создание и запуск бота
    if (botCreateResponce.className === "ErrorResponce")
      return botCreateResponce;

    const delResponce = accountDataService.deletePartial(accountData.apiId); //  Частичное удаление старых данных аккаунта
    if (delResponce.className === "ErrorResponce") return delResponce;

    const data = {
      apiId: accountData.apiId,
      apiHash: accountData.apiHash,
      botId: botCreateResponce.data,
      session: accountAuthorization.data.session,
      userInfo: accountAuthorization.data.userInfo,
    };
    const storageResponce = accountDataService.create(data); //  сохранение данных об аккаунте
    if (storageResponce.className === "SuccessResponce")
      this.accounts.set(apiId, newAccaunt);
    return new ST.SuccessResponce({ data: null, status: 201 });
  }
  /**
   * Метод для удаления аккаунта.
   * @param id
   * @returns
   */
  async deleteAccount(id: number) {
    const accountData = accountDataService.getById(id);
    if (accountData.className === "ErrorResponce") return accountData;

    const account = this.accounts.get(accountData.data.apiId);
    if (!account)
      return new ST.ErrorResponce({ error: "Не найден аккаунт", status: 404 });

    const logOutResponce = await account.LogOut(); //  Разлогинивание аккаунта
    if (logOutResponce.className === "ErrorResponce") return logOutResponce;

    const storageResponce = accountDataService.delete(id);
    if (storageResponce.className === "ErrorResponce") return storageResponce;

    this.accounts.delete(account.apiId);
    return new ST.SuccessResponce({ data: null, status: 204 });
  }
}
export default new TelegramAccountManager();
