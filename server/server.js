/**
 * Ai Tech Core — Backend (Node.js + Express)
 *
 * Эндпоинты:
 *   POST /api/lead   — приём заявок → отправка в Telegram
 *   POST /api/chat   — проксирование запросов к AI (DeepSeek / GigaChat)
 *   GET  /api/health — проверка статуса
 *
 * Запуск:
 *   npm install
 *   cp .env.example .env   # заполнить токены
 *   npm run dev            # режим разработки (автоперезагрузка)
 *   npm start              # продакшен
 */
import "dotenv/config";
import express from "express";
import cors from "cors";
import axios from "axios";
import rateLimit from "express-rate-limit";
import { HttpsProxyAgent } from "https-proxy-agent";

const app = express();
app.set("trust proxy", true);
const PORT = process.env.PORT || 8000;

// ===== Конфигурация =====
const CONFIG = {
  telegram: {
    token: process.env.TELEGRAM_BOT_TOKEN || "",
    chatId: process.env.TELEGRAM_CHAT_ID || "",
  },
  deepseek: {
    apiKey: process.env.DEEPSEEK_API_KEY || "",
    baseUrl: "https://api.deepseek.com",
    model: "deepseek-chat",
  },
  gigachat: {
    credentials: process.env.GIGACHAT_CREDENTIALS || "",
    oauthUrl: "https://ngw.devices.sberbank.ru:9443/api/v2/oauth",
    chatUrl: "https://gigachat.devices.sberbank.ru/api/v1/chat/completions",
  },
  cors: {
    origins: (
      process.env.CORS_ORIGINS ||
      "http://localhost:5500,http://localhost:3000,https://aitechcore.com"
    )
      .split(",")
      .map((s) => s.trim()),
  },
};

// ===== Middleware =====
app.use(
  cors({
    origin: (origin, callback) => {
      // Разрешаем запросы без origin (Postman, curl, мобильные приложения)
      if (!origin) return callback(null, true);
      if (CONFIG.cors.origins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "1mb" }));

// Rate limiting — защита от спама
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 минут
  max: 100, // 100 запросов с IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later" },
});
app.use("/api/", limiter);

// Логирование запросов
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const ms = Date.now() - start;
    console.log(
      `${req.method} ${req.originalUrl} → ${res.statusCode} (${ms}ms)`,
    );
  });
  next();
});

// ===== Утилиты =====

/**
 * Отправка сообщения в Telegram
 * В режиме заглушки (без токена) просто логирует в консоль
 */
async function sendToTelegram(text, leadData = null) {
  // 1. Локальное сохранение (бэкап)
  if (leadData) saveLeadLocally(leadData);

  const { token, chatId } = CONFIG.telegram;
  if (!token || !chatId) {
    console.log("\n📬 [TELEGRAM STUB]");
    console.log(text);
    console.log("---\n");
    return true;
  }

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;

    const axiosConfig = { timeout: 30000 };

    // Проверяем прокси
    if (process.env.HTTPS_PROXY) {
      const proxyUrl = process.env.HTTPS_PROXY.trim();

      if (process.env.HTTPS_PROXY) {
        const proxyUrl = process.env.HTTPS_PROXY.trim();
        if (
          proxyUrl.startsWith("http://") ||
          proxyUrl.startsWith("socks5://")
        ) {
          try {
            const agent = new HttpsProxyAgent(proxyUrl);
            axiosConfig.httpsAgent = agent;
            axiosConfig.proxy = false;
            console.log(`🌐 Using proxy: ${proxyUrl}`);
          } catch (err) {
            console.error(`❌ Proxy agent error: ${err.message}`);
          }
        }
      }
    }

    const res = await axios.post(
      url,
      {
        chat_id: chatId,
        text,
        parse_mode: "HTML",
      },
      axiosConfig,
    );

    return { success: res.status === 200 };
  } catch (err) {
    console.error("❌ Telegram error:", err.code || err.message);
    return { success: false, error: err.message }; // ← ВАЖНО: возвращаем объект!
  }
}

