import { accountDataService, botService, chainService, parsedChannelService, promptService, schemeService, sourceChannelService, targetChannelService } from "../Service/Services.js";
import type { Response } from "express";
import type { ServerTypes as ST } from "@botflow/shared/src/ServerTypes.js";
import type { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes.js";
import type BaseService from "@service/BaseService.js";

const services = {
  "Types.Scheme": schemeService,
  Chain: chainService,
  SourceChannel: sourceChannelService,
  TargetChannel: targetChannelService,
  Prompt: promptService,
  StorageBot: botService,
  AccountData: accountDataService,
  ParsedChannel: parsedChannelService,
} as const;

export function sendResponse(
  serviceResponce: ST.ServerResponce,
  clientResponce?: Response,
): ST.ServerResponce | void {
  if (!clientResponce) return serviceResponce;

  const result: Partial<ST.ServerResponce> = { ...serviceResponce };
  delete result.status;

  if (result.className === "SuccessResponce")
    clientResponce.status(serviceResponce.status || 200).json(result);
  if (result.className === "ErrorResponce")
    clientResponce.status(serviceResponce.status || 500).json(result);
}

export default abstract class BaseController<T extends EntitiesTypes.Entities> {
  abstract service: InstanceType<typeof BaseService> | null;
  static generateNewId() {
    const id = Number(`${Date.now()}${Math.floor(Math.random() * 1000)}`);
    return id;
  }

  _sendResponse(
    serviceResponce: ST.ServerResponce,
    clientResponce?: Response,
  ): ST.ServerResponce | void {
    return sendResponse(serviceResponce, clientResponce);
  }

  getById(id: number, res?: Response) {
    if (!this.service) return;
    const responce = this.service.getById(id);
    return this._sendResponse(responce, res);
  }
  getAllTitles(res?: Response) {
    if (!this.service) return;
    const responce = this.service.getAll();
    return this._sendResponse(responce, res);
  }
  update(id: number, updatedData: Partial<T>, res?: Response) {
    if (!this.service) return;
    const responce = this.service.update(id, updatedData);
    return this._sendResponse(responce, res);
  }
  delete(id: number, res?: Response) {
    if (!this.service) return;
    const responce = this.service.delete(id);
    return this._sendResponse(responce, res);
  }
  /**
  * 
  * @param body - массив аргументов передаваемый в service.create
  * @example
  * router.post("/chains", (req: TR.TRequest<TR.ChainPost>, res) =>
      chainController.create([ req.body, req.body.schemeId ], res),
    );
  */
  abstract create(body: any, res: Response): any;
}
