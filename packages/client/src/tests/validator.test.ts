import { describe, it, expect } from 'vitest';

import { Validator } from '@/helpers/Validator';

describe('Validator', () => {
  describe('apiId', () => {
    it('должен возвращать true для числа в допустимом диапазоне [1, 99_999_999]', () => {
      expect(Validator.apiId(1)).toBe(true);
      expect(Validator.apiId(99999999)).toBe(true);
      expect(Validator.apiId(123456)).toBe(true);
    });

    it('должен возвращать false для числа вне диапазона', () => {
      expect(Validator.apiId(0)).toBe(false);
      expect(Validator.apiId(100000000)).toBe(false);
      expect(Validator.apiId(-5)).toBe(false);
    });

    it('должен возвращать true для строки, содержащей только цифры в диапазоне', () => {
      expect(Validator.apiId('42')).toBe(true);
      expect(Validator.apiId('99999999')).toBe(true);
    });

    it('должен возвращать false для строки с нецифровыми символами', () => {
      expect(Validator.apiId('12a')).toBe(false);
      expect(Validator.apiId('1 2')).toBe(false);
      expect(Validator.apiId('')).toBe(false);
    });

    it('должен возвращать false для undefined', () => {
      expect(Validator.apiId(undefined)).toBe(false);
    });
  });

  describe('apiHash', () => {
    it('должен возвращать true для 32-символьной hex-строки (a-f, 0-9, любой регистр)', () => {
      expect(Validator.apiHash('0123456789abcdef0123456789abcdef')).toBe(true);
      expect(Validator.apiHash('ABCDEF0123456789ABCDEF0123456789')).toBe(true);
      expect(Validator.apiHash('aBcDeF0123456789aBcDeF0123456789')).toBe(true);
    });

    it('должен возвращать false для строки неправильной длины', () => {
      expect(Validator.apiHash('123')).toBe(false);
      expect(Validator.apiHash('0123456789abcdef0123456789abcde')).toBe(false);
    });

    it('должен возвращать false для строки с не-hex символами', () => {
      expect(Validator.apiHash('0123456789abcdef0123456789abcdeg')).toBe(false); 
      expect(Validator.apiHash('0123456789abcdef0123456789abcdef!')).toBe(false);
    });

    it('должен возвращать false для undefined или пустой строки', () => {
      expect(Validator.apiHash(undefined)).toBe(false);
      expect(Validator.apiHash('')).toBe(false);
    });
  });

  describe('channelId', () => {
    it('должен возвращать true для корректного ID канала (начинается с -100, затем цифры)', () => {
      expect(Validator.channelId('-1001234567890')).toBe(true);
      expect(Validator.channelId('-1001')).toBe(true);
      expect(Validator.channelId('-100123456789012345678')).toBe(true); 
    });

    it('должен возвращать false для ID без префикса -100', () => {
      expect(Validator.channelId('-101234567890')).toBe(false);
      expect(Validator.channelId('-99')).toBe(false);
      expect(Validator.channelId('1001234567890')).toBe(false);
    });

    it('должен возвращать false для ID, где после -100 идёт ноль', () => {
      expect(Validator.channelId('-1000')).toBe(false); 
    });

    it('должен возвращать false для ID выходящего за пределы Int64 (слишком маленькое или большое)', () => {
      expect(Validator.channelId('-1000')).toBe(false);
      expect(Validator.channelId('-1009223372036854775808')).toBe(false); 
    });

    it('должен возвращать false для пустой строки', () => {
      expect(Validator.channelId('')).toBe(false);
    });
  });

  describe('title', () => {
    it('должен возвращать true для допустимых символов (латиница, кириллица, цифры, пробел, _, -)', () => {
      expect(Validator.title('Мой канал')).toBe(true);
      expect(Validator.title('My_Channel-123')).toBe(true);
      expect(Validator.title('Channel Name')).toBe(true);
      expect(Validator.title('Канал_1')).toBe(true);
    });

    it('должен возвращать false для недопустимых символов', () => {
      expect(Validator.title('Channel!')).toBe(false);
      expect(Validator.title('Канал#')).toBe(false);
      expect(Validator.title('My@Channel')).toBe(false);
      expect(Validator.title('')).toBe(false);
    });

    it('должен возвращать false для строки только из пробелов', () => {
      expect(Validator.title('   ')).toBe(false);
    });
  });

  describe('prompt', () => {
    it('должен возвращать true для текста с допустимыми символами (буквы, цифры, пунктуация, спецсимволы)', () => {
      expect(Validator.prompt('Напиши код на Python')).toBe(true);
      expect(Validator.prompt('Hello, world! Как дела?')).toBe(true);
      expect(Validator.prompt('Текст с #тегом и @упоминанием')).toBe(true);
      expect(Validator.prompt('Символы: ()[]{}"\' .,;:')).toBe(true);
      expect(Validator.prompt('123 456')).toBe(true);
    });

    it('должен возвращать false для пустой строки или строки только из пробелов', () => {
      expect(Validator.prompt('')).toBe(false);
      expect(Validator.prompt('   ')).toBe(false);
    });

    it('должен возвращать false для строки с недопустимыми управляющими символами', () => {
      expect(Validator.prompt('Привет 😊')).toBe(false); 
    });
  });

  describe('OpenAIKey', () => {
    it('должен возвращать true для ключа с допустимым префиксом (sk-proj-, sk-svcacct-, sk-) и длиной >= 20', () => {
      expect(Validator.OpenAIKey('sk-proj-abc123def456ghi789jkl')).toBe(true);
      expect(Validator.OpenAIKey('sk-svcacct-abc123def456ghi789jkl')).toBe(true);
      expect(Validator.OpenAIKey('sk-abc123def456ghi789jkl')).toBe(true);
    });

    it('должен возвращать false для ключа с неправильным префиксом', () => {
      expect(Validator.OpenAIKey('abc-sk-123')).toBe(false);
      expect(Validator.OpenAIKey('sk-invalid-')).toBe(false);
      expect(Validator.OpenAIKey('')).toBe(false);
    });

    it('должен возвращать false для ключа длиной менее 20 символов', () => {
      expect(Validator.OpenAIKey('sk-123456789')).toBe(false);
      expect(Validator.OpenAIKey('sk-proj-123')).toBe(false);
    });

    it('должен возвращать false для ключа с недопустимыми символами (кроме букв, цифр, - и _)', () => {
      expect(Validator.OpenAIKey('sk-proj-abc!@#')).toBe(false);
      expect(Validator.OpenAIKey('sk-abc_123-!')).toBe(false);
    });

    it('должен возвращать false для undefined или null', () => {
      expect(Validator.OpenAIKey(undefined)).toBe(false);
      expect(Validator.OpenAIKey(null)).toBe(false);
    });
  });

  describe('AIModel', () => {
    it('должен возвращать true для корректного формата провайдер/модель', () => {
      expect(Validator.AIModel('openai/gpt-4o')).toBe(true);
      expect(Validator.AIModel('anthropic/claude-3.5-sonnet')).toBe(true);
      expect(Validator.AIModel('google/gemini-pro-vision')).toBe(true);
      expect(Validator.AIModel('mistral/mistral-tiny')).toBe(true);
      expect(Validator.AIModel('openai/gpt-5.6-luna-pro:free')).toBe(true);
    });

    it('должен возвращать false, если нет разделителя "/" или больше одной "/"', () => {
      expect(Validator.AIModel('invalid')).toBe(false);
      expect(Validator.AIModel('openai/gpt/4')).toBe(false);
    });

    it('должен возвращать false, если провайдер или модель пустые', () => {
      expect(Validator.AIModel('openai/')).toBe(false);
      expect(Validator.AIModel('/gpt-4')).toBe(false);
      expect(Validator.AIModel('/')).toBe(false);
    });

    it('должен возвращать false, если провайдер содержит недопустимые символы (только латиница, цифры, _ , -)', () => {
      expect(Validator.AIModel('open-ai/gpt-4')).toBe(true); 
      expect(Validator.AIModel('open_ai/gpt-4')).toBe(true);
      expect(Validator.AIModel('openai1/gpt-4')).toBe(true);
      expect(Validator.AIModel('open ai/gpt-4')).toBe(false); 
      expect(Validator.AIModel('openai! /gpt-4')).toBe(false);
    });

    it('должен возвращать false, если модель содержит недопустимые символы (допустимы: буквы, цифры, _, -, ., +, :)', () => {
      expect(Validator.AIModel('openai/gpt-4.5')).toBe(true);
      expect(Validator.AIModel('openai/gpt-4_turbo')).toBe(true);
      expect(Validator.AIModel('openai/gpt+')).toBe(true);
      expect(Validator.AIModel('openai/model:latest')).toBe(true);
      expect(Validator.AIModel('openai/gpt 4')).toBe(false);
      expect(Validator.AIModel('openai/gpt@4')).toBe(false);
    });

    it('должен возвращать false для undefined, null или пустой строки', () => {
      expect(Validator.AIModel(undefined)).toBe(false);
      expect(Validator.AIModel(null)).toBe(false);
      expect(Validator.AIModel('')).toBe(false);
    });
  });
});