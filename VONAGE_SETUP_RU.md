# Подключение Vonage WhatsApp Sandbox к MK Family

## Webhooks в Vonage

В Messages API Sandbox укажите и сохраните:

- Inbound (HTTP POST): `https://mk-family-dtad-oys61v7hw-sanzharmaxmud-maker.vercel.app/api/vonage/inbound`
- Status (HTTP POST): `https://mk-family-dtad-oys61v7hw-sanzharmaxmud-maker.vercel.app/api/vonage/status`

## Переменные Vercel

В Vercel → Project → Settings → Environment Variables добавьте для Production:

- `VONAGE_API_KEY` — API Key из Vonage Dashboard.
- `VONAGE_API_SECRET` — API Secret из Vonage Dashboard.
- `VONAGE_WHATSAPP_FROM` — sender value для WhatsApp, показанный в примере отправки на странице Messages API Sandbox. Используйте именно значение из поля `from`, без знака `+`.

Для работы ИИ-гида также нужна существующая переменная `GEMINI_API_KEY`.

Не добавляйте эти значения в GitHub или клиентский код. Не отправляйте ключи в чат или на скриншотах.

После добавления переменных запустите новый Production Deployment.

## Проверка

1. Убедитесь, что ваш личный номер всё ещё отображается как allow-listed в WhatsApp Sandbox.
2. Отправьте сообщение с этого номера на Sandbox в WhatsApp.
3. Проверьте Vercel → Deployments → Functions / Logs.
4. Ожидаемый результат: MK Гид отвечает в том же чате.

## Ограничения

- Sandbox бесплатен в пределах лимита Vonage: до 100 сообщений в месяц и ограничение скорости отправки.
- Sandbox предназначен для первичного ознакомления, а не для публичного запуска.
- Для ответа обычным текстом WhatsApp действует 24-часовое окно общения после сообщения пользователя.
- Сейчас обрабатываются только входящие текстовые сообщения. Медиа и интерактивные сообщения не обрабатываются.
- История диалога WhatsApp между сообщениями пока не сохраняется.
- Текущий статусный webhook только записывает базовые сведения о статусе в логи.

См. официальную документацию Vonage Messages API Sandbox:
https://developer.vonage.com/en/messages/concepts/messages-api-sandbox
