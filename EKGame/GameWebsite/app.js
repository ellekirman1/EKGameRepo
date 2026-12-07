(() => {
  // Top ten by total speakers (native and second-language), Ethnologue 2025:
  // https://lilata.com/en/blog/most-spoken-languages-in-the-world/
  const languages = {
    en: ['English', 'Play Guessit', 'Settings', 'Dark mode', 'Light', 'Dark', 'Language', 'Back to home'],
    'zh-Hans': ['普通话', '玩 Guessit', '设置', '深色模式', '浅色', '深色', '语言', '返回首页'],
    hi: ['हिन्दी', 'Guessit खेलें', 'सेटिंग्स', 'डार्क मोड', 'हल्का', 'गहरा', 'भाषा', 'होम पर वापस जाएँ'],
    es: ['Español', 'Jugar a Guessit', 'Ajustes', 'Modo oscuro', 'Claro', 'Oscuro', 'Idioma', 'Volver al inicio'],
    ar: ['العربية', 'العب Guessit', 'الإعدادات', 'الوضع الداكن', 'فاتح', 'داكن', 'اللغة', 'العودة إلى الرئيسية'],
    fr: ['Français', 'Jouer à Guessit', 'Paramètres', 'Mode sombre', 'Clair', 'Sombre', 'Langue', 'Retour à l’accueil'],
    bn: ['বাংলা', 'Guessit খেলুন', 'সেটিংস', 'ডার্ক মোড', 'হালকা', 'গাঢ়', 'ভাষা', 'হোমে ফিরে যান'],
    pt: ['Português', 'Jogar Guessit', 'Configurações', 'Modo escuro', 'Claro', 'Escuro', 'Idioma', 'Voltar ao início'],
    ru: ['Русский', 'Играть в Guessit', 'Настройки', 'Тёмный режим', 'Светлая', 'Тёмная', 'Язык', 'На главную'],
    ur: ['اردو', 'Guessit کھیلیں', 'ترتیبات', 'ڈارک موڈ', 'روشن', 'تاریک', 'زبان', 'مرکزی صفحے پر واپس جائیں']
  };
  const usernameLabels = {
    en: 'Enter Username', 'zh-Hans': '输入用户名', hi: 'उपयोगकर्ता नाम दर्ज करें',
    es: 'Introduce tu nombre de usuario', ar: 'أدخل اسم المستخدم', fr: 'Saisissez un nom d’utilisateur',
    bn: 'ব্যবহারকারীর নাম লিখুন', pt: 'Digite seu nome de usuário', ru: 'Введите имя пользователя', ur: 'صارف نام درج کریں'
  };
  function read(key, fallback) {
    try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Keep controls working when storage is unavailable. */ }
  }
  let language = read('guessit-language', 'en');
  if (!Object.hasOwn(languages, language)) language = 'en';
  let theme = read('guessit-theme', 'light') === 'dark' ? 'dark' : 'light';
  const dropdown = document.querySelector('#language');
  const toggle = document.querySelector('#dark-mode');
  function render() {
    const [, play, settings, dark, light, darkName, languageLabel, back] = languages[language];
    const words = { play, settings, dark, language: languageLabel, back, username: usernameLabels[language] };
    document.documentElement.lang = language;
    document.documentElement.dir = ['ar', 'ur'].includes(language) ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = theme;
    document.title = document.body.dataset.page === 'settings' ? `${settings} | Guessit` : 'Guessit';
    document.querySelectorAll('[data-i18n]').forEach(element => { element.textContent = words[element.dataset.i18n]; });
    document.querySelectorAll('[data-label]').forEach(element => {
      element.setAttribute('aria-label', words[element.dataset.label]);
      element.title = words[element.dataset.label];
    });
    if (toggle) toggle.checked = theme === 'dark';
    const status = document.querySelector('#theme-status');
    if (status) status.textContent = theme === 'dark' ? darkName : light;
    if (dropdown) {
      dropdown.replaceChildren();
      let names;
      try { names = new Intl.DisplayNames([language], { type: 'language' }); } catch { /* Native labels remain available. */ }
      Object.entries(languages).forEach(([code, values]) => {
        const option = document.createElement('option');
        option.value = code;
        const translated = names ? names.of(code) : values[0];
        option.textContent = translated === values[0] ? translated : `${translated} — ${values[0]}`;
        dropdown.append(option);
      });
      dropdown.value = language;
    }
  }
  toggle?.addEventListener('change', () => {
    theme = toggle.checked ? 'dark' : 'light';
    save('guessit-theme', theme);
    render();
  });
  dropdown?.addEventListener('change', () => {
    language = dropdown.value;
    save('guessit-language', language);
    render();
  });
  const playForm = document.querySelector('#play-form');
  if (playForm) {
    const username = document.querySelector('#username');
    const playButton = playForm.querySelector('button');
    const updatePlayButton = () => { playButton.disabled = !username.value.trim(); };
    username.addEventListener('input', updatePlayButton);
    username.addEventListener('change', updatePlayButton);
    window.addEventListener('pageshow', updatePlayButton);
    playForm.addEventListener('submit', (event) => {
      event.preventDefault();
      updatePlayButton();
      if (playButton.disabled) {
        username.focus();
        return;
      }
      save('guessit-username', username.value.trim());
      window.location.assign('guessit.html');
    });
    updatePlayButton();
  }
  if (document.body.dataset.page === 'settings') {
    const destination = new URLSearchParams(window.location.search).get('from') === 'guessit'
      ? 'guessit.html' : 'index.html';
    document.addEventListener('click', (event) => {
      if (event.target.closest('.settings-panel')) return;
      event.preventDefault();
      window.location.assign(destination);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && event.target.tagName !== 'SELECT') {
        window.location.assign(destination);
      }
    });
  }
  render();
})();
