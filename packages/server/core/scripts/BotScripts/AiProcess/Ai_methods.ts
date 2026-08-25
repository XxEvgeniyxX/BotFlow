import askAi from "./Ai_Initialization.js";
import type OpenAI from "openai";
import { extractJsonObjectFromString as extractJson } from "@scripts/helpers/extractJson.js";
import { extractAgentResponse } from "@scripts/helpers/extractAgentResponce.js";
import { Logger } from "@scripts/utils/Logger.js"

const Logger_1 = new Logger()

interface agentParams {
  model: OpenAI.ChatModel;
  apiKey: string;
}
interface agentResponce {
  approved: boolean;
  reason: string;
}
const FILTER_POST_CONNECTOR =
  " output_format: JSON объект, без лишних знаков в сообщении: {approved: boolean, reason: string}. Текст поста: ";
const REWRITE_POST_CONNECTOR =
  "Разрешенные html теги для форматирования текста: <b></b>, <i></i>, <u></u>, <s></s>, <spoiler></spoiler>, <code></code>, <blockquote></blockquote>. Удаляй иные теги применяемые для форматирования если не было указано как с ними работать. Итоговая длина поста должна быть строго не более 1020 символов включая тэги пробелы и т.п. output_format: Только готовый пост для публикации. Текст поста:";

  export const filterPostWithAI = async (
  agentParams: agentParams,
  userPrompt: string,
  postText: string,
): Promise<boolean> => {
  try {
    const prompt = userPrompt + FILTER_POST_CONNECTOR + postText;
    const response = await askAi(agentParams.apiKey, agentParams.model, prompt); 

    const responseMessage = extractAgentResponse(response);
    if (!responseMessage || !response) return false

    const data = extractJson<agentResponce>(responseMessage);
    if (!data) {
      Logger_1.error(`Агент ответил без JSON, ответ агента: ${responseMessage}`);
      return false;
    }
    Logger_1.info(
      `Ответ агента - одобрено: ${data.approved}, причина: ${data.reason}, затрачено токенов: ${response.usage?.completion_tokens}`,
    );
    return data.approved;    
  } catch (error) {
    if (error instanceof Error) throw Error(`Ошибка в filterPostWithAI: ${error.message}`)
      else throw Error(`Неизвестная ошибка в filterPostWithAI: ${error}`)
  }

};
export const rewritePostWithAI = async (
  agentParams: agentParams,
  userPrompt: string,
  postText: string,
): Promise<string | false> => {
  try {
    const prompt = userPrompt + REWRITE_POST_CONNECTOR + postText;
    const response = await askAi(agentParams.apiKey, agentParams.model, prompt);
    
    const responseMessage = extractAgentResponse(response);
    if (!responseMessage || !response) return false

    Logger_1.debug(
      `Пост, отредактированный агентом: ${responseMessage}, затрачено токенов: ${response.usage?.completion_tokens}`,
    );
    return responseMessage;    
  } catch (error) {
     if (error instanceof Error) throw Error(`Ошибка в rewritePostWithAI: ${error.message}`)
      else throw Error(`Неизвестная ошибка в rewritePostWithAI: ${error}`)
  }

};
