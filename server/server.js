/**
 * Ai Tech Core — Backend (Node.js + Express)
 * Уведомления о заявках → на почту через Яндекс SMTP
 */

import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import nodemailer from "nodemailer";
import {
  appendFileSync,
  mkdirSync,
  existsSync,
  readFileSync,
  readdirSync,
} from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 8000;

// ===== Папка для сохранения заявок =====
const LEADS_DIR = join(__dirname, "leads");
if (!existsSync(LEADS_DIR)) mkdirSync(LEADS_DIR, { recursive: true });

// ===== Конфигурация =====
const CONFIG = {
  smtp: {
    host: process.env.SMTP_HOST || "smtp.yandex.ru",
    port: parseInt(process.env.SMTP_PORT || "465"),
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
  adminEmail: process.env.ADMIN_EMAIL || "NikolaiFinance@yandex.ru",
  deepseek: {
    apiKey: process.env.DEEPSEEK_API_KEY || "",
  },
  gigachat: {
    credentials: process.env.GIGACHAT_CREDENTIALS || "",
  },
  cors: {
    origins: (
      process.env.CORS_ORIGINS ||
      "http://localhost:5500,http://localhost:3000,https://aitechcore.ru"
    )
      .split(",")
      .map((s) => s.trim()),
  },
};

// ===== Email-транспорт (Яндекс SMTP) =====
let mailTransporter = null;

function getMailTransporter() {
  if (mailTransporter) return mailTransporter;

  if (!CONFIG.smtp.user || !CONFIG.smtp.pass) {
    console.warn(
      "⚠️  SMTP credentials not configured — emails will be saved locally only",
    );
    return null;
  }

  mailTransporter = nodemailer.createTransport({
    host: CONFIG.smtp.host,
    port: CONFIG.smtp.port,
    secure: CONFIG.smtp.port === 465, // true для 465, false для 587
    auth: {
      user: CONFIG.smtp.user,
      pass: CONFIG.smtp.pass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  return mailTransporter;
}

// ===== Middleware =====
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (CONFIG.cors.origins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true); // временно разрешаем всем
      }
    },
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "1mb" }));
app.set("trust proxy", "loopback");

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { xForwardedFor: false, trustProxy: false },
  message: { error: "Too many requests, please try again later" },
});
app.use("/api/", limiter);

// Логирование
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

