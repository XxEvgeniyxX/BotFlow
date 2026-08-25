import { EntitiesTypes } from '@botflow/shared/src/EntitiesTypes';
import { GeneralTypes } from '@botflow/shared/src/GeneralTypes';
import { RouterTypes } from "@botflow/shared/src/RouterTypes";
import { ServerTypes } from '@botflow/shared/src/ServerTypes';

type HeadersInit = [string, string][] | Record<string, string> | Headers
type Methods = "GET" | "PUT" | "POST" | "DELETE" | "PATCH" | "HEAD";
type Responce<T> =
  | {
      success: true;
      data: T;
    }
  | {
      success: false;
      error: string;
      code: number;
    };

abstract class BaseRouter {
  abstract BASE_URL: string;
  defaultHeaders = { "Content-Type": "application/json" };

  /**
   * Метод реализует fetch запрос, обрабатывает результат и возвращает шаблонный ответ. Первый дженерик - 
   * ожидаемый тип data в ответе сервера, второй - тип body передаваемый на сервер
   * @param apiPath - путь типа "/path"
   * @param params - необязательные параметры fetch запроса, если не переданы, метод по умолчанию "GET"
   * @returns 
   * @example 
   * По умолчанию "GET" запрос:
   *  async getBotsNames() {
        return await this._request<{ name: string; id: number }>(`/bots/names`);
      }

    С парметрами: 
      async getChannelProperties(
        channelId: number,
        botId: number,
        isRefresh: boolean,
      ) {
        return await this._request<Omit<ST.ParsedChannel, "id">, ST.HelperChProp>(
          `/telegram/channelInfo`,
          {
            method: "GET",
            body: {
              channelId,
              botId,
              isRefresh,
            },
          },
        );
      }
   */
  async _request<Res, B = RouterTypes.TRequest>(
    apiPath: string,
    params: { method: Methods; body?: B; headers?: HeadersInit } = {
      method: "GET",
    },
  ): Promise<Responce<Res>> {
    try {
      const response = await fetch(this.BASE_URL + apiPath, {
        method: params.method,
        headers: params.headers || this.defaultHeaders,
        body: params.body ? JSON.stringify(params.body) : null,
      });
      if(response.status === 204) return { success: true, data: null} as Responce<Res>

      const data: ServerTypes.ServerResponce = await response.json().catch(() => null);

      if (data.className === "SuccessResponce")
        return { success: true as const, data: data.data as Res};


      return { success: false as const, error: data.error, code:  response.status};
    } catch (error) {
      if (error instanceof Error) {
        console.log(error);
        return { success: false as const, error: error.message, code: 400};
      }
      console.log("Неизвестная ошибка: ", error);
      return { success: false as const, error: "Неизвестная ошибка", code: 400 };
    }
  }
}

class Router extends BaseRouter {
  constructor(public BASE_URL: string) {
    super();
  }

  async pingServer() {
    return await this._request('/ping', {method: "HEAD"})
  }

  async getBotsNames() {
    return await this._request<{ name: string; id: number }[]>(`/bots/names`);
  }
  async getFullBot(botId: number) {
    return await this._request<EntitiesTypes.FullBot, RouterTypes.IdOnly>(`/fullbot/${botId}`);
  }
  async getBotById(botId: number) {
    return await this._request<EntitiesTypes.StorageBot, RouterTypes.IdOnly>(`/bots/${botId}`);
  }
  async getSchemeById(schemeId: number) {
    return await this._request<EntitiesTypes.Scheme, RouterTypes.IdOnly>(`/schemes/${schemeId}`);
  }
  async getChainById(chainId: number) {
    return await this._request<EntitiesTypes.Chain, RouterTypes.IdOnly>(`/chains/${chainId}`);
  }
  async getPromptById(promptId: number) {
    return await this._request<EntitiesTypes.Prompt, RouterTypes.IdOnly>(`/prompts/${promptId}`);
  }
  async getSourceChannelById(channelId: number) {
    return await this._request<EntitiesTypes.SourceChannel, RouterTypes.IdOnly>(
      `/source_channels/${channelId}`);
  }
  async getTargetChannelById(channelId: number) {
    return await this._request<EntitiesTypes.TargetChannel, RouterTypes.IdOnly>(
      `/target_channels/${channelId}`);
  }
  async getSchemes() {
    return await this._request<EntitiesTypes.Scheme[]>(`/schemes/all`);
  }
  async getChains() {
    return await this._request<EntitiesTypes.Chain[]>(`/chains/all`);
  }
  async getPrompts() {
    return await this._request<EntitiesTypes.Prompt[]>(`/prompts/all`);
  }
  async getSourceChannels() {
    return await this._request<EntitiesTypes.SourceChannel[]>(`/source_channels/all`);
  }
  async getTargetChannels() {
    return await this._request<EntitiesTypes.TargetChannel[]>(`/target_channels/all`);
  }
  async getAccounts() {
    return await this._request<EntitiesTypes.AccountData[]>(`/accounts/all`);
  }
  async getParsedChannelsNames() {
    return await this._request<{title: string, id: number}[]>(`/parsed_channels/titles`);
  }
  async getAccountStatus(apiId: number) {
    return await this._request<{status: GeneralTypes.accountStatus}, RouterTypes.IdOnly>(`/accounts/status/${apiId}`);
  }
  async getUpdatedChannelProperties(channelId: number,botId: number) {
    const params = new URLSearchParams({channelId: String(channelId), botId: String(botId)})
    return await this._request<Omit<EntitiesTypes.ParsedChannel, "id">, RouterTypes.HelperChProp>(
      `/telegram/channelInfo_updated?${params}`);
  }
  async getOldChannelProperties(channelId: number) {
    return await this._request<Omit<EntitiesTypes.ParsedChannel, "id">, RouterTypes.IdOnly>(
      `/telegram/channelInfo_old/${channelId}`);
  }

