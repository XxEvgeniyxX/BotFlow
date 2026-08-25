import BaseStorage from "@storage/BaseStorage.js";

class AccountDataStorage extends BaseStorage<"accountData"> {
  constructor() {
    super("accountData");
  }
}
class BotStorage extends BaseStorage<"bots"> {
  constructor() {
    super("bots");
  }
}
class ChainStorage extends BaseStorage<"chains"> {
  constructor() {
    super("chains");
  }
}
class ParsedChannelsDataStorage extends BaseStorage<"parsedChannels"> {
  constructor() {
    super("parsedChannels");
  }
}
class PromptStorage extends BaseStorage<"prompts"> {
  constructor() {
    super("prompts");
  }
}
class SchemeStorage extends BaseStorage<"schemes"> {
  constructor() {
    super("schemes");
  }
}
class SourceChannelStorage extends BaseStorage<"source_channels"> {
  constructor() {
    super("source_channels");
  }
}
class TargetChannelStorage extends BaseStorage<"target_channels"> {
  constructor() {
    super("target_channels");
  }
}

export const accountDataStorage = new AccountDataStorage();
export const botStorage = new BotStorage();
export const chainStorage = new ChainStorage();
export const parsedChannelsDataStorage = new ParsedChannelsDataStorage();
export const promptStorage = new PromptStorage();
export const schemeStorage = new SchemeStorage();
export const sourceChannelStorage = new SourceChannelStorage();
export const targetChannelStorage = new TargetChannelStorage();
