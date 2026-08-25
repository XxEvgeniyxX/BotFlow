import BaseController, { sendResponse } from "./BaseController.js";
import { accountDataService, botService, chainService, promptService, schemeService, sourceChannelService, targetChannelService, parsedChannelService } from "@service/Services.js";
import AccountsManager from "@scripts/telegram/AccountsManager.js";
import { getOldChannelProperties } from "@scripts/telegram/helpers/TelegramHelpers.js";
import { getUpdatedChannelProperties } from "@scripts/telegram/helpers/getChannelProperties.js";
import type { ServerTypes as ST } from "@botflow/shared/src/ServerTypes.js";
import type { Response } from "express";
import type { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes.js";

class BotController extends BaseController<EntitiesTypes.StorageBot> {
  service = botService;

  getAllTitles(res?: Response) {
    const responce = this.service.getAllNames();
    return this._sendResponse(responce, res);
  }
  getFullBotById(botId: number, res?: Response) {
    const responce = this.service.getFullBotById(botId);
    return this._sendResponse(responce, res);
  }
  getBotByApiId(apiId: number, res?: Response) {
    const responce = this.service.getBotByApiId(apiId);
    return this._sendResponse(responce, res);
  }
  create(body: any, res: Response) {}
}
class SchemeController extends BaseController<EntitiesTypes.Scheme> {
  service = schemeService;
  create(body: Parameters<typeof schemeService.create>, res?: Response) {
    const responcce = this.service.create(...body);
    return this._sendResponse(responcce, res);
  }
}
class ChainController extends BaseController<EntitiesTypes.Chain> {
  service = chainService;
  create(body: Parameters<typeof chainService.create>, res?: Response) {
    const responcce = this.service.create(...body);
    return this._sendResponse(responcce, res);
  }
}
class PromptController extends BaseController<EntitiesTypes.Prompt> {
  service = promptService;
  create(body: Parameters<typeof promptService.create>, res?: Response) {
    const responce = this.service.create(...body);
    return this._sendResponse(responce, res);
  }
}
class SourceChannelController extends BaseController<EntitiesTypes.SourceChannel> {
  service = sourceChannelService;
  create(body: Parameters<typeof sourceChannelService.create>, res?: Response) {
    const responcce = this.service.create(...body);
    return this._sendResponse(responcce, res);
  }
}

class TargetChannelController extends BaseController<EntitiesTypes.TargetChannel> {
  service = targetChannelService;
  create(body: Parameters<typeof targetChannelService.create>, res?: Response) {
    const responcce = this.service.create(...body);
    return this._sendResponse(responcce, res);
  }
}

class AccountController extends BaseController<EntitiesTypes.AccountData> {
  service = accountDataService;

  async accountAuth(
    accountData: EntitiesTypes.minAccountData,
    reAuth: boolean,
    res: Response,
  ) {
    const authResponce = reAuth
      ? await AccountsManager.reuthorizationAccountQR(accountData)
      : await AccountsManager.authorizateAccauntQR(accountData);
    if (authResponce.className === "ErrorResponce") {
      this._sendResponse(authResponce, res);
      return;
    }
    const result = this.service.getAll();
    this._sendResponse(result, res);
  }

  async accountLogIn(apiId: number, res: Response) {
    const responce = await AccountsManager.logInAccaunt(apiId);
    this._sendResponse(responce, res);
  }

  async accountLogOut(apiId: number, res: Response) {
    const responce = await AccountsManager.logOutAccount(apiId);
    this._sendResponse(responce, res);
  }

  async getAccountStatus(apiId: number, res: Response) {
    const responce = await this.service.getAccountStatus(apiId);
    this._sendResponse(responce, res);
  }

  getAllTitles(res?: Response) {
    const responce = this.service.getAll();
    return this._sendResponse(responce, res);
  }
  async deleteAccount(apiId: number, res?: Response) {
    const responce = await AccountsManager.deleteAccount(apiId);
    this._sendResponse(responce, res);
  }
  /**
   * Используй deleteAccount
   * @param id
   * @param res
   * @returns
   */
  delete(id: number, res?: Response): void {
    return;
  }
  create(body: Parameters<typeof accountDataService.create>, res?: Response) {
    const responcce = this.service.create(...body);
    return this._sendResponse(responcce, res);
  }
}
class ParsedChannelController extends BaseController<EntitiesTypes.ParsedChannel>{
  service = parsedChannelService;

  getAllTitles(res?: Response) {
    const responce = this.service.getAllTitles()
    return this._sendResponse(responce, res)
  }
  deleteCustom(channelId: number, botId: number, res?: Response): void | ST.ServerResponce {
    const responce = this.service.delete(channelId, botId)
    return this._sendResponse(responce, res)
  }
  create(body: any, res: Response) {
  }
}
class HelpersController {
  _sendResponse(
    serviceResponce: ST.ServerResponce,
    clientResponce?: Response,
  ): ST.ServerResponce | void {
    return sendResponse(serviceResponce, clientResponce);
  }

  async getUpdatedChannelProperties(
    channelId: number,
    botId: number,
    res: Response,
  ) {
    const responce = await getUpdatedChannelProperties(channelId, botId);
    return this._sendResponse(responce, res);
  }

  getOldChannelProperties(
    channelId: number,
    res: Response,
  ) {
    const responce = getOldChannelProperties(channelId);
    return this._sendResponse(responce, res);
  }
}

export const botController = new BotController();
export const schemeController = new SchemeController();
export const chainController = new ChainController();
export const promptController = new PromptController();
export const sourceChannelController = new SourceChannelController();
export const targetChannelController = new TargetChannelController();
export const accountController = new AccountController();
export const helpersController = new HelpersController();
export const parsedChannelController = new ParsedChannelController();
