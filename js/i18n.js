// Map language codes to flags and names for the dropdown button
const langMap = {
  'en': { flag: '🇺🇸', name: 'EN' },
  'id': { flag: '🇮🇩', name: 'ID' },
  'zh-TW': { flag: '🇹🇼', name: '繁體中文' },
  'zh-CN': { flag: '🇨🇳', name: '简体中文' }
};

// Function to set the language and update the DOM
function setLanguage(lang) {
  if (!translations[lang]) lang = 'en';

  localStorage.setItem('preferredLanguage', lang);

  // Update the dropdown button UI
  const currentLangBtn = document.getElementById('current-lang-btn');
  if (currentLangBtn) {
    currentLangBtn.innerHTML = `<span class="flag">${langMap[lang].flag}</span> ${langMap[lang].name}`;
  }

  // Add fade effect wrapper
  const contentWrapper = document.getElementById('content-wrapper');
  if (contentWrapper) {
    contentWrapper.classList.add('lang-fade');

    // Wait for fade out, then change text and fade in
    setTimeout(() => {
      updateDOMTranslations(lang);
      contentWrapper.classList.remove('lang-fade');
    }, 100); // match CSS transition duration
  } else {
    updateDOMTranslations(lang);
  }
}

function updateDOMTranslations(lang) {
  const dict = translations[lang];

  // Update text nodes
  const elements = document.querySelectorAll('[data-i18n]');
  elements.forEach(el => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  // Update placeholders
  const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
  placeholderElements.forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (dict[key]) {
      el.setAttribute('placeholder', dict[key]);
    }
  });
}

// Function to detect language via GeoIP or Browser Settings
async function detectLanguage() {
  const savedLang = localStorage.getItem('preferredLanguage');
  if (savedLang && translations[savedLang]) {
    setLanguage(savedLang);
    return;
  }

  try {
    // Attempt GeoIP detection
    const response = await fetch('https://ipapi.co/json/');
    if (!response.ok) throw new Error('GeoIP fetch failed');
    const data = await response.json();
    const country = data.country_code;

    let detectedLang = 'en';
    if (country === 'TW' || country === 'HK' || country === 'MO') {
      detectedLang = 'zh-TW';
    } else if (country === 'CN') {
      detectedLang = 'zh-CN';
    } else if (country === 'ID') {
      detectedLang = 'id';
    }

    setLanguage(detectedLang);

  } catch (error) {
    console.warn("GeoIP detection failed, falling back to browser language", error);

    // Fallback to browser language
    const browserLang = navigator.language || navigator.userLanguage;
    let fallbackLang = 'en';

    if (browserLang.startsWith('zh')) {
      if (browserLang.toLowerCase().includes('tw') || browserLang.toLowerCase().includes('hk')) {
        fallbackLang = 'zh-TW';
      } else {
        fallbackLang = 'zh-CN';
      }
    } else if (browserLang.startsWith('id')) {
      fallbackLang = 'id';
    }

    setLanguage(fallbackLang);
  }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
  detectLanguage();
});