function saveLeadLocally(data) {
  try {
    const date = new Date().toISOString().slice(0, 10);
    const file = join(LEADS_DIR, `leads-${date}.json`);
    const line = JSON.stringify(data) + "\n";
    appendFileSync(file, line, "utf-8");
    console.log(`💾 Lead saved to ${file}`);
    return true;
  } catch (err) {
    console.error("❌ Failed to save lead locally:", err.message);
    return false;
  }
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * 📧 Отправка заявки на почту
 */
async function sendLeadEmail(lead) {
  const transporter = getMailTransporter();

  if (!transporter) {
    console.log("📧 [EMAIL STUB] SMTP не настроен — заявка сохранена локально");
    return { success: false, stub: true };
  }

  const typeLabel =
    {
      business: "🤖 AI-агент для бизнеса",
      trading: "📈 Торговый бот",
    }[lead.type] || lead.type;

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #1c1c22; margin: 0; padding: 20px; background: #f5f5f7; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #a78bfa 0%, #22d3ee 100%); color: white; padding: 24px; text-align: center; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 700; }
    .header p { margin: 8px 0 0; opacity: 0.9; font-size: 14px; }
    .content { padding: 24px; }
    .field { margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid #e5e7eb; }
    .field:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
    .label { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; font-weight: 600; }
    .value { font-size: 16px; color: #1c1c22; font-weight: 500; }
    .value.message { background: #f9fafb; padding: 12px; border-radius: 8px; margin-top: 4px; font-weight: 400; line-height: 1.5; }
    .footer { padding: 16px 24px; background: #f9fafb; text-align: center; font-size: 12px; color: #9ca3af; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>◈ Ai Tech Core</h1>
      <p>Новая заявка с сайта</p>
    </div>
    <div class="content">
      <div class="field">
        <div class="label">Имя</div>
        <div class="value">${escapeHtml(lead.name)}</div>
      </div>
      <div class="field">
        <div class="label">Контакт</div>
        <div class="value">${escapeHtml(lead.contact)}</div>
      </div>
      <div class="field">
        <div class="label">Тип заявки</div>
        <div class="value">${typeLabel}</div>
      </div>
      <div class="field">
        <div class="label">Сообщение</div>
        <div class="value message">${escapeHtml(lead.message) || "— не указано —"}</div>
      </div>
      <div class="field">
        <div class="label">Время</div>
        <div class="value">${new Date(lead.timestamp).toLocaleString("ru-RU", { timeZone: "Europe/Moscow" })} MSK</div>
      </div>
    </div>
    <div class="footer">
      Это письмо отправлено автоматически с сайта aitechcore.ru
    </div>
  </div>
</body>
</html>
  `;

  const text = [
    `🔔 Новая заявка — Ai Tech Core`,
    ``,
    `Имя: ${lead.name}`,
    `Контакт: ${lead.contact}`,
    `Тип: ${typeLabel}`,
    `Сообщение: ${lead.message || "—"}`,
    `Время: ${new Date(lead.timestamp).toLocaleString("ru-RU")}`,
  ].join("\n");

  try {
    const info = await transporter.sendMail({
      from: `"Ai Tech Core" <${CONFIG.smtp.user}>`,
      to: CONFIG.adminEmail,
      subject: `🔔 Новая заявка: ${lead.name} (${typeLabel})`,
      text,
      html,
    });

    console.log(`✅ Email sent: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("❌ Email error:", err.message);
    if (err.code === "EAUTH") {
      console.error("💡 Проверь пароль приложения в Яндекс ID");
    }
    return { success: false, error: err.message };
  }
}

/**
 * Валидация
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
  if (body.message.length > 1000) {
    errors.push("message is too long (max 1000 chars)");
  }
  return errors;
}

// ===== Роуты =====

/**
 * POST /api/lead — приём заявки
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

    const leadData = {
      name,
      contact,
      type,
      message,
      lang,
      timestamp: new Date().toISOString(),
    };

    // ✅ ВСЕГДА сохраняем локально
    saveLeadLocally(leadData);

    // ✅ Отправляем на почту
    const emailResult = await sendLeadEmail(leadData);

    res.json({
      status: "ok",
      email: emailResult.success,
      emailStub: emailResult.stub || false,
      savedLocally: true,
      message: emailResult.success
        ? "Заявка отправлена"
        : "Заявка сохранена (почта временно недоступна)",
    });
  } catch (err) {
    console.error("❌ /api/lead error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * GET /api/leads — просмотр заявок
 */
app.get("/api/leads", (req, res) => {
  try {
    const files = readdirSync(LEADS_DIR)
      .filter((f) => f.endsWith(".json"))
      .sort()
      .reverse();

    const leads = [];
    for (const file of files) {
      const content = readFileSync(join(LEADS_DIR, file), "utf-8");
      const lines = content.trim().split("\n").filter(Boolean);
      for (const line of lines) {
        try {
          leads.push(JSON.parse(line));
        } catch (e) {}
      }
    }

    leads.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json({ total: leads.length, leads: leads.slice(0, 100) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/chat — AI чат (заглушка)
 */
app.post("/api/chat", async (req, res) => {
  try {
    const errors = validateChat(req.body);
    if (errors.length) {
      return res
        .status(400)
        .json({ error: "Validation failed", details: errors });
    }
    res.status(503).json({ error: "AI provider not configured" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/health
 */
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    integrations: {
      email: Boolean(CONFIG.smtp.user && CONFIG.smtp.pass),
      deepseek: Boolean(CONFIG.deepseek.apiKey),
      gigachat: Boolean(CONFIG.gigachat.credentials),
    },
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, req, res, next) => {
  console.error("💥 Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ===== Запуск =====
app.listen(PORT, () => {
  console.log(`\n🚀 Ai Tech Core API is running on http://localhost:${PORT}`);
  console.log(`\n📋 Endpoints:`);
  console.log(`   POST /api/lead   — submit lead form`);
  console.log(`   GET  /api/leads  — view all leads`);
  console.log(`   POST /api/chat   — AI chat proxy`);
  console.log(`   GET  /api/health — health check`);
  console.log(`\n📧 Email notifications:`);
  console.log(`   SMTP: ${CONFIG.smtp.host}:${CONFIG.smtp.port}`);
  console.log(`   User: ${CONFIG.smtp.user || "⚠️  not configured"}`);
  console.log(`   To: ${CONFIG.adminEmail}`);
  console.log(
    `   Status: ${CONFIG.smtp.user && CONFIG.smtp.pass ? "✅" : "⚠️  stub mode"}\n`,
  );
});
