export class Validator {
  /**
   * Проверяет валидность apiId
   * @param apiId - число или строка, содержащая только цифры
   * @returns true если apiId в диапазоне от 1 до 99,999,999
   */
  static apiId(apiId: string | number | undefined): boolean {
    if (!apiId) return false
    if (typeof apiId === "number"){
      if(apiId >= 1 && apiId <= 99999999) return true
      return false
    }

    if (/^\d+$/.test(apiId) && Number(apiId) >= 1 && Number(apiId) <= 99999999)
      return true;
    return false;
  }

  /**
   * Проверяет валидность apiHash
   * @param apiHash - 32-символьная шестнадцатеричная строка
   * @returns true если строка состоит только из hex-символов (a-f, 0-9) длиной 32 символа
   */
  static apiHash(apiHash: string | undefined): boolean {
    if (!apiHash) return false
    if (/^[a-f0-9]{32}$/i.test(apiHash)) return true;
    return false;
  }

  /**
   * Проверяет валидность ID Telegram канала
   * @param id - строка ID канала (должна начинаться с -100)
   * @returns true если ID соответствует формату и находится в допустимом диапазоне
   *
   * @example
   * isValidChannelId("-1001234567890") // true
   * isValidChannelId("-999")           // false (не начинается с -100)
   * isValidChannelId("-1000")          // false (выходит за пределы Max)
   */
  static channelId(id: string): boolean {
    // Формат: начинается с -100, затем цифры от 1 до 9, всего до 18 цифр
    if (!/^-100[1-9]\d{0,18}$/.test(id)) return false;

    const num = -BigInt(id.slice(3));
    const Min = -9223372036854775808n; // Минимальное значение Int64
    const Max = 0; // Максимальное значение для каналов

    if (num >= Max || num <= Min) return false;
    return true;
  }

  /**
   * Проверяет валидность заголовка (title)
   * @param title - строка заголовка
   * @returns true если заголовок содержит только допустимые символы
   *
   * Допустимые символы:
   * - Латинские буквы (a-z, A-Z)
   * - Русские буквы (а-я, ё, А-Я, Ё)
   * - Цифры (0-9)
   * - Пробел, нижнее подчеркивание (_), дефис (-)
   *
   * @example
   * isValidTitle("Мой канал")      // true
   * isValidTitle("My_Channel-123") // true
   * isValidTitle("Заголовок!")     // false
   */
  static title(title: string): boolean {
    if (!title || title.trim().length === 0) return false;
    if (!/^[a-zA-Zа-яёА-ЯЁ0-9 _-]+$/.test(title)) return false;
    return true;
  }

  /**
   * Проверяет валидность текста для промпта
   * @param text - строка текста промпта
   * @returns true если текст содержит только допустимые символы
   *
   * Допустимые символы:
   * - Все буквы (латиница, кириллица, специальные символы)
   * - Цифры (0-9)
   * - Базовая пунктуация: .,!?-:;()[]{}"'
   * - Пробелы и переносы строк
   * - Спецсимволы: #@$%^&*+=|<>~`/
   *
   * @example
   * isValidPrompt("Напиши код на Python")           // true
   * isValidPrompt("Hello, world! Как дела?")        // true
   * isValidPrompt("Текст с #тегом")                 // true
   * isValidPrompt("")                               // false (пустая строка)
   * 
   */
  static prompt(text: string): boolean {
    if (!text || text.trim().length === 0) return false;
    
    // Допустимые символы: буквы, цифры, пунктуация, спецсимволы, пробелы
    const regex = /^[\p{L}\p{N}\p{P}\p{Zs}\s#@$%^&*+=|<>~`/\\"']+$/u;
    
    return regex.test(text.trim());
  }

  /**
   * Проверяет валидность API ключа OpenAI
   * @param apiKey - строка API ключа
   * @returns true если ключ соответствует формату OpenAI
   *
   * Форматы API ключей OpenAI:
   * - Проектные ключи: sk-proj-... (начинаются с sk-proj-)
   * - Сервисные ключи: sk-svcacct-... (начинаются с sk-svcacct-)
   * - Обычные ключи: sk-... (начинаются с sk-)
   * - Длина: минимум 20 символов
   * - Символы: буквы, цифры, дефис, подчеркивание
   *
   * @example
   * isValidOpenAIKey("sk-proj-abc123def456...")    // true
   * isValidOpenAIKey("sk-abc123def456...")         // true
   * isValidOpenAIKey("sk-svcacct-abc123...")       // true
   * isValidOpenAIKey("invalid-key")                // false
   * isValidOpenAIKey("")                           // false
   */
  static OpenAIKey(apiKey: string | undefined | null): boolean {
    if (!apiKey || typeof apiKey !== 'string') return false;
    
    const trimmed = apiKey.trim();
    
    // Проверка на минимальную длину
    if (trimmed.length < 20) return false;
    
    // Допустимые префиксы
    const validPrefixes = ['sk-proj-', 'sk-svcacct-', 'sk-'];
    const hasValidPrefix = validPrefixes.some(prefix => trimmed.startsWith(prefix));
    
    if (!hasValidPrefix) return false;
    
    // Проверка на допустимые символы
    const validChars = /^[a-zA-Z0-9_-]+$/;
    const keyPart = trimmed.split('-').slice(1).join('-'); 
    const cleanKey = keyPart.replace(/-/g, ''); 
    
    return validChars.test(cleanKey);
  }

  /**
   * Проверяет валидность названия модели нейросети из OpenRouter
   * @param model - строка названия модели
   * @returns true если модель соответствует формату OpenRouter
   *
   * Формат модели OpenRouter: провайдер/название-модели
   * - Провайдер: только латиница (openai, anthropic, google, meta, mistral, ...)
   * - Название: латиница, цифры, дефис, точка, нижнее подчеркивание, :
   * - Разделитель: /
   *
   * @example
   * isValidModel("openai/gpt-4o")                    // true
   * isValidModel("anthropic/claude-3.5-sonnet")      // true
   * isValidModel("google/gemini-pro-vision")         // true
   * isValidModel("mistral/mistral-tiny")             // true
   * isValidModel("openai/gpt-5.6-luna-pro:free")          // true
   * isValidModel("invalid")                          // false (нет /)
   * isValidModel("openai/")                          // false (нет названия)
   * isValidModel("openai/gpt 4")                     // false (пробел)
   */
  static AIModel(model: string | undefined | null): boolean {
    if (!model || typeof model !== 'string') return false;
    
    const trimmed = model.trim();
    if (trimmed.length === 0) return false;
    
    // Формат: провайдер/модель
    const parts = trimmed.split('/');
    if (parts.length !== 2) return false;
    
    const [provider, modelName] = parts;
    
    // Проверка провайдера (только латиница, минимум 2 символа)
    const providerRegex = /^[a-zA-Z][a-zA-Z0-9_-]*$/;
    if (!providerRegex.test(provider) || provider.length < 2) return false;
    
    // Проверка названия модели
    // Допускает: латиницу, цифры, дефис, точку, нижнее подчеркивание, плюс
    const modelRegex = /^[a-zA-Z0-9][a-zA-Z0-9_.+-:]*$/;
    if (!modelRegex.test(modelName) || modelName.length < 1) return false;
    
    return true;
  }
};
