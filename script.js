// ===== Данные по профитам Bybit =====
const profitsData = [
  {
    pair: "BTC/USDT",
    icon: "₿",
    iconClass: "",
    period: "30 дней",
    periodEn: "30 days", // ← добавить
    pnl: "+18 420",
    pnlPercent: "+184%",
    trades: 247,
    winrate: "82%",
    chart: [20, 25, 22, 35, 40, 38, 55, 60, 58, 65, 80],
  },
  {
    pair: "ETH/USDT",
    icon: "Ξ",
    iconClass: "eth",
    period: "30 дней",
    periodEn: "30 days", // ← добавить
    pnl: "+9 840",
    pnlPercent: "+142%",
    trades: 189,
    winrate: "76%",
    chart: [15, 18, 22, 20, 38, 42, 40, 45, 48, 52, 65],
  },
  {
    pair: "SOL/USDT",
    icon: "S",
    iconClass: "sol",
    period: "30 дней",
    periodEn: "30 days", // ← добавить
    pnl: "+6 210",
    pnlPercent: "+215%",
    trades: 312,
    winrate: "71%",
    chart: [
      10, 15, 12, 18, 22, 20, 28, 32, 30, 38, 42, 40, 48, 52, 50, 58, 62, 68,
      72,
    ],
  },
  {
    pair: "BNB/USDT",
    icon: "B",
    iconClass: "bnb",
    period: "30 дней",
    periodEn: "30 days", // ← добавить
    pnl: "+4 580",
    pnlPercent: "+98%",
    trades: 156,
    winrate: "79%",
    chart: [
      25, 28, 26, 30, 32, 30, 35, 38, 36, 40, 42, 40, 45, 48, 46, 50, 52, 55,
      58,
    ],
  },
  {
    pair: "ARB/USDT",
    icon: "A",
    iconClass: "eth",
    period: "30 дней",
    periodEn: "30 days", // ← добавить
    pnl: "+3 120",
    pnlPercent: "+312%",
    trades: 428,
    winrate: "68%",
    chart: [8, 12, 15, 18, 8, 78, 82, 88, 92, 98],
  },
  {
    pair: "DOGE/USDT",
    icon: "D",
    iconClass: "bnb",
    period: "30 дней",
    periodEn: "30 days", // ← добавить
    pnl: "+2 840",
    pnlPercent: "+156%",
    trades: 287,
    winrate: "74%",
    chart: [18, 22, 20, 25, 10, 58, 62, 15, 65, 68, 72],
  },
];

// ===== SVG-график =====
function generateChart(points) {
  const width = 300,
    height = 80;
  const max = Math.max(...points),
    min = Math.min(...points);
  const range = max - min || 1;
  const step = width / (points.length - 1);
  const gradId = "grad-" + Math.random().toString(36).slice(2, 8);

  const pathData = points
    .map((p, i) => {
      const x = i * step;
      const y = height - ((p - min) / range) * (height - 10) - 5;
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const areaData = pathData + ` L ${width} ${height} L 0 ${height} Z`;

  return `
    <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#10b981" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#10b981" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="${areaData}" fill="url(#${gradId})" />
      <path d="${pathData}" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;
}

// ===== Рендер карточек профитов =====
function renderProfits() {
  const grid = document.getElementById("profitsGrid");
  if (!grid) return;
  const isRu = currentLang === "ru";

  grid.innerHTML = profitsData
    .map(
      (p) => `
    <div class="profit-card">
      <div class="profit-header">
        <div class="profit-pair">
          <div class="pair-icon ${p.iconClass}">${p.icon}</div>
          <div>
            <div class="pair-name">${p.pair}</div>
            <div class="pair-exchange">Bybit · ${isRu ? p.period : p.periodEn}</div>
          </div>
        </div>
        <div class="profit-badge">${p.pnlPercent}</div>
      </div>
      <div class="profit-chart">${generateChart(p.chart)}</div>
      <div class="profit-stats">
        <div class="profit-stat">
          <div class="profit-stat-label">PnL</div>
          <div class="profit-stat-value positive">$${p.pnl}</div>
        </div>
        <div class="profit-stat">
          <div class="profit-stat-label">${isRu ? "Сделок" : "Trades"}</div>
          <div class="profit-stat-value">${p.trades}</div>
        </div>
        <div class="profit-stat">
          <div class="profit-stat-label">Winrate</div>
          <div class="profit-stat-value">${p.winrate}</div>
        </div>
        <div class="profit-stat">
          <div class="profit-stat-label">${isRu ? "Период" : "Period"}</div>
          <div class="profit-stat-value">${isRu ? p.period : p.periodEn}</div>
        </div>
      </div>
    </div>
  `,
    )
    .join("");
}

// ===== Табы =====
function initTabs() {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      document
        .querySelectorAll(".tab")
        .forEach((t) => t.classList.remove("active"));
      document
        .querySelectorAll(".tab-content")
        .forEach((c) => c.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(target).classList.add("active");
    });
  });
}

// ===== FAQ =====
function initFaq() {
  document.querySelectorAll(".faq-question").forEach((q) => {
    q.addEventListener("click", () => q.parentElement.classList.toggle("open"));
  });
}

// ===== Форма с отправкой в бэкенд =====
function initForm() {
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    data.lang = currentLang;

    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;

    btn.textContent = translations[currentLang]["form.sending"];
    btn.disabled = true;
    status.textContent = "";
    status.className = "form-status";

    // Авто-определение URL бэкенда
    const API_BASE = (() => {
      const host = window.location.hostname;
      if (host !== "localhost" && host !== "127.0.0.1" && host !== "") {
        return ""; // продакшен — тот же домен
      }
      return "http://localhost:8000"; // локально — бэкенд на 8000
    })();

    try {
      // ⚠️ ВОТ ЭТОТ ЗАПРОС БЫЛ ПРОПУЩЕН
      const res = await fetch(`${API_BASE}/api/lead`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const result = await res.json();
        status.textContent = translations[currentLang]["form.success"];
        status.classList.add("success");
        form.reset();

        // Дополнительная информация для отладки
        if (result.stub) {
          console.log(
            "ℹ️ Telegram в режиме заглушки — заявка сохранена локально",
          );
        } else if (result.telegram === false) {
          console.warn("⚠️ Telegram недоступен, но заявка сохранена локально");
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Server error ${res.status}`);
      }
    } catch (err) {
      console.warn("Backend unavailable, using fallback", err);
      status.textContent = translations[currentLang]["form.error"];
      status.classList.add("error");
    } finally {
      btn.textContent = originalText;
      btn.disabled = false;
    }
  });
}

// ===== Scroll-анимации =====
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
        }
      });
    },
    { threshold: 0.1 },
  );

  document
    .querySelectorAll(".card, .case-card, .process-step, .profit-card")
    .forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(20px)";
      el.style.transition = "all 0.6s cubic-bezier(0.4, 0, 0.2, 1)";
      observer.observe(el);
    });
}

// ===== Инициализация =====
document.addEventListener("DOMContentLoaded", () => {
  renderProfits();
  initTabs();
  initFaq();
  initForm();
  initScrollAnimations();
});

// Перерисовка профитов при смене языка
const originalSetLang = window.setLanguage;
window.setLanguage = function (lang) {
  originalSetLang(lang);
  renderProfits();
};
