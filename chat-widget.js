// AI-ассистент с поддержкой DeepSeek / GigaChat / локальной симуляции
const ChatWidget = (() => {
  const API_ENDPOINT = (() => {
    if (
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1"
    ) {
      return "/api/chat";
    }
    return "http://localhost:8000/api/chat";
  })();
  const AI_PROVIDER = "deepseek"; // deepseek | gigachat | mock

  class Widget {
    constructor() {
      this.isOpen = false;
      this.messages = [];
      this.isTyping = false;
      this.render();
      this.bindEvents();
      this.addGreeting();
    }

    t(key) {
      return translations[currentLang]?.[key] || key;
    }

    updateLanguage() {
      const title = this.root.querySelector(".chat-title");
      const subtitle = this.root.querySelector(".chat-subtitle");
      const input = this.root.querySelector(".chat-input");
      const sendBtn = this.root.querySelector(".chat-send");
      if (title) title.textContent = this.t("chat.title");
      if (subtitle) subtitle.textContent = this.t("chat.subtitle");
      if (input) input.placeholder = this.t("chat.placeholder");
      if (sendBtn) sendBtn.textContent = this.t("chat.send");
    }

    render() {
      const root = document.getElementById("chat-widget-root");
      root.innerHTML = `
        <button class="chat-toggle" id="chatToggle" aria-label="Open chat">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <span class="chat-badge">AI</span>
        </button>
        
        <div class="chat-window" id="chatWindow">
          <div class="chat-header">
            <div class="chat-header-info">
              <div class="chat-avatar">◈</div>
              <div>
                <div class="chat-title">${this.t("chat.title")}</div>
                <div class="chat-subtitle">${this.t("chat.subtitle")}</div>
              </div>
            </div>
            <button class="chat-close" id="chatClose">×</button>
          </div>
          <div class="chat-messages" id="chatMessages"></div>
          <div class="chat-input-wrap">
            <input type="text" class="chat-input" id="chatInput" placeholder="${this.t("chat.placeholder")}">
            <button class="chat-send" id="chatSend">${this.t("chat.send")}</button>
          </div>
        </div>
      `;
      this.root = root;
    }

    bindEvents() {
      this.root
        .querySelector("#chatToggle")
        .addEventListener("click", () => this.toggle());
      this.root
        .querySelector("#chatClose")
        .addEventListener("click", () => this.close());
      this.root
        .querySelector("#chatSend")
        .addEventListener("click", () => this.sendMessage());
      this.root.querySelector("#chatInput").addEventListener("keydown", (e) => {
        if (e.key === "Enter") this.sendMessage();
      });
    }

    toggle() {
      this.isOpen = !this.isOpen;
      this.root
        .querySelector(".chat-window")
        .classList.toggle("open", this.isOpen);
      this.root
        .querySelector(".chat-toggle")
        .classList.toggle("active", this.isOpen);
      if (this.isOpen) {
        setTimeout(() => this.root.querySelector("#chatInput").focus(), 300);
      }
    }

    close() {
      this.isOpen = false;
      this.root.querySelector(".chat-window").classList.remove("open");
      this.root.querySelector(".chat-toggle").classList.remove("active");
    }

    addGreeting() {
      this.addMessage("bot", this.t("chat.greeting"));
    }

    addMessage(role, text) {
      const messagesEl = this.root.querySelector("#chatMessages");
      const msg = document.createElement("div");
      msg.className = `chat-msg chat-msg-${role}`;
      msg.innerHTML = `<div class="chat-msg-bubble">${this.escapeHtml(text)}</div>`;
      messagesEl.appendChild(msg);
      messagesEl.scrollTop = messagesEl.scrollHeight;
      this.messages.push({ role, text });
    }

    showTyping() {
      const messagesEl = this.root.querySelector("#chatMessages");
      const typing = document.createElement("div");
      typing.className = "chat-msg chat-msg-bot chat-typing";
      typing.id = "chatTyping";
      typing.innerHTML = `
        <div class="chat-msg-bubble">
          <span class="dot"></span><span class="dot"></span><span class="dot"></span>
        </div>
      `;
      messagesEl.appendChild(typing);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    hideTyping() {
      const typing = this.root.querySelector("#chatTyping");
      if (typing) typing.remove();
    }

    escapeHtml(text) {
      const div = document.createElement("div");
      div.textContent = text;
      return div.innerHTML.replace(/\n/g, "<br>");
    }

    async sendMessage() {
      const input = this.root.querySelector("#chatInput");
      const text = input.value.trim();
      if (!text || this.isTyping) return;

      this.addMessage("user", text);
      input.value = "";
      this.isTyping = true;
      this.showTyping();

      try {
        const reply = await this.getAIResponse(text);
        this.hideTyping();
        this.addMessage("bot", reply);
      } catch (err) {
        this.hideTyping();
        this.addMessage(
          "bot",
          "⚠ " +
            (currentLang === "ru"
              ? "Ошибка соединения. Попробуйте позже."
              : "Connection error. Try again later."),
        );
      } finally {
        this.isTyping = false;
      }
    }

    async getAIResponse(userMessage) {
      // Попытка через бэкенд
      try {
        const res = await fetch(API_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: userMessage,
            lang: currentLang,
            provider: AI_PROVIDER,
            history: this.messages.slice(-6),
          }),
        });
        if (res.ok) {
          const data = await res.json();
          return data.reply;
        }
      } catch (e) {
        // Бэкенд недоступен — fallback на локальную логику
      }

      // Локальная симуляция (работает без бэкенда)
      return this.mockResponse(userMessage);
    }

    mockResponse(msg) {
      const m = msg.toLowerCase();
      const isRu = currentLang === "ru";

      // Паттерны вопросов
      const patterns = [
        {
          keys: ["цен", "стои", "price", "cost", "сколько"],
          ru: "Стоимость зависит от задачи:\n• Базовый AI-агент для бизнеса — от $2 000\n• Торговый бот с бэктестом — от $5 000\n• Индивидуальная разработка — по договорённости\n\nОставьте заявку в форме — сделаем точную оценку за 24 часа.",
          en: "Pricing depends on the task:\n• Basic AI agent for business — from $2,000\n• Trading bot with backtest — from $5,000\n• Custom development — by agreement\n\nLeave a request — we will give an exact estimate in 24 hours.",
        },
        {
          keys: ["bybit", "binance", "бирж", "exchange"],
          ru: "Мы работаем с Bybit, Binance, OKX, Bitget, MEXC. Поддерживаем спот, фьючерсы и опционалы. Интеграция через официальные API с WebSocket для минимальных задержек.",
          en: "We work with Bybit, Binance, OKX, Bitget, MEXC. We support spot, futures and options. Integration via official APIs with WebSocket for minimal latency.",
        },
        {
          keys: ["ai", "ии", "модел", "model", "gpt", "deepseek", "gigachat"],
          ru: "Используем DeepSeek, GigaChat (Сбер), YandexGPT, Llama 3. Выбор модели зависит от задачи: для скорости — DeepSeek, для качества — Claude/GPT-4o, для приватности — локальная Llama 3.",
          en: "We use DeepSeek, GigaChat (Sber), YandexGPT, Llama 3. Model choice depends on the task: for speed — DeepSeek, for quality — Claude/GPT-4o, for privacy — local Llama 3.",
        },
        {
          keys: ["срок", "долго", "time", "deadline", "быстро"],
          ru: "MVP запускаем за 14 дней. Полноценный проект — 4-8 недель в зависимости от сложности. Точные сроки определяем после аудита задачи.",
          en: "We launch MVP in 14 days. Full project — 4-8 weeks depending on complexity. Exact terms are determined after task audit.",
        },
        {
          keys: ["привет", "здрав", "hi", "hello", "hey"],
          ru: isRu
            ? "Здравствуйте! Чем могу помочь? Спросите о наших услугах, ценах или технологиях."
            : "Hello! How can I help? Ask about our services, prices or technologies.",
          en: "Hi! How can I help? Ask about our services, prices or technologies.",
        },
        {
          keys: ["спасиб", "thank"],
          ru: "Всегда пожалуйста! Если будут ещё вопросы — пишите. Или оставьте заявку в форме — менеджер свяжется в течение 24 часов.",
          en: "You are welcome! If you have more questions — write. Or leave a request — manager will contact within 24 hours.",
        },
      ];

      for (const p of patterns) {
        if (p.keys.some((k) => m.includes(k))) {
          return isRu ? p.ru : p.en;
        }
      }

      // Дефолтный ответ
      return isRu
        ? "Интересный вопрос! Чтобы дать точный ответ, мне нужна дополнительная информация. Оставьте заявку в форме — наш эксперт свяжется с вами и ответит подробно."
        : "Interesting question! To give an accurate answer, I need more information. Leave a request in the form — our expert will contact you and answer in detail.";
    }
  }

  let instance = null;

  function init() {
    if (instance) return instance;
    instance = new Widget();
    return instance;
  }

  return {
    init,
    get instance() {
      return instance;
    },
  };
})();

document.addEventListener("DOMContentLoaded", () => ChatWidget.init());
