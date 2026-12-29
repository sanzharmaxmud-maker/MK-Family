# Подключение MK Family к 360dialog Sandbox

Эта инструкция предназначена для бесплатной тестовой среды 360dialog Sandbox. Она не требует подключения бизнес-портфолио Meta.

## 1. Получить API-ключ

1. Откройте [WhatsApp Sandbox 360dialog](https://wa.me/551146733492?text=START).
2. Отправьте сообщение `START` заглавными буквами.
3. Дождитесь сообщения с персональным API-ключом.
4. Не публикуйте ключ и не отправляйте его в чат.

Ключ привязан к тому WhatsApp-аккаунту, с которого было отправлено сообщение. Если в ответе вместо номера указан Business-Scoped User ID (BSUID), сервер MK Family также поддерживает этот формат.

## 2. Добавить ключ в Vercel

Откройте Vercel → проект MK Family → Settings → Environment Variables.

Добавьте для Production:

- `D360_API_KEY` — ключ из сообщения 360dialog.
- `GEMINI_API_KEY` — существующий ключ Google Gemini (он нужен ИИ-гида).

Удалите старые переменные Vonage, если они больше нигде не используются. Не удаляйте `GEMINI_API_KEY`.

После изменения переменных запустите новый Production Deployment и дождитесь статуса Ready.

## 3. Установить webhook

Webhook адрес MK Family:

```text
https://mk-family-sanzharmaxmud-maker.vercel.app/api/whatsapp
```

Выполните запрос, подставив свой ключ вместо `YOUR_API_KEY`:

```bash
curl --request POST \
  --url https://waba-sandbox.360dialog.io/v1/configs/webhook \
  --header 'Content-Type: application/json' \
  --header 'D360-API-KEY: YOUR_API_KEY' \
  --data '{"url":"https://mk-family-sanzharmaxmud-maker.vercel.app/api/whatsapp"}'
```

Успешный ответ содержит установленный URL webhook. Не вставляйте ключ в сам URL.

## 4. Проверить работу

1. Отправьте обычное текстовое сообщение на [номер 360dialog Sandbox](https://wa.me/551146733492).
2. Откройте Vercel → Deployments → Functions / Logs.
3. В логах должно появиться сообщение `[360dialog] webhook received`.
4. Затем MK Гид должен отправить ответ в тот же WhatsApp-чат.

## Ограничения Sandbox

- Лимит — **25 запросов к API отправки сообщений**. Каждый запрос учитывается, в том числе отклонённый.
- Отправлять сообщения можно только на WhatsApp-аккаунт, к которому привязан ключ.
- Поддерживаются текстовые входящие сообщения и текстовые ответы.
- История переписки между отдельными сообщениями пока не сохраняется.
- Это тестовая среда для проверки и демонстрационного видео, не для полноценного публичного запуска.

## Безопасность

Никогда не добавляйте `D360_API_KEY` или `GEMINI_API_KEY` в GitHub, клиентский код или публичные документы. Храните их только в Environment Variables Vercel.

Официальная документация: https://docs.360dialog.com/docs/get-started/sandbox
