# BotFlow - Автоматическая фабрика контента для Telegram

**BotFlow** - это платформа для автоматического копирования, рерайта и публикации контента из любых Telegram-каналов с помощью нейросетей. Создайте свою фабрику контента без ручного труда!

---

## О проекте

**BotFlow** решает проблему ручного поиска и обработки контента для Telegram-каналов. Вы подключаете каналы-источники, задаёте промпт для обработки с помощью ИИ, и система автоматически забирает новые посты, обрабатывает их и публикует в ваши каналы.

**Ключевая идея** - создать автоматический конвеер контента.

---

## Особенности

- **Автоматический парсинг** - подписка на любые Telegram-каналы.
- **ИИ ассистент** - фильтрацией и рерайтом постов занимается агент.
- **Публикация** - автоматический постинг в ваши каналы с заданным расписанием.
- **Универсальность** - копирует любые типы медиа.

---

## Стек

| Компонент       | Технологии |
|----------------|------------|
| **Клиент**      | React 19.1, TypeScript, Vite, Zustand, React Context, SCSS Modules, Ant Design |
| **Сервер**      | Node.js, TypeScript, gramJS (Telegram API), Express |
| **Тестирование** | Vitest, React Testing Library |
| **CI/CD**       | GitHub Actions, Cloudflare Pages |

---

## Установка и запуск

1. **Клонируй репозиторий** <br>
   git clone https://github.com/XxEvgeniyxX/BotFlow.git
   cd BotFlow
2. **Установи зависимости** <br>
   npm install
3. **Запусти** <br>
   npm run dev
   по умолчанию сервер на 7000 порте

## Структура проекта

botflow-monorepo/ <br>
├── packages/<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── client/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; # React-приложение (Vite)<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── src/<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── public/<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└── package.json<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── server/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; # Node.js сервер (gramJS, Express)<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── core/<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── package.json<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└── tsconfig.json<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└── shared/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; # Общие типы, утилиты и константы<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;├── src/<br>
│&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;└── package.json<br>
├── package.json&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; # Корневой package.json (workspaces)<br>
├── turbo.json &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; # Конфигурация TurboRepo<br>
└── README.md<br>

## Скриншоты

![Аккаунты](packages/client/public/accounts.png)
![Каналы](packages/client/public/channel.png)
![Каналы](packages/client/public/parsed%20channels.png)
![Схемы](packages/client/public/schemes.png)

## Контакты

[telegram](https://t.me/xxEvgeniy)

## Сайт проекта

[BotFlow](https://botflow-6i7.pages.dev/)<br>
Сайт размещен на cloudflarepages, может потребоваться VPN для открытия