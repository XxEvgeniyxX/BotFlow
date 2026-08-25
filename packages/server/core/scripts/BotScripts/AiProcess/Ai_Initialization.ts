import OpenAI from "openai";
import pRetry, { AbortError } from 'p-retry';
import { Logger } from "@scripts/utils/Logger.js"

const Logger_1 = new Logger()

function createAiAgent(apiKey: string) {
  const agent = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey,
  });
  return agent;
}

export default async function askAi(
  apiKey: string,
  model: OpenAI.ChatModel,
  prompt: string,
  retries: number = 5,
): Promise<OpenAI.Chat.Completions.ChatCompletion | undefined> {
  const agent = createAiAgent(apiKey);
  
  const requestParams: OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming = {
    model,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  };

  const makeRequest = async () => {
    try {
      const responce: any = await agent.chat.completions.create(requestParams);

      if (responce.error) {
        throw responce.error
      }
        else return responce
    } catch (error: any) {
      const errorMessage = error.message
      const errorCode = error.code

      const isRetryable = 
        errorMessage.includes('ResourceExhausted') ||
        errorMessage.includes('Upstream error') ||
        errorCode === 502 ||
        errorCode === 503 ||
        errorCode === 504 ||
        error instanceof OpenAI.RateLimitError ||
        error instanceof OpenAI.APIConnectionError;

      if (isRetryable) {
        throw new Error(errorMessage); 
      }

      
      if (errorCode === 429) {
        Logger_1.error(`Израсходован лимит дневных запросов`);
        throw new AbortError(`Израсходован лимит дневных запросов`);
      }

      if (error instanceof OpenAI.AuthenticationError) {
        Logger_1.error(`Ошибка аутентификации: ${error.message}`);
        throw new AbortError(`Неверный API ключ: ${error.message}`);
      }

      if (error instanceof OpenAI.APIError) {
        Logger_1.error(`Ошибка API (${error.status}): ${error.message}`);
        throw new AbortError(`API Error: ${error.message}`);
      }

      Logger_1.error(`Неизвестная ошибка: `);
      console.log(errorMessage)
      throw new AbortError(`Unknown error: ${errorMessage}`);
    }
  };

  try {
    const response = await pRetry(makeRequest, {
      retries,
      factor: 2,
      minTimeout: 2000,
      maxTimeout: 30000,
      onFailedAttempt: ({ error, attemptNumber, retriesLeft, retryDelay }) => {
        Logger_1.warn(
          `Попытка ${attemptNumber}/${retries + 1} не удалась. ` +
          `Повтор через ${retryDelay}мс. Осталось: ${retriesLeft}. ` +
          `Ошибка: ${error.message}`
        );
      },
    });
    
    return response;
    
  } catch (error: any) {
    if (error.name === 'AbortError' || error instanceof AbortError) {
      Logger_1.error(`Операция прервана: ${error.message}`);
    } else {
      Logger_1.error(`Ошибка после ${retries + 1} попыток: ${error.message}`);
    }
    return undefined; 
  }
}