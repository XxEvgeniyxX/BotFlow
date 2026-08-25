import { ServerTypes as ST } from "@botflow/shared/src/ServerTypes.js";
import BaseStorage from "@storage/BaseStorage.js";
import type { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes.js";
import { Logger } from "@scripts/utils/Logger.js"

const Logger_1 = new Logger()

/**
 * Абстрактный базовый класс для сервисов
 */
export default abstract class BaseService<T extends EntitiesTypes.Entities> {
  abstract storage: InstanceType<typeof BaseStorage>;

  static generateNewId() {
    const id = Number(`${Date.now()}${Math.floor(Math.random() * 1000)}`);
    return id;
  }
  static defaultCatch = (error: unknown) => {
    if (error instanceof Error)
      return new ST.ErrorResponce({ error: error.message, status: 500 });
    else {
      Logger_1.error(`неизвестная ошибка в BaseService: ${error}`);
      return new ST.ErrorResponce({
        error: "неизвестная ошибка в BaseService",
        status: 500,
      });
    }
  };

  getById(id: number) {
    return this.storage.getById(id) as ST.ErrorResponce | ST.SuccessResponce<T>;
  }
  getAll() {
    return this.storage.getAll() as ST.ErrorResponce | ST.SuccessResponce<T[]>;
  }
  abstract update(
    id: number,
    updatedData: Partial<EntitiesTypes.Entities>,
  ): ST.ErrorResponce | ST.SuccessResponce<T>;
  abstract create(
    prop: Partial<EntitiesTypes.Entities>,
    ...args: any[]
  ): ST.ErrorResponce | ST.SuccessResponce<T>;
  abstract delete(...args: any): ST.ErrorResponce | ST.SuccessResponce<null>;
}
