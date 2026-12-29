# MK Family

**MK Family** — веб-проект с ИИ-помощником и чатом на сайте. Также предусмотрена интеграция с WhatsApp через Vonage Messages API.

**Сайт:** https://mk-family-sanzharmaxmud-maker.vercel.app  
**Репозиторий GitHub:** https://github.com/sanzharmaxmud-maker/MK-Family

## Возможности

- Чат с ИИ-помощником на сайте.
- Генерация ответов с помощью Google Gemini.
- Интеграция с WhatsApp через Vonage Messages API Sandbox.
- Серверные маршруты для получения входящих сообщений WhatsApp и статусов доставки.
- Размещение проекта на платформе Vercel.

## Используемые технологии

- React 19 и TypeScript
- Vite и TanStack Start/Router
- Tailwind CSS
- Google Gemini API
- Vonage Messages API
- Vercel Functions

## Запуск проекта на компьютере

1. Установите Node.js (рекомендуется актуальная LTS-версия).
2. Склонируйте репозиторий:

   ```bash
   git clone https://github.com/sanzharmaxmud-maker/MK-Family.git
   cd MK-Family
   ```

3. Установите зависимости:

   ```bash
   npm install
   ```

4. Настройте необходимые переменные окружения локально или в настройках проекта Vercel. Не публикуйте настоящие ключи и секреты.

5. Запустите проект:

   ```bash
   npm run dev
   ```

## Переменные окружения

Добавьте эти переменные в Vercel: **Project Settings → Environment Variables**.

| Переменная | Назначение |
| --- | --- |
| `GEMINI_API_KEY` | Ключ API для работы Google Gemini |
| `VONAGE_API_KEY` | API-ключ Vonage |
| `VONAGE_API_SECRET` | Секретный ключ Vonage |
| `VONAGE_WHATSAPP_FROM` | Номер отправителя WhatsApp, настроенный для интеграции |

**Важно:** никогда не публикуйте API-ключи, секреты, токены доступа и файлы с конфиденциальными настройками.

## Подключение WhatsApp через Vonage Sandbox

В настройках Vonage WhatsApp Sandbox укажите адрес входящего вебхука:

```text
https://mk-family-sanzharmaxmud-maker.vercel.app/api/vonage/inbound
```

Адрес вебхука для статусов доставки:

```text
https://mk-family-sanzharmaxmud-maker.vercel.app/api/vonage/status
```

Перед тестированием пользователь должен подключить свой WhatsApp к Sandbox по инструкции Vonage. Доступность и ограничения Sandbox определяются Vonage.

## Полезные команды

| Команда | Назначение |
| --- | --- |
| `npm run dev` | Запуск проекта в режиме разработки |
| `npm run build` | Сборка проекта и запуск миграций базы данных |
| `npm run typecheck` | Проверка TypeScript |
| `npm test` | Запуск тестов |
| `npm run lint` | Проверка кода ESLint |

## Публикация проекта

Проект настроен для размещения на Vercel. Подключите этот GitHub-репозиторий к проекту Vercel, добавьте переменные окружения в панели управления и выполните развёртывание ветки `main`.

## Безопасность

- Храните все секреты только в переменных окружения.
- Не добавляйте API-ключи и секреты в клиентский код или Git.
- Если секретный ключ случайно стал публичным, замените его в панели соответствующего сервиса.