/**
 * DeepSeek API — доступен из РФ, дешёвый ($0.14 / 1M токенов)
 */
async function callDeepSeek(messages) {
  const { apiKey, baseUrl, model } = CONFIG.deepseek;
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY is not configured");

  const res = await axios.post(
    `${baseUrl}/chat/completions`,
    { model, messages, temperature: 0.7, max_tokens: 800 },
    {
      timeout: 30000,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    },
  );
  return res.data.choices[0].message.content;
}

/**
 * GigaChat (Сбер) — полностью в РФ
 * Требует OAuth-токен, получаем по credentials
 */
async function callGigaChat(messages) {
  const { credentials, oauthUrl, chatUrl } = CONFIG.gigachat;
  if (!credentials) throw new Error("GIGACHAT_CREDENTIALS is not configured");

  // 1. Получаем access token
  const authRes = await axios.post(
    oauthUrl,
    new URLSearchParams({ scope: "GIGACHAT_API_PERS" }).toString(),
    {
      timeout: 15000,
      headers: {
        Authorization: `Basic ${credentials}`,
        RqUID: "ai-tech-core-web",
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      httpsAgent: new (await import("https")).Agent({
        rejectUnauthorized: false,
      }),
    },
  );
  const accessToken = authRes.data.access_token;

  // 2. Делаем запрос к чату
  const chatRes = await axios.post(
    chatUrl,
    { model: "GigaChat", messages, temperature: 0.7 },
    {
      timeout: 30000,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      httpsAgent: new (await import("https")).Agent({
        rejectUnauthorized: false,
      }),
    },
  );
  return chatRes.data.choices[0].message.content;
}

/**
 * Валидация — простая проверка обязательных полей
 */
function validateLead(body) {
  const errors = [];
  if (
    !body.name ||
    typeof body.name !== "string" ||
    body.name.trim().length < 2
  ) {
    errors.push("name is required (min 2 chars)");
  }
  if (
    !body.contact ||
    typeof body.contact !== "string" ||
    body.contact.trim().length < 3
  ) {
    errors.push("contact is required");
  }
  if (!["business", "trading"].includes(body.type)) {
    errors.push('type must be "business" or "trading"');
  }
  return errors;
}

function validateChat(body) {
  const errors = [];
  if (
    !body.message ||
    typeof body.message !== "string" ||
    body.message.trim().length === 0
  ) {
    errors.push("message is required");
  }
  if (body.message && body.message.length > 1000) {
    errors.push("message is too long (max 1000 chars)");
  }
  return errors;
}

// ===== Роуты =====

/**
 * POST /api/lead
 * Приём заявки и отправка в Telegram
 */
app.post("/api/lead", async (req, res) => {
  try {
    const errors = validateLead(req.body);
    if (errors.length) {
      return res
        .status(400)
        .json({ error: "Validation failed", details: errors });
    }

    const { name, contact, type, message = "", lang = "ru" } = req.body;
    const typeLabel =
      {
        business: "🤖 AI-агент для бизнеса",
        trading: "📈 Торговый бот",
      }[type] || type;

    const text = [
      `🔔 <b>Новая заявка (Ai Tech Core)</b>`,
      ``,
      `👤 <b>Имя:</b> ${escapeHtml(name)}`,
      `📞 <b>Контакт:</b> ${escapeHtml(contact)}`,
      `🎯 <b>Тип:</b> ${typeLabel}`,
      `💬 <b>Сообщение:</b> ${escapeHtml(message) || "—"}`,
      `🌐 <b>Язык:</b> ${lang.toUpperCase()}`,
      `🕐 <b>Время:</b> ${new Date().toLocaleString("ru-RU")}`,
    ].join("\n");

    const leadData = {
      name,
      contact,
      type,
      message,
      lang,
      timestamp: new Date().toISOString(),
    };

    const telegramResult = await sendToTelegram(text, leadData);

    // ВСЕГДА возвращаем 200 OK
    res.json({
      status: "ok",
      telegram: telegramResult.success,
      telegramStub: telegramResult.stub || false,
      savedLocally: true,
      message: telegramResult.success
        ? "Заявка отправлена в Telegram"
        : "Заявка сохранена локально (Telegram временно недоступен)",
    });
  } catch (err) {
    console.error("❌ /api/lead error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});
/**
 * POST /api/chat
 * Проксирование чата к AI-провайдеру
 */
app.post("/api/chat", async (req, res) => {
  try {
    const errors = validateChat(req.body);
    if (errors.length) {
      return res
        .status(400)
        .json({ error: "Validation failed", details: errors });
    }

    const {
      message,
      lang = "ru",
      provider = "deepseek",
      history = [],
    } = req.body;

    // Системный промпт в зависимости от языка
    const systemPrompt =
      {
        ru: `Ты — AI-ассистент компании Ai Tech Core. Мы разрабатываем AI-агентов для бизнеса и торговые боты для Bybit/Binance. Отвечай кратко, по делу, на русском. Если спрашивают цены — говори "от $2000 за чат-бота, от $5000 за торгового бота". В конце всегда предлагай оставить заявку.`,
        en: `You are the AI assistant of Ai Tech Core. We develop AI agents for business and trading bots for Bybit/Binance. Answer briefly and to the point, in English. If asked about prices — say "from $2000 for a chatbot, from $5000 for a trading bot". Always suggest leaving a request at the end.`,
      }[lang] || "You are a helpful assistant.";

    const messages = [
      { role: "system", content: systemPrompt },
      // Последние 6 сообщений истории
      ...history.slice(-6).map((m) => ({
        role: m.role === "bot" ? "assistant" : m.role,
        content: m.text,
      })),
      { role: "user", content: message },
    ];

    let reply;
    let usedProvider = provider;

    try {
      if (provider === "deepseek" && CONFIG.deepseek.apiKey) {
        reply = await callDeepSeek(messages);
      } else if (provider === "gigachat" && CONFIG.gigachat.credentials) {
        reply = await callGigaChat(messages);
      } else {
        throw new Error("Provider unavailable or not configured");
      }
    } catch (err) {
      console.warn(
        "⚠️ AI provider failed, returning stub response:",
        err.message,
      );
      // Fallback — фронт использует mockResponse из chat-widget.js
      throw err;
    }

    res.json({ reply, provider: usedProvider });
  } catch (err) {
    console.error("❌ /api/chat error:", err.message);
    res.status(503).json({ error: "AI provider error", details: err.message });
  }
});

/**
 * GET /api/health
 * Проверка статуса сервера и подключений
 */
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    integrations: {
      telegram: Boolean(CONFIG.telegram.token),
      deepseek: Boolean(CONFIG.deepseek.apiKey),
      gigachat: Boolean(CONFIG.gigachat.credentials),
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error("💥 Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ===== Вспомогательные функции =====
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ===== Запуск =====
app.listen(PORT, () => {
  console.log(`\n🚀 Ai Tech Core API is running on http://localhost:${PORT}`);
  console.log(`\n📋 Endpoints:`);
  console.log(`   POST /api/lead   — submit lead form`);
  console.log(`   POST /api/chat   — AI chat proxy`);
  console.log(`   GET  /api/health — health check`);
  console.log(`\n🔌 Integrations:`);
  console.log(`   Telegram: ${CONFIG.telegram.token ? "✅" : "⚠️  stub mode"}`);
  console.log(
    `   DeepSeek: ${CONFIG.deepseek.apiKey ? "✅" : "⚠️  not configured"}`,
  );
  console.log(
    `   GigaChat: ${CONFIG.gigachat.credentials ? "✅" : "⚠️  not configured"}\n`,
  );
});
