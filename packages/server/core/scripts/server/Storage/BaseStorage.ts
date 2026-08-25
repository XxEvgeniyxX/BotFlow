import fs from "fs";
import path from "path";
import { Logger } from "@scripts/utils/Logger.js"
import type { EntitiesTypes } from "@botflow/shared/src/EntitiesTypes.js";
import { ServerTypes as ST } from "@botflow/shared/src/ServerTypes.js";

const Logger_1 = new Logger()

const paths = {
  bots: path.join(process.cwd(), "core", "database", "entities", "bots.json"),
  source_channels: path.join(
    process.cwd(),
    "core",
    "database",
    "entities",
    "sourceChannels.json",
  ),
  target_channels: path.join(
    process.cwd(),
    "core",
    "database",
    "entities",
    "targetChannels.json",
  ),
  prompts: path.join(
    process.cwd(),
    "core",
    "database",
    "entities",
    "prompts.json",
  ),
  schemes: path.join(
    process.cwd(),
    "core",
    "database",
    "entities",
    "schemes.json",
  ),
  chains: path.join(
    process.cwd(),
    "core",
    "database",
    "entities",
    "chains.json",
  ),
  accountData: path.join(
    process.cwd(),
    "core",
    "database",
    "entities",
    "accountData.json",
  ),
  parsedChannels: path.join(
    process.cwd(),
    "core",
    "database",
    "entities",
    "parsedChannels.json",
  ),
};

export default abstract class BaseStorage<T extends ST.EntityNames> {
  static defaultCatch = (error: unknown) => {
    if (error instanceof Error)
      return new ST.ErrorResponce({ error: error.message, status: 500 });
    else {
      Logger_1.error(`неизвестная ошибка в BaseStorage: ${error}`);
      return new ST.ErrorResponce({
        error: "неизвестная ошибка в BaseStorage",
        status: 500,
      });
    }
  };
  public dataType: T;
  public dataBasePath: string;
  public cache: ST.EntityTypeMap[T][] | null;
  constructor(dataType: T) {
    this.dataType = dataType;
    this.dataBasePath = paths[dataType];
    this.cache = null;
  }

  _getData(): ST.EntityTypeMap[T][] {
    if (this.cache) return this.cache;

    const rawData = fs.readFileSync(this.dataBasePath, "utf-8");
    const parseData = JSON.parse(rawData);
    if (!parseData[this.dataType]) return [];

    this.cache = parseData[this.dataType];
    return parseData[this.dataType];
  }
  _saveData(data: ST.EntityTypeMap[T][]) {
    this.cache = data;
    const dataToSave = { [this.dataType]: data };
    fs.writeFileSync(this.dataBasePath, JSON.stringify(dataToSave, null, 2));
  }

  getById(id: EntitiesTypes.channelId) {
    try {
      const data = this._getData();
      const item = data.find((item) => item.id === id);

      if (!item)
        return new ST.ErrorResponce({
          error: "getById Не найден объект (в Storage)",
          status: 404,
        });
      return new ST.SuccessResponce({ data: item, status: 200 });
    } catch (error) {
      return BaseStorage.defaultCatch(error);
    }
  }
  getAll() {
    try {
      const data = this._getData()
      return new ST.SuccessResponce({ data: data, status: 200 });
    } catch (error) {
      return BaseStorage.defaultCatch(error);
    }
  }
  create(newItem: ST.EntityTypeMap[T]) {
    try {
      const data = this._getData();

      if (data.find((item) => item.id === newItem.id)) {
        return new ST.ErrorResponce({
          error: "создаваемы объект уже существует (в Storage)",
          status: 409,
        });
      }

      data.push(newItem);
      this._saveData(data);
      return new ST.SuccessResponce({ data: newItem, status: 201 });
    } catch (error) {
      return BaseStorage.defaultCatch(error);
    }
  }
  update(id: number, updates: Partial<ST.EntityTypeMap[T]>) {
    try {
      const data = this._getData();
      const index = data.findIndex((item) => item.id === id);
      const current = data[index];

      if (index === -1 || !current) {
        return new ST.ErrorResponce({
          error: "Обновляемый объект не найден (в Storage)",
          status: 404,
        });
      }

      data[index] = {
        ...current,
        ...updates,
      };

      this._saveData(data);
      return new ST.SuccessResponce({
        data: data[index],
        status: 200,
      });
    } catch (error) {
      return BaseStorage.defaultCatch(error);
    }
  }
  delete(id: number) {
    try {
      const data = this._getData();
      const updatedData = data.filter((item) => item.id !== id);

      this._saveData(updatedData);
      return new ST.SuccessResponce({ data: null, status: 204 });
    } catch (error) {
      return BaseStorage.defaultCatch(error);
    }
  }

  updateAll(data: ST.EntityTypeMap[T][]) {
    try {
      this._saveData(data);
      return new ST.SuccessResponce({ data: data, status: 200 });
    } catch (error) {
      return BaseStorage.defaultCatch(error);
    }
  }
}
