(function () {
  let activeLang = 'ru';
  let activeMarket = 'europe';

  const MARKET_DETAILS = {
    europe: {
      code: 'REGION 01 // EUROPE',
      ru: 'Высокая плотность прибрежных сетей и государственные программы декарбонизации. Доступна передача эксклюзивной территориальной лицензии.',
      en: 'High coastal grid density and state decarbonization incentives. Exclusive territorial licensing and JV deployment available.'
    },
    apac: {
      code: 'REGION 02 // ASIA-PACIFIC',
      ru: 'Островные энергосистемы и высокий спрос на независимую генерацию 24/7. Открыты переговоры по локализации производства.',
      en: 'Island grid networks with strong demand for 24/7 baseload clean power. Open for localized manufacturing partnerships.'
    },
    americas: {
      code: 'REGION 03 // AMERICAS',
      ru: 'Мощнейший тихоокеанский волновой коридор от Чили до Аляски. Оптимально для промышленных кластеров мощностью от 10 МВт.',
      en: 'High-energy Pacific swell corridor from Chile to Alaska. Ideal for utility-scale clusters starting from 10 MW.'
    },
    mena: {
      code: 'REGION 04 // MENA & ISLANDS',
      ru: 'Интеграция с опреснительными комплексами и прибрежными курортными кластерами с нулевым углеродным следом.',
      en: 'Direct integration with coastal desalination plants and zero-carbon island microgrids.'
    }
  };

  function updateMarketDetail() {
    const data = MARKET_DETAILS[activeMarket];
    if (!data) return;
    const regionEl = document.getElementById('mktDetailRegion');
    const textEl = document.getElementById('mktDetailText');
    if (regionEl) regionEl.textContent = data.code;
    if (textEl) textEl.textContent = data[activeLang];
  }

  function updateEconomics() {
    const slider = document.getElementById('unitSlider');
    if (!slider) return;
    const units = parseInt(slider.value, 10) || 5;
    const mw = (units * 0.685).toFixed(1);
    const capexM = (units * 0.45).toFixed(2);
    const revM = (units * 0.476).toFixed(2);
    const paybackMo = ((capexM / revM) * 12).toFixed(1);

    const elCount = document.getElementById('unitCount');
    const elMw = document.getElementById('clusterMw');
    const elCapex = document.getElementById('resCapex');
    const elRev = document.getElementById('resRev');
    const elPayback = document.getElementById('resPayback');

    if (elCount) elCount.textContent = units;
    if (elMw) elMw.textContent = mw;
    if (elCapex) elCapex.textContent = `$${capexM}M`;
    if (elRev) elRev.textContent = `$${revM}M`;
    if (elPayback) elPayback.textContent = `${paybackMo} ${activeLang === 'ru' ? 'мес' : 'mo'}`;
  }

  function applyLang(lang) {
    if (!window.WAVE_I18N || !window.WAVE_I18N[lang]) return;
    activeLang = lang;
    document.documentElement.lang = lang;
    const dict = window.WAVE_I18N[lang];

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (dict[key]) {
        el.setAttribute('placeholder', dict[key]);
      }
    });

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const isMatch = btn.getAttribute('data-lang-btn') === lang;
      btn.classList.toggle('bg-cyanflux', isMatch);
      btn.classList.toggle('text-abyss', isMatch);
      btn.classList.toggle('text-slate-300', !isMatch);
    });

    if (typeof window.setWaveSimLang === 'function') {
      window.setWaveSimLang(lang);
    }
    updateMarketDetail();
    updateEconomics();
  }

  function openLegalModal(tabName) {
    const modal = document.getElementById('legalModal');
    if (!modal) return;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    document.querySelectorAll('.legal-pane').forEach((p) => p.classList.add('hidden'));
    const targetPane = document.getElementById(`legal-${tabName}`);
    if (targetPane) targetPane.classList.remove('hidden');

    document.querySelectorAll('.legal-tab-btn').forEach((btn) => {
      const active = btn.getAttribute('data-legal-tab') === tabName;
      btn.classList.toggle('bg-cyanflux', active);
      btn.classList.toggle('text-abyss', active);
      btn.classList.toggle('text-slate-300', !active);
    });
  }

  function closeLegalModal() {
    const modal = document.getElementById('legalModal');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  window.addEventListener('DOMContentLoaded', () => {
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    // Language Switcher
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyLang(btn.getAttribute('data-lang-btn')));
    });

    // Mobile Menu
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileBtn && mobileMenu) {
      mobileBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
      });
      document.querySelectorAll('.mobile-nav-link').forEach((link) => {
        link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
      });
    }

    // Economics Slider
    const slider = document.getElementById('unitSlider');
    if (slider) {
      slider.addEventListener('input', updateEconomics);
      updateEconomics();
    }

    // Markets Selector
    document.querySelectorAll('.market-card').forEach((card) => {
      card.addEventListener('click', () => {
        activeMarket = card.getAttribute('data-market');
        document.querySelectorAll('.market-card').forEach((c) => {
          c.classList.remove('active', 'border-cyanflux/60', 'bg-navy');
          c.classList.add('border-slate-800', 'bg-navy/60');
        });
        card.classList.add('active', 'border-cyanflux/60', 'bg-navy');
        card.classList.remove('border-slate-800', 'bg-navy/60');
        updateMarketDetail();
      });
    });

    // 152-FZ Form Validation
    const consentCheck = document.getElementById('consentCheck');
    const submitBtn = document.getElementById('submitBtn');
    const investorForm = document.getElementById('investorForm');
    const formSuccess = document.getElementById('formSuccess');

    if (consentCheck && submitBtn) {
      consentCheck.addEventListener('change', () => {
        submitBtn.disabled = !consentCheck.checked;
      });
    }

    if (investorForm) {
      investorForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (consentCheck && !consentCheck.checked) return;
        if (formSuccess) formSuccess.classList.remove('hidden');
        investorForm.reset();
        if (submitBtn) submitBtn.disabled = true;
      });
    }

    // Cookie Banner
    const cookieBanner = document.getElementById('cookieBanner');
    const acceptCookieBtn = document.getElementById('acceptCookieBtn');
    if (cookieBanner && !localStorage.getItem('cookie_consent_accepted')) {
      cookieBanner.classList.remove('hidden');
    }
    if (acceptCookieBtn && cookieBanner) {
      acceptCookieBtn.addEventListener('click', () => {
        localStorage.setItem('cookie_consent_accepted', 'true');
        cookieBanner.classList.add('hidden');
      });
    }

    // Legal Modal Triggers
    document.querySelectorAll('[data-open-legal]').forEach((el) => {
      el.addEventListener('click', () => openLegalModal(el.getAttribute('data-open-legal')));
    });
    document.querySelectorAll('.legal-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => openLegalModal(btn.getAttribute('data-legal-tab')));
    });
    const closeLegalBtn = document.getElementById('closeLegalBtn');
    const legalModal = document.getElementById('legalModal');
    if (closeLegalBtn) closeLegalBtn.addEventListener('click', closeLegalModal);
    if (legalModal) {
      legalModal.addEventListener('click', (e) => {
        if (e.target === legalModal) closeLegalModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLegalModal();
    });
  });
})();
