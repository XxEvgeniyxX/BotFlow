import type { EntitiesTypes } from "./EntitiesTypes.js";
export namespace ServerTypes {
  export type EntityNames =
    | "bots"
    | "source_channels"
    | "target_channels"
    | "prompts"
    | "schemes"
    | "chains"
    | "accountData"
    | "parsedChannels";
  export type EntityTypeMap = {
    bots: EntitiesTypes.StorageBot;
    source_channels: EntitiesTypes.SourceChannel;
    target_channels: EntitiesTypes.TargetChannel;
    prompts: EntitiesTypes.Prompt;
    schemes: EntitiesTypes.Scheme;
    chains: EntitiesTypes.Chain;
    accountData: EntitiesTypes.AccountData;
    parsedChannels: EntitiesTypes.ParsedChannel;
  };

  // Описания типов ответов, которые возвращают функции серверных скриптов
  abstract class BaseResponce {
    abstract className: ResponceTypes;
    constructor(public status?: number) {}
  }
  export class ErrorResponce extends BaseResponce {
    className = "ErrorResponce" as const;
    public error: string;
    constructor(args: { error: string; status?: number }) {
      super(args.status);
      this.error = args.error;
    }
  }
  export class SuccessResponce<T> extends BaseResponce {
    className = "SuccessResponce" as const;
    public data: T;
    constructor(args: { data: T; status?: number }) {
      super(args.status);
      this.data = args.data;
    }
  }
  export type ServerResponce = ErrorResponce | SuccessResponce<any>;
  type ResponceTypes = "ErrorResponce" | "SuccessResponce";
}
