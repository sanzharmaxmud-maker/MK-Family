# MK Family

**MK Family** — веб-проект с ИИ-помощником и чатом на сайте. Для демонстрации WhatsApp используется официальная бесплатная тестовая среда 360dialog Sandbox.

**Сайт:** https://mk-family-sanzharmaxmud-maker.vercel.app  
**Репозиторий GitHub:** https://github.com/sanzharmaxmud-maker/MK-Family

## Возможности

- Чат с ИИ-помощником на сайте.
- Генерация ответов с помощью Google Gemini.
- Интеграция WhatsApp через 360dialog Sandbox.
- Получение входящих сообщений и отправка ответов через серверные маршруты.
- Размещение проекта на платформе Vercel.

## Используемые технологии

- React 19 и TypeScript
- Vite и TanStack Start/Router
- Tailwind CSS
- Google Gemini API
- 360dialog WhatsApp Sandbox API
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

4. Настройте переменные окружения локально или в настройках проекта Vercel. Не публикуйте настоящие ключи и секреты.
5. Запустите проект:

   ```bash
   npm run dev
   ```

## Переменные окружения

В Vercel откройте **Project Settings → Environment Variables** и добавьте:

| Переменная | Назначение |
| --- | --- |
| `GEMINI_API_KEY` | Ключ API для работы Google Gemini |
| `D360_API_KEY` | Персональный API-ключ 360dialog Sandbox |

После добавления или изменения переменных запустите новый Production Deployment.

## Подключение WhatsApp через 360dialog Sandbox

1. Со своего WhatsApp отправьте слово `START` на [номер 360dialog Sandbox](https://wa.me/551146733492?text=START). Ключ придёт ответным сообщением.
2. Сохраните полученный ключ в Vercel как `D360_API_KEY`. Не отправляйте его в чат и не добавляйте в GitHub.
3. После успешного Production Deployment установите webhook командой, заменив `YOUR_API_KEY` на свой ключ:

   ```bash
   curl --request POST \
     --url https://waba-sandbox.360dialog.io/v1/configs/webhook \
     --header 'Content-Type: application/json' \
     --header 'D360-API-KEY: YOUR_API_KEY' \
     --data '{"url":"https://mk-family-sanzharmaxmud-maker.vercel.app/api/whatsapp"}'
   ```

4. Отправьте любое текстовое сообщение на номер Sandbox: [открыть WhatsApp](https://wa.me/551146733492).
5. Проверьте логи Vercel. В ответ должен прийти текст от MK Гида.

**Webhook URL:** `https://mk-family-sanzharmaxmud-maker.vercel.app/api/whatsapp`

### Ограничения Sandbox

- Бесплатная тестовая среда ограничена **25 запросами к API отправки сообщений**. Даже отклонённые запросы расходуют лимит.
- Ключ привязан только к вашему WhatsApp-аккаунту; отправлять сообщения можно только на него.
- Sandbox предназначен для тестирования и демонстрации, а не для публичного запуска.
- Поддерживаются входящие текстовые сообщения; история диалога между отдельными сообщениями WhatsApp пока не сохраняется.

Официальная инструкция: https://docs.360dialog.com/docs/get-started/sandbox

## Полезные команды

| Команда | Назначение |
| --- | --- |
| `npm run dev` | Запуск проекта в режиме разработки |
| `npm run build` | Сборка проекта и запуск миграций базы данных |
| `npm run typecheck` | Проверка TypeScript |
| `npm test` | Запуск тестов |
| `npm run lint` | Проверка кода ESLint |

## Публикация проекта

Проект размещается на Vercel. Подключите GitHub-репозиторий, добавьте переменные окружения и выполните развёртывание ветки `main`.

## Безопасность

- Храните API-ключи только в переменных окружения.
- Не добавляйте ключи и секреты в клиентский код или Git.
- Если ключ случайно стал публичным, замените его в панели соответствующего сервиса.