  async updateBot(botId: number, prop: Partial<EntitiesTypes.StorageBot>) {
    return await this._request<EntitiesTypes.FullBot, RouterTypes.BotPatch>(`/bots`, {
      method: "PATCH",
      body: {
        id: botId,
        ...prop,
      },
    });
  }
  async updateScheme(schemeId: number, prop: Partial<EntitiesTypes.Scheme>) {
    return await this._request<EntitiesTypes.Scheme, RouterTypes.SchemePatch>(`/schemes`, {
      method: "PATCH",
      body: {
        id: schemeId,
        ...prop,
      },
    });
  }
  async updateChain(chainId: number, prop: Partial<EntitiesTypes.Chain>) {
    return await this._request<EntitiesTypes.Chain, RouterTypes.ChainPatch>(`/chains`, {
      method: "PATCH",
      body: {
        id: chainId,
        ...prop,
      },
    });
  }
  async updatePrompt(promptId: number, prop: Partial<EntitiesTypes.Prompt>) {
    return await this._request<EntitiesTypes.Prompt, RouterTypes.PromptPatch>(`/prompts`, {
      method: "PATCH",
      body: {
        id: promptId,
        ...prop,
      },
    });
  }
  async updateSourceChannel(
    channelId: number,
    prop: Partial<EntitiesTypes.SourceChannel>,
  ) {
    return await this._request<EntitiesTypes.SourceChannel, RouterTypes.SourceChPatch>(
      `/source_channels`,
      {
        method: "PATCH",
        body: {
          id: channelId,
          ...prop,
        },
      },
    );
  }
  async updateTargetChannel(
    channelId: number,
    prop: Partial<EntitiesTypes.TargetChannel>,
  ) {
    return await this._request<EntitiesTypes.TargetChannel, RouterTypes.TargetChPatch>(
      `/target_channels`,
      {
        method: "PATCH",
        body: {
          id: channelId,
          ...prop,
        },
      },
    );
  }

  async postScheme(prop: Omit<EntitiesTypes.Scheme, "id">, botId: number) {
    return this._request<EntitiesTypes.Scheme, RouterTypes.SchemePost>(`/schemes`, {
      method: "POST",
      body: {
        botId,
        ...prop,
      },
    });
  }
  async postChain(prop: Partial<EntitiesTypes.Chain>, schemeId: number) {
    return this._request<EntitiesTypes.Chain, RouterTypes.ChainPost>(`/chains`, {
      method: "POST",
      body: {
        schemeId,
        ...prop,
      },
    });
  }
  async postPrompt(prop: Omit<EntitiesTypes.Prompt, "id">) {
    return this._request<EntitiesTypes.Prompt, Omit<EntitiesTypes.Prompt, "id">>(`/prompts`, {
      method: "POST",
      body: prop,
    });
  }
  async postSourceChannel(prop: RouterTypes.SourceChPost) {
    return this._request<EntitiesTypes.SourceChannel, RouterTypes.SourceChPost>(
      `/source_channels`,
      {
        method: "POST",
        body: prop,
      },
    );
  }
  async postTargetChannel(prop: EntitiesTypes.TargetChannel) {
    return this._request<EntitiesTypes.TargetChannel, RouterTypes.TargetChPost>(
      `/target_channels`,
      {
        method: "POST",
        body: prop,
      },
    );
  }

  async deleteSourceChannel(channelId: number) {
    return this._request<null, RouterTypes.IdOnly>(`/source_channels`, {
      method: "DELETE",
      body: {
        id: channelId,
      },
    });
  }
  async deleteTargetChannel(channelId: number) {
    return this._request<null, RouterTypes.IdOnly>(`/target_channels`, {
      method: "DELETE",
      body: {
        id: channelId,
      },
    });
  }
  async deletePrompt(promptId: number) {
    return this._request<null, RouterTypes.IdOnly>(`/prompts`, {
      method: "DELETE",
      body: {
        id: promptId,
      },
    });
  }
  async deleteScheme(schemeId: number) {
    return this._request<null, RouterTypes.IdOnly>(`/schemes`, {
      method: "DELETE",
      body: {
        id: schemeId,
      },
    });
  }
  async deleteChain(chainId: number) {
    return this._request<null, RouterTypes.IdOnly>(`/chains`, {
      method: "DELETE",
      body: {
        id: chainId,
      },
    });
  }
  async deleteAccount(apiId: number) {
    return this._request<null, RouterTypes.IdOnly>(`/account`, {
      method: "DELETE",
      body: {
        id: apiId,
      },
    });
  }
  async deleteParsedChannel(channelId: number, botId: number) {
    return this._request<null, RouterTypes.parsedChannelDelete>("/parsedChannel", {
      method: "DELETE",
      body: {
        channelId,
        botId
      }
    })
  }

  async authAccount(accountData: EntitiesTypes.minAccountData, reAuthorization: boolean) {
    return this._request<EntitiesTypes.AccountData[], RouterTypes.AccountAuth>(`/bots/auth_bot`, {
      method: "POST",
      body: {
        accountData,
        reAuthorization,
      },
    });
  }
  async logInAccount(apiId: number) {
    return this._request<null, RouterTypes.AccountLogIn>(`/login_bot`, {
      method: "POST",
      body: {
        apiId,
      },
    });
  }
  async logOutAccount(apiId: number) {
    return this._request<null, RouterTypes.AccountLogIn>(`/logout_bot`, {
      method: "POST",
      body: {
        apiId,
      },
    });
  }
}

export const router = new Router("http://localhost:7000/api");
