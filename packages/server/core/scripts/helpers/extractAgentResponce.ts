import { Logger } from "@scripts/utils/Logger.js"

const Logger_1 = new Logger()

/**
 * Проверяет ответ от OpenAI API и извлекает сообщение агента
 * @param response - Ответ от OpenAI API
 * @param logError - Флаг для логирования ошибок (по умолчанию true)
 * @returns Текст ответа агента или undefined в случае ошибки
 */
export function extractAgentResponse(
  response: any,
  logError: boolean = true
): string | undefined {
  if (!response) {
    if (logError) {
      Logger_1.error('Ошибка агента: ответ отсутствует (undefined/null)');
    }
    return undefined;
  }

  if (!response.choices || !Array.isArray(response.choices)) {
    if (logError) {
      Logger_1.error(
        `Ошибка агента: поле 'choices' отсутствует или не является массивом. Полный ответ: ${JSON.stringify(response, null, 2)}`
      );
    }
    return undefined;
  }

  if (response.choices.length === 0) {
    if (logError) {
      Logger_1.error('Ошибка агента: массив choices пуст');
    }
    return undefined;
  }

  const firstChoice = response.choices[0];
  
  if (!firstChoice.message) {
    if (logError) {
      Logger_1.error(
        `Ошибка агента: поле 'message' отсутствует в choice[0]. Choice: ${JSON.stringify(firstChoice, null, 2)}`
      );
    }
    return undefined;
  }

  const content = firstChoice.message.content;
  if (typeof content !== 'string' || content.trim().length === 0) {
    if (logError) {
      Logger_1.error(
        `Ошибка агента: поле 'content' отсутствует или пустое. Message: ${JSON.stringify(firstChoice.message, null, 2)}`
      );
    }
    return undefined;
  }

  return content.trim();
}