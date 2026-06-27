# Ai Tech Core — Backend

Node.js + Express сервер для приёма заявок и AI-чата.

## Возможности

- ✅ `POST /api/lead` — заявки с сайта → Telegram
- ✅ `POST /api/chat` — проксирование к DeepSeek / GigaChat
- ✅ `GET /api/health` — проверка статуса
- ✅ CORS, rate limiting, валидация
- ✅ Режим заглушки (работает без токенов)

## Запуск

```bash
npm install
cp .env.example .env
# заполнить .env (можно оставить пустым — будет stub mode)

npm run dev   # разработка (автоперезагрузка)
npm start     # продакшен