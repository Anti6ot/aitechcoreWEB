// Словарь переводов RU / EN
const translations = {
  ru: {
    'meta.title': 'Ai Tech Core — ИИ-агенты для бизнеса и торговые боты',
    'meta.description': 'Разработка ИИ-агентов для бизнеса и торговых ботов. Bybit, Binance, интеграции с CRM.',
    
    'nav.services': 'Услуги',
    'nav.profits': 'Профиты',
    'nav.process': 'Процесс',
    'nav.blog': 'Блог',
    'nav.cta': 'Обсудить проект',
    
    'hero.badge': '🚀 Запуск MVP за 14 дней',
    'hero.title': 'ИИ-агенты для бизнеса<br>и торговые боты нового поколения',
    'hero.subtitle': 'Разрабатываем, настраиваем и сопровождаем интеллектуальные системы на базе готовых LLM-моделей. От автоматизации поддержки до алгоритмической торговли с анализом настроений рынка.',
    'hero.cta1': 'Получить консультацию',
    'hero.cta2': 'Смотреть профиты →',
    
    'services.title1': 'Два направления —',
    'services.title2': 'одна экспертиза',
    'services.subtitle': 'Выберите, что нужно вашему проекту',
    'services.tab1': '🤖 AI-агенты для бизнеса',
    'services.tab2': '📈 Торговые боты с ИИ',
    'services.biz1.title': 'Клиентский сервис',
    'services.biz1.text': 'Умные чат-боты с доступом к вашей базе знаний (RAG). Решают споры, оформляют заказы, работают 24/7.',
    'services.biz2.title': 'Внутренние ассистенты',
    'services.biz2.text': 'Анализ документов, поиск по регламентам, генерация отчетов из сырых данных.',
    'services.biz3.title': 'Sales-боты',
    'services.biz3.text': 'Квалификация лидов, ответы на типовые вопросы, назначение встреч. Интеграция с CRM.',
    'services.biz4.title': 'Интеграции',
    'services.biz4.text': 'Подключаем к 1С, Bitrix24, AmoCRM, Telegram, WhatsApp, любым API.',
    'services.tr1.title': 'Sentiment Analysis',
    'services.tr1.text': 'ИИ сканирует новости, Twitter/X, Telegram-каналы для предсказания волатильности.',
    'services.tr2.title': 'Pattern Recognition',
    'services.tr2.text': 'Поиск графических паттернов и аномалий в объеме торгов. ML на исторических данных.',
    'services.tr3.title': 'Risk Management',
    'services.tr3.text': 'Автоматический расчет позиции и стоп-лоссов на основе волатильности.',
    'services.tr4.title': 'Арбитраж и HFT',
    'services.tr4.text': 'Высокочастотные стратегии на связках бирж. Минимальные задержки.',
    
    'profits.title1': 'Профиты наших',
    'profits.title2': 'ботов на Bybit',
    'profits.subtitle': 'Реальная статистика торговых стратегий за последние 30 дней',
    'profits.stat1': 'Средний ROI за 30 дней',
    'profits.stat2': 'Успешных сделок',
    'profits.stat3': 'Winrate',
    
    'process.title': 'Как мы работаем',
    'process.subtitle': 'Прозрачный процесс от идеи до запуска',
    'process.s1.title': 'Аудит',
    'process.s1.text': 'Разбираем задачу: бизнес-процесс или торговую гипотезу',
    'process.s2.title': 'Прототип',
    'process.s2.text': 'Создаем демо или бэктест на исторических данных',
    'process.s3.title': 'Разработка',
    'process.s3.text': 'Интеграция API, баз данных, настройка безопасности',
    'process.s4.title': 'Запуск',
    'process.s4.text': 'Модель начинает работать, корректируем промпты',
    'process.s5.title': 'Support',
    'process.s5.text': 'Мониторинг 24/7, обновление под новые версии API',
    
    'faq.title': 'Частые вопросы',
    'faq.q1': 'Безопасны ли данные?',
    'faq.a1': 'Мы используем изолированные контуры и шифрование. Для бизнеса разворачиваем локальные LLM (Llama 3) на ваших серверах — данные не покидают периметр компании.',
    'faq.q2': 'Гарантируете ли прибыль в трейдинге?',
    'faq.a2': 'Нет. Мы продаем инструмент и технологию. Рынок несет риски. Мы гарантируем техническую надежность кода, прозрачную логику риск-менеджмента и качественный бэктест.',
    'faq.q3': 'Сколько это стоит?',
    'faq.a3': 'Стоимость зависит от сложности. Базовый чат-бот — от $2000. Торговый бот с бэктестом — от $5000. Точную оценку даем после аудита задачи.',
    'faq.q4': 'Какие биржи и AI-модели поддерживаете?',
    'faq.a4': 'Bybit, Binance, OKX, Bitget, MEXC. Из AI: DeepSeek, GigaChat (Сбер), YandexGPT, Llama 3. Работаем со спотом, фьючерсами и опционами.',
    
    'contact.title1': 'Готовы передать рутину',
    'contact.title2': 'нейросети?',
    'contact.subtitle': 'Оставьте заявку — свяжемся в течение 24 часов',
    
    'form.name': 'Ваше имя',
    'form.contact': 'Контакт (Telegram / Телефон)',
    'form.type': 'Что интересует?',
    'form.type1': '🤖 AI-агент для бизнеса',
    'form.type2': '📈 Торговый бот',
    'form.message': 'Кратко о задаче',
    'form.submit': 'Отправить заявку',
    'form.sending': 'Отправляем...',
    'form.success': '✓ Спасибо! Мы свяжемся с вами в течение 24 часов.',
    'form.error': '✗ Ошибка отправки. Попробуйте позже или напишите нам в Telegram.',
    
    'footer.blog': 'Блог',
    'footer.contact': 'Контакты',
    'footer.rights': 'Все права защищены.',
    'footer.disclaimer': 'Торговля на финансовых рынках сопряжена с риском. Результаты прошлых периодов не гарантируют будущей прибыли. Мы предоставляем технологические решения, а не инвестиционные рекомендации.',
    
    // Chat widget
    'chat.greeting': 'Привет! Я AI-ассистент Ai Tech Core. Задайте вопрос о наших услугах, ценах или технологиях.',
    'chat.placeholder': 'Напишите сообщение...',
    'chat.send': 'Отправить',
    'chat.typing': 'Печатает...',
    'chat.title': 'AI-ассистент',
    'chat.subtitle': 'Отвечаю за секунды',
  },
  
  en: {
    'meta.title': 'Ai Tech Core — AI Agents & Trading Bots',
    'meta.description': 'AI agents for business and trading bots powered by LLM. Bybit, Binance, CRM integrations.',
    
    'nav.services': 'Services',
    'nav.profits': 'Profits',
    'nav.process': 'Process',
    'nav.blog': 'Blog',
    'nav.cta': 'Start a project',
    
    'hero.badge': '🚀 MVP launch in 14 days',
    'hero.title': 'AI agents for business<br>& next-gen trading bots',
    'hero.subtitle': 'We develop, configure and support intelligent systems based on ready-made LLM models. From support automation to algorithmic trading with market sentiment analysis.',
    'hero.cta1': 'Get a consultation',
    'hero.cta2': 'View profits →',
    
    'services.title1': 'Two directions —',
    'services.title2': 'one expertise',
    'services.subtitle': 'Choose what your project needs',
    'services.tab1': '🤖 AI agents for business',
    'services.tab2': '📈 AI trading bots',
    'services.biz1.title': 'Customer service',
    'services.biz1.text': 'Smart chatbots with access to your knowledge base (RAG). Resolve disputes, process orders, work 24/7.',
    'services.biz2.title': 'Internal assistants',
    'services.biz2.text': 'Document analysis, regulations search, report generation from raw data.',
    'services.biz3.title': 'Sales bots',
    'services.biz3.text': 'Lead qualification, FAQ answers, meeting scheduling. CRM integration.',
    'services.biz4.title': 'Integrations',
    'services.biz4.text': 'We connect to 1C, Bitrix24, AmoCRM, Telegram, WhatsApp, any API.',
    'services.tr1.title': 'Sentiment Analysis',
    'services.tr1.text': 'AI scans news, Twitter/X, Telegram channels to predict volatility.',
    'services.tr2.title': 'Pattern Recognition',
    'services.tr2.text': 'Search for chart patterns and volume anomalies. ML on historical data.',
    'services.tr3.title': 'Risk Management',
    'services.tr3.text': 'Automatic position sizing and stop-losses based on volatility.',
    'services.tr4.title': 'Arbitrage & HFT',
    'services.tr4.text': 'High-frequency strategies across exchange pairs. Minimal latency.',
    
    'profits.title1': 'Profits of our',
    'profits.title2': 'Bybit bots',
    'profits.subtitle': 'Real statistics of trading strategies for the last 30 days',
    'profits.stat1': 'Average ROI in 30 days',
    'profits.stat2': 'Successful trades',
    'profits.stat3': 'Winrate',
    
    'process.title': 'How we work',
    'process.subtitle': 'Transparent process from idea to launch',
    'process.s1.title': 'Audit',
    'process.s1.text': 'We analyze the task: business process or trading hypothesis',
    'process.s2.title': 'Prototype',
    'process.s2.text': 'We create a demo or backtest on historical data',
    'process.s3.title': 'Development',
    'process.s3.text': 'API integration, databases, security setup',
    'process.s4.title': 'Launch',
    'process.s4.text': 'The model starts working, we adjust prompts',
    'process.s5.title': 'Support',
    'process.s5.text': '24/7 monitoring, updates for new API versions',
    
    'faq.title': 'Frequently asked questions',
    'faq.q1': 'Is data safe?',
    'faq.a1': 'We use isolated environments and encryption. For business, we deploy local LLMs (Llama 3) on your servers — data never leaves the company perimeter.',
    'faq.q2': 'Do you guarantee profit in trading?',
    'faq.a2': 'No. We sell a tool and technology. The market carries risks. We guarantee code reliability, transparent risk management logic and quality backtesting.',
    'faq.q3': 'How much does it cost?',
    'faq.a3': 'Cost depends on complexity. Basic chatbot — from $2000. Trading bot with backtest — from $5000. We give exact estimate after task audit.',
    'faq.q4': 'Which exchanges and AI models do you support?',
    'faq.a4': 'Bybit, Binance, OKX, Bitget, MEXC. AI: DeepSeek, GigaChat (Sber), YandexGPT, Llama 3. We work with spot, futures and options.',
    
    'contact.title1': 'Ready to hand over routine to',
    'contact.title2': 'neural network?',
    'contact.subtitle': 'Leave a request — we will contact you within 24 hours',
    
    'form.name': 'Your name',
    'form.contact': 'Contact (Telegram / Phone)',
    'form.type': 'What are you interested in?',
    'form.type1': '🤖 AI agent for business',
    'form.type2': '📈 Trading bot',
    'form.message': 'Briefly about the task',
    'form.submit': 'Submit request',
    'form.sending': 'Sending...',
    'form.success': '✓ Thank you! We will contact you within 24 hours.',
    'form.error': '✗ Submission error. Try again later or message us on Telegram.',
    
    'footer.blog': 'Blog',
    'footer.contact': 'Contacts',
    'footer.rights': 'All rights reserved.',
    'footer.disclaimer': 'Trading in financial markets involves risk. Past results do not guarantee future profits. We provide technological solutions, not investment advice.',
    
    // Chat widget
    'chat.greeting': 'Hi! I am the AI assistant of Ai Tech Core. Ask me about our services, prices or technologies.',
    'chat.placeholder': 'Type a message...',
    'chat.send': 'Send',
    'chat.typing': 'Typing...',
    'chat.title': 'AI Assistant',
    'chat.subtitle': 'Reply in seconds',
  }
};

// Текущий язык
let currentLang = localStorage.getItem('lang') || 'ru';

// Применение переводов
function applyTranslations() {
  const dict = translations[currentLang];
  document.documentElement.lang = currentLang;
  
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        // Для placeholder
      } else if (el.tagName === 'META') {
        el.setAttribute('content', dict[key]);
      } else {
        el.innerHTML = dict[key];
      }
    }
  });
  
  // Обновляем активную кнопку языка
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === currentLang);
  });
  
  // Переинициализируем чат с новым языком
  if (window.ChatWidget && window.ChatWidget.instance) {
    window.ChatWidget.instance.updateLanguage();
  }
}

// Переключение языка
function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem('lang', lang);
  applyTranslations();
}

// Инициализация переключателя
function initLangSwitcher() {
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
  });
}

// Запуск при загрузке
document.addEventListener('DOMContentLoaded', () => {
  initLangSwitcher();
  applyTranslations();
});