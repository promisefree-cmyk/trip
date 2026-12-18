/* ============================================================================
   Rooton 3D PRO Studio 2.0 — Brand & Theme Customization Store
   Module: window.RootonBrand
   Storage: localStorage['rooton_pro_brand_v2']
   Two-way sync: localStorage['rooton_pro_clinic_v1'] & ['rbh_atlas_clinic_profile_v1']
   ============================================================================ */
(function (global) {
  'use strict';

  const STORAGE_KEY_BRAND = 'rooton_pro_brand_v2';
  const STORAGE_KEY_CLINIC_PRIMARY = 'rooton_pro_clinic_v1';
  const STORAGE_KEY_CLINIC_LEGACY = 'rbh_atlas_clinic_profile_v1';
  const STYLE_TAG_ID = 'rooton-brand-store-styles';

  const THEMES = {
    emerald: {
      id: 'emerald',
      name: '深緑 × ゴールド',
      subtitle: '上質サロン・標準',
      badge: '標準',
      bg: '#0C1411',
      surface: '#121D19',
      surface2: '#182621',
      ink: '#F4EFE6',
      inkSoft: '#B8B2A6',
      inkDim: '#8D887E',
      gold: '#E5C882',
      forest: '#1E4433',
      border: 'rgba(244,239,230,0.12)',
      isLight: false,
      canvasBgTop: '#10201A',
      canvasBgMid: '#0C1411',
      canvasBgBot: '#080E0C',
      canvasCard: '#121E19',
      red: '#D6454D',
      redSoft: '#F39AA0',
      blue: '#6487A8',
      blueSoft: '#A8CCE9',
      positive: '#56C898',
    },
    navy: {
      id: 'navy',
      name: 'ロイヤルネイビー',
      subtitle: 'スポーツ・端正な印象',
      badge: '端正',
      bg: '#0A111D',
      surface: '#111B2E',
      surface2: '#182640',
      ink: '#F3F6FB',
      inkSoft: '#B4C0D4',
      inkDim: '#7E8EA8',
      gold: '#DFC99B',
      forest: '#1D3A66',
      border: 'rgba(220,232,250,0.14)',
      isLight: false,
      canvasBgTop: '#101D33',
      canvasBgMid: '#0A111D',
      canvasBgBot: '#070C15',
      canvasCard: '#121E33',
      red: '#D84E57',
      redSoft: '#F5A2A8',
      blue: '#6B98C8',
      blueSoft: '#B0D2F2',
      positive: '#5AC4A8',
    },
    ivory: {
      id: 'ivory',
      name: 'ウォームリネン',
      subtitle: '美容整体・明るい空間',
      badge: '明色',
      bg: '#F7F3EC',
      surface: '#FFFFFF',
      surface2: '#EFE9DE',
      ink: '#1B241F',
      inkSoft: '#4D5750',
      inkDim: '#737B74',
      gold: '#9E7628',
      forest: '#1B3B2B',
      border: 'rgba(27,36,31,0.13)',
      isLight: true,
      canvasBgTop: '#FBF8F2',
      canvasBgMid: '#F5EFE4',
      canvasBgBot: '#ECE4D5',
      canvasCard: '#FFFFFF',
      red: '#B8333B',
      redSoft: '#9D2D34',
      blue: '#3A6288',
      blueSoft: '#2E5172',
      positive: '#1F7A54',
    },
    noir: {
      id: 'noir',
      name: '漆黒 × シルバー',
      subtitle: 'ジム・高級プライベート院',
      badge: '漆黒',
      bg: '#0B0B0D',
      surface: '#15161A',
      surface2: '#1F2127',
      ink: '#F5F6F8',
      inkSoft: '#B5B9C2',
      inkDim: '#838894',
      gold: '#D6DBE3',
      forest: '#2B303A',
      border: 'rgba(245,246,248,0.13)',
      isLight: false,
      canvasBgTop: '#141519',
      canvasBgMid: '#0B0B0D',
      canvasBgBot: '#070709',
      canvasCard: '#15161B',
      red: '#D94B53',
      redSoft: '#F2A0A6',
      blue: '#7596B8',
      blueSoft: '#B4CCE4',
      positive: '#68C9A2',
    },
  };

  const THEME_ORDER = ['emerald', 'navy', 'ivory', 'noir'];

  const DEFAULTS = {
    clinicName: 'Rooton カイロプラクティック',
    appTitle: 'Rooton 3D',
    appTitleManual: false,
    practitionerName: 'Mrボディハック（WHO基準カイロプラクター）',
    bookingUrl: 'https://rootonchiro.com/',
    bookingLabel: 'ご予約・LINE相談はQRから',
    defaultMemo: 'お風呂あがりに1日1回、呼吸を止めずにやさしくお試しください。',
    logoDataUrl: '',
    theme: 'emerald',
    updatedAt: 0,
  };

  const listeners = new Set();
  let lastSyncedClinicSnapshot = '';
  let cachedState = null;

  /* --------------------------------------------------------------------------
     Helpers
     -------------------------------------------------------------------------- */
  function safeJsonParse(raw) {
    if (!raw || typeof raw !== 'string') return null;
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function storageGet(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(key, value);
        return true;
      }
    } catch (_) {}
    return false;
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function deriveAppTitle(clinicName) {
    const clean = String(clinicName || '').trim();
    if (!clean) return DEFAULTS.appTitle;
    if (/3D/i.test(clean)) return clean.slice(0, 22);
    const firstToken = clean.split(/[\s\u3000・｜|／/]+/)[0] || clean;
    const base = firstToken.length >= 2 && firstToken.length <= 14
      ? firstToken
      : clean.slice(0, 12);
    return `${base} 3D`;
  }

  function normalizeTheme(themeId) {
    return THEMES[themeId] ? themeId : DEFAULTS.theme;
  }

  function normalizeState(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const clinicName = typeof src.clinicName === 'string' && src.clinicName.trim()
      ? src.clinicName.trim()
      : DEFAULTS.clinicName;
    const appTitleManual = Boolean(src.appTitleManual);
    const rawAppTitle = typeof src.appTitle === 'string' ? src.appTitle.trim() : '';
    const appTitle = rawAppTitle
      ? rawAppTitle
      : deriveAppTitle(clinicName);

    return {
      clinicName,
      appTitle,
      appTitleManual,
      practitionerName: typeof src.practitionerName === 'string'
        ? src.practitionerName
        : DEFAULTS.practitionerName,
      bookingUrl: typeof src.bookingUrl === 'string' && src.bookingUrl.trim()
        ? src.bookingUrl.trim()
        : DEFAULTS.bookingUrl,
      bookingLabel: typeof src.bookingLabel === 'string' && src.bookingLabel.trim()
        ? src.bookingLabel.trim()
        : DEFAULTS.bookingLabel,
      defaultMemo: typeof src.defaultMemo === 'string'
        ? src.defaultMemo
        : DEFAULTS.defaultMemo,
      logoDataUrl: typeof src.logoDataUrl === 'string' && src.logoDataUrl.startsWith('data:image/')
        ? src.logoDataUrl
        : '',
      theme: normalizeTheme(src.theme),
      updatedAt: Number(src.updatedAt) || 0,
    };
  }

  function readExternalClinicRaw() {
    const primary = safeJsonParse(storageGet(STORAGE_KEY_CLINIC_PRIMARY));
    if (primary) return { source: STORAGE_KEY_CLINIC_PRIMARY, data: primary };
    const legacy = safeJsonParse(storageGet(STORAGE_KEY_CLINIC_LEGACY));
    if (legacy) return { source: STORAGE_KEY_CLINIC_LEGACY, data: legacy };
    return null;
  }

  function clinicFingerprint(c) {
    if (!c) return '';
    return JSON.stringify([
      c.clinic || '',
      c.staff || '',
      c.url || '',
      c.memo || '',
    ]);
  }

  function syncToClinicStorages(state) {
    const existingPrimary = safeJsonParse(storageGet(STORAGE_KEY_CLINIC_PRIMARY)) || {};
    const existingLegacy = safeJsonParse(storageGet(STORAGE_KEY_CLINIC_LEGACY)) || {};
    const preservedClient = existingPrimary.client || existingLegacy.client || '';

    const clinicPayload = {
      clinic: state.clinicName,
      staff: state.practitionerName,
      client: preservedClient,
      url: state.bookingUrl,
      memo: state.defaultMemo,
    };

    const serialized = JSON.stringify(clinicPayload);
    storageSet(STORAGE_KEY_CLINIC_PRIMARY, serialized);
    storageSet(STORAGE_KEY_CLINIC_LEGACY, serialized);
    lastSyncedClinicSnapshot = clinicFingerprint(clinicPayload);
  }

  function loadStateFromStorage() {
    const brandRaw = safeJsonParse(storageGet(STORAGE_KEY_BRAND));
    const extClinic = readExternalClinicRaw();

    let state = normalizeState(brandRaw || DEFAULTS);

    if (!brandRaw && extClinic && extClinic.data) {
      const c = extClinic.data;
      const mergedClinic = typeof c.clinic === 'string' && c.clinic.trim()
        ? c.clinic.trim()
        : state.clinicName;
      state = normalizeState({
        ...state,
        clinicName: mergedClinic,
        appTitle: deriveAppTitle(mergedClinic),
        appTitleManual: false,
        practitionerName: typeof c.staff === 'string' ? c.staff : state.practitionerName,
        bookingUrl: typeof c.url === 'string' && c.url.trim() ? c.url.trim() : state.bookingUrl,
        defaultMemo: typeof c.memo === 'string' ? c.memo : state.defaultMemo,
      });
      lastSyncedClinicSnapshot = clinicFingerprint(c);
    } else if (extClinic && extClinic.data) {
      const fp = clinicFingerprint(extClinic.data);
      if (lastSyncedClinicSnapshot && fp !== lastSyncedClinicSnapshot) {
        const c = extClinic.data;
        const nextClinic = typeof c.clinic === 'string' && c.clinic.trim()
          ? c.clinic.trim()
          : state.clinicName;
        const nextAppTitle = state.appTitleManual
          ? state.appTitle
          : deriveAppTitle(nextClinic);
        state = normalizeState({
          ...state,
          clinicName: nextClinic,
          appTitle: nextAppTitle,
          practitionerName: typeof c.staff === 'string' ? c.staff : state.practitionerName,
          bookingUrl: typeof c.url === 'string' && c.url.trim() ? c.url.trim() : state.bookingUrl,
          defaultMemo: typeof c.memo === 'string' ? c.memo : state.defaultMemo,
          updatedAt: Date.now(),
        });
        storageSet(STORAGE_KEY_BRAND, JSON.stringify(state));
        syncToClinicStorages(state);
      } else {
        lastSyncedClinicSnapshot = fp;
      }
    }

    cachedState = state;
    return state;
  }

  function get() {
    const state = loadStateFromStorage();
    return { ...state };
  }

  function notifyListeners(state) {
    const copy = { ...state };
    listeners.forEach((cb) => {
      try {
        cb(copy);
      } catch (_) {}
    });
  }

  function syncLegacyQrInputs(state) {
    if (typeof document === 'undefined') return;
    const map = [
      ['qr-clinic', state.clinicName],
      ['qr-staff', state.practitionerName],
      ['qr-url', state.bookingUrl],
      ['qr-memo', state.defaultMemo],
    ];
    map.forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el && el.value !== val) {
        el.value = val;
      }
    });
  }

  function save(patch) {
    const current = get();
    const input = patch && typeof patch === 'object' ? patch : {};
    const next = { ...current };

    let clinicChanged = false;
    if (typeof input.clinicName === 'string') {
      const trimmed = input.clinicName.trim();
      const resolvedClinic = trimmed || DEFAULTS.clinicName;
      if (resolvedClinic !== current.clinicName) clinicChanged = true;
      next.clinicName = resolvedClinic;
    }

    if (typeof input.appTitleManual === 'boolean') {
      next.appTitleManual = input.appTitleManual;
    }

    if (typeof input.appTitle === 'string') {
      const trimmedTitle = input.appTitle.trim();
      if (!trimmedTitle) {
        next.appTitleManual = false;
        next.appTitle = deriveAppTitle(next.clinicName);
      } else {
        next.appTitle = trimmedTitle;
        if (input.appTitleManual !== false) {
          next.appTitleManual = trimmedTitle !== deriveAppTitle(next.clinicName);
        }
      }
    } else if (clinicChanged && !next.appTitleManual) {
      next.appTitle = deriveAppTitle(next.clinicName);
    }

    if (typeof input.practitionerName === 'string') {
      next.practitionerName = input.practitionerName;
    }
    if (typeof input.bookingUrl === 'string') {
      next.bookingUrl = input.bookingUrl.trim() || DEFAULTS.bookingUrl;
    }
    if (typeof input.bookingLabel === 'string') {
      next.bookingLabel = input.bookingLabel.trim() || DEFAULTS.bookingLabel;
    }
    if (typeof input.defaultMemo === 'string') {
      next.defaultMemo = input.defaultMemo;
    }
    if (typeof input.logoDataUrl === 'string') {
      next.logoDataUrl = input.logoDataUrl.startsWith('data:image/')
        ? input.logoDataUrl
        : '';
    }
    if (typeof input.theme === 'string') {
      next.theme = normalizeTheme(input.theme);
    }

    next.updatedAt = Date.now();
    const normalized = normalizeState(next);
    cachedState = normalized;

    storageSet(STORAGE_KEY_BRAND, JSON.stringify(normalized));
    syncToClinicStorages(normalized);
    applyToDom();
    syncLegacyQrInputs(normalized);
    notifyListeners(normalized);
    return { ...normalized };
  }

  function getCanvasPalette() {
    const state = cachedState || get();
    const theme = THEMES[state.theme] || THEMES.emerald;
    return {
      ...theme,
      mutedLine: theme.isLight ? 'rgba(27,36,31,0.16)' : 'rgba(244,239,230,0.14)',
      goldSoft: theme.isLight ? 'rgba(158,118,40,0.16)' : 'rgba(229,200,130,0.16)',
      badgeInk: theme.isLight ? '#FFFFFF' : '#0B0F0D',
    };
  }

  /* --------------------------------------------------------------------------
     DOM Theme & Header Application
     -------------------------------------------------------------------------- */
  function injectStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById(STYLE_TAG_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_TAG_ID;
    style.textContent = `
      /* Light theme compatibility bridge for parent studio surfaces */
      [data-brand-theme="ivory"] .stage-shell,
      [data-brand-theme="ivory"] .card,
      [data-brand-theme="ivory"] .modal-card {
        box-shadow: 0 10px 28px rgba(27, 36, 31, 0.08);
      }
      [data-brand-theme="ivory"] .stage-status-bar {
        background: linear-gradient(180deg, #FBF8F2 0%, #EFE9DE 100%);
      }
      [data-brand-theme="ivory"] .view-tab.is-active {
        color: #FFFFFF;
      }
      [data-brand-theme="ivory"] .tier-chip.is-pro {
        color: #FFFFFF;
      }

      /* Brand Logo in Header */
      #brand-logo-img {
        width: 24px;
        height: 24px;
        object-fit: contain;
        border-radius: 6px;
        flex-shrink: 0;
        display: none;
      }
      #brand-logo-img.is-visible {
        display: inline-block;
      }

      /* Brand Settings Module UI */
      .rb-wrap {
        display: flex;
        flex-direction: column;
        gap: 14px;
        color: var(--ink, #F4EFE6);
        width: 100%;
        max-width: 100%;
      }
      .rb-card {
        background: var(--surface, #121D19);
        border: 1px solid var(--border, rgba(244,239,230,0.12));
        border-radius: 18px;
        padding: 15px;
      }
      .rb-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }
      .rb-title {
        font-family: var(--serif, Georgia, serif);
        font-size: 16px;
        font-weight: 600;
        letter-spacing: 0.02em;
        color: var(--ink, #F4EFE6);
      }
      .rb-sub {
        font-size: 12.5px;
        line-height: 1.55;
        color: var(--ink-soft, #B8B2A6);
        margin-bottom: 12px;
      }
      .rb-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.04em;
        padding: 4px 9px;
        border-radius: 999px;
        background: var(--surface-2, #182621);
        border: 1px solid var(--border, rgba(244,239,230,0.12));
        color: var(--gold, #E5C882);
        white-space: nowrap;
      }
      .rb-badge.is-locked {
        color: var(--ink-soft, #B8B2A6);
      }

      /* Live Preview Card */
      .rb-preview {
        border-radius: 16px;
        border: 1px solid var(--border, rgba(244,239,230,0.12));
        padding: 14px;
        background: var(--surface-2, #182621);
        transition: background 0.2s ease, border-color 0.2s ease, color 0.2s ease;
      }
      .rb-preview-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-bottom: 10px;
        margin-bottom: 10px;
        border-bottom: 1px solid var(--border, rgba(244,239,230,0.12));
      }
      .rb-preview-brand {
        display: flex;
        align-items: center;
        gap: 9px;
        min-width: 0;
        flex: 1;
      }
      .rb-preview-logo {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        object-fit: contain;
        background: rgba(255,255,255,0.06);
        border: 1px solid var(--border, rgba(244,239,230,0.12));
        padding: 3px;
        flex-shrink: 0;
      }
      .rb-preview-logo-empty {
        width: 34px;
        height: 34px;
        border-radius: 8px;
        border: 1px dashed var(--border, rgba(244,239,230,0.2));
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 700;
        color: var(--gold, #E5C882);
        flex-shrink: 0;
      }
      .rb-preview-name-col {
        min-width: 0;
        flex: 1;
      }
      .rb-preview-app {
        font-family: var(--serif, Georgia, serif);
        font-size: 15px;
        font-weight: 600;
        color: var(--ink, #F4EFE6);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .rb-preview-clinic {
        font-size: 11.5px;
        color: var(--gold, #E5C882);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 1px;
      }
      .rb-preview-chip {
        font-size: 10px;
        font-weight: 700;
        padding: 4px 8px;
        border-radius: 999px;
        background: var(--forest, #1E4433);
        color: #FFFFFF;
        white-space: nowrap;
      }
      .rb-preview-meta {
        display: flex;
        flex-direction: column;
        gap: 4px;
        font-size: 12px;
        line-height: 1.5;
        color: var(--ink-soft, #B8B2A6);
      }
      .rb-preview-url {
        font-size: 11.5px;
        color: var(--ink-dim, #8D887E);
        word-break: break-all;
      }

      /* 4 Salon Theme Cards */
      .rb-theme-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }
      .rb-theme-btn {
        appearance: none;
        text-align: left;
        width: 100%;
        min-height: 92px;
        padding: 11px;
        border-radius: 14px;
        border: 1.5px solid var(--border, rgba(244,239,230,0.14));
        background: var(--surface-2, #182621);
        color: var(--ink, #F4EFE6);
        cursor: pointer;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 8px;
        transition: transform 0.14s ease, border-color 0.18s ease, box-shadow 0.18s ease;
      }
      .rb-theme-btn:active {
        transform: scale(0.985);
      }
      .rb-theme-btn.is-active {
        border-color: var(--gold, #E5C882);
        box-shadow: 0 0 0 2px rgba(229, 200, 130, 0.22);
      }
      .rb-swatch-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .rb-swatches {
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .rb-swatch {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 1px solid rgba(128,128,128,0.35);
        flex-shrink: 0;
      }
      .rb-theme-check {
        font-size: 11px;
        font-weight: 700;
        color: var(--gold, #E5C882);
        white-space: nowrap;
      }
      .rb-theme-name {
        font-size: 13px;
        font-weight: 700;
        color: var(--ink, #F4EFE6);
        line-height: 1.3;
      }
      .rb-theme-sub {
        font-size: 11px;
        color: var(--ink-dim, #8D887E);
        line-height: 1.35;
      }

      /* Logo Upload Row */
      .rb-logo-row {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
      }
      .rb-logo-box {
        width: 68px;
        height: 68px;
        border-radius: 14px;
        border: 1px solid var(--border, rgba(244,239,230,0.16));
        background: var(--surface-2, #182621);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        flex-shrink: 0;
      }
      .rb-logo-box img {
        max-width: 58px;
        max-height: 58px;
        object-fit: contain;
        display: block;
      }
      .rb-logo-placeholder {
        font-size: 11px;
        color: var(--ink-dim, #8D887E);
        text-align: center;
        line-height: 1.3;
      }
      .rb-logo-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        flex: 1;
        min-width: 180px;
      }
      .rb-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 44px;
        padding: 10px 14px;
        border-radius: 12px;
        border: 1px solid var(--border, rgba(244,239,230,0.16));
        background: var(--surface-2, #182621);
        color: var(--ink, #F4EFE6);
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        transition: opacity 0.16s ease, border-color 0.16s ease;
      }
      .rb-btn:active { opacity: 0.85; }
      .rb-btn-primary {
        background: var(--forest, #1E4433);
        border-color: var(--gold, #E5C882);
        color: #FFFFFF;
      }
      .rb-btn-danger {
        color: var(--red-soft, #F39AA0);
      }
      .rb-btn:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }

      /* Form Inputs (16px+ prevents mobile auto-zoom, 44px+ tap height) */
      .rb-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .rb-field {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }
      .rb-label {
        font-size: 12.5px;
        font-weight: 700;
        color: var(--ink-soft, #B8B2A6);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .rb-hint {
        font-size: 11px;
        font-weight: 500;
        color: var(--ink-dim, #8D887E);
      }
      .rb-input,
      .rb-textarea {
        width: 100%;
        min-height: 44px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--border, rgba(244,239,230,0.16));
        background: var(--surface-2, #182621);
        color: var(--ink, #F4EFE6);
        font-family: inherit;
        font-size: 16px;
        line-height: 1.45;
        outline: none;
        transition: border-color 0.16s ease;
      }
      .rb-input:focus,
      .rb-textarea:focus {
        border-color: var(--gold, #E5C882);
      }
      .rb-textarea {
        min-height: 76px;
        resize: vertical;
      }
      .rb-footer-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
        padding-top: 6px;
      }
      .rb-status {
        font-size: 12px;
        color: var(--gold, #E5C882);
        min-height: 18px;
      }
      .rb-file-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        opacity: 0;
        pointer-events: none;
      }
    `;
    document.head.appendChild(style);
  }

  function applyToDom() {
    if (typeof document === 'undefined') return get();
    injectStyles();

    const state = get();
    const theme = THEMES[state.theme] || THEMES.emerald;
    const root = document.documentElement;

    root.setAttribute('data-brand-theme', theme.id);
    root.style.setProperty('--bg', theme.bg);
    root.style.setProperty('--surface', theme.surface);
    root.style.setProperty('--surface-2', theme.surface2);
    root.style.setProperty('--ink', theme.ink);
    root.style.setProperty('--ink-soft', theme.inkSoft);
    root.style.setProperty('--ink-dim', theme.inkDim);
    root.style.setProperty('--gold', theme.gold);
    root.style.setProperty('--forest', theme.forest);
    root.style.setProperty('--border', theme.border);
    root.style.setProperty('--red', theme.red);
    root.style.setProperty('--red-soft', theme.redSoft);
    root.style.setProperty('--blue', theme.blue);
    root.style.setProperty('--blue-soft', theme.blueSoft);

    let metaTheme = document.querySelector('meta[name="theme-color"]');
    if (!metaTheme && document.head) {
      metaTheme = document.createElement('meta');
      metaTheme.setAttribute('name', 'theme-color');
      document.head.appendChild(metaTheme);
    }
    if (metaTheme) {
      metaTheme.setAttribute('content', theme.bg);
    }

    const titleEl = document.getElementById('brand-title-text');
    if (titleEl) {
      titleEl.textContent = state.appTitle || deriveAppTitle(state.clinicName);
    }

    const logoEl = document.getElementById('brand-logo-img');
    if (logoEl) {
      if (state.logoDataUrl) {
        logoEl.hidden = false;
        logoEl.src = state.logoDataUrl;
        logoEl.alt = state.clinicName;
        logoEl.style.display = 'inline-block';
        logoEl.classList.add('is-visible');
      } else {
        logoEl.hidden = true;
        logoEl.removeAttribute('src');
        logoEl.alt = '';
        logoEl.style.display = 'none';
        logoEl.classList.remove('is-visible');
      }
    }

    return state;
  }

  /* --------------------------------------------------------------------------
     Logo Image Processing (max 256px PNG)
     -------------------------------------------------------------------------- */
  function loadFileAsImage(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('画像ファイルが見つかりません。'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('画像の読み込みに失敗しました。'));
      reader.onload = () => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('対応していない画像形式です。'));
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  function resizeLogoToPng(img, maxSide) {
    const srcW = img.naturalWidth || img.width || 1;
    const srcH = img.naturalHeight || img.height || 1;
    const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
    const w = Math.max(1, Math.round(srcW * scale));
    const h = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/png');
  }

  function uploadLogoFile(file) {
    return loadFileAsImage(file).then((img) => {
      let dataUrl = resizeLogoToPng(img, 256);
      if (dataUrl.length > 260000) {
        dataUrl = resizeLogoToPng(img, 180);
      }
      save({ logoDataUrl: dataUrl });
      return dataUrl;
    });
  }

  function clearLogo() {
    save({ logoDataUrl: '' });
  }

  function reset() {
    const fresh = normalizeState({
      ...DEFAULTS,
      updatedAt: Date.now(),
    });
    cachedState = fresh;
    storageSet(STORAGE_KEY_BRAND, JSON.stringify(fresh));
    syncToClinicStorages(fresh);
    applyToDom();
    syncLegacyQrInputs(fresh);
    notifyListeners(fresh);
    return { ...fresh };
  }

  function onChange(cb) {
    if (typeof cb !== 'function') return function () {};
    listeners.add(cb);
    return function unsubscribe() {
      listeners.delete(cb);
    };
  }

  /* --------------------------------------------------------------------------
     Settings UI Mount
     -------------------------------------------------------------------------- */
  function mountSettingsUi(containerEl, bridge) {
    if (!containerEl) return null;
    injectStyles();

    const safeBridge = bridge && typeof bridge === 'object' ? bridge : {};
    const isProTier = () => {
      if (typeof safeBridge.getTier === 'function') {
        return safeBridge.getTier() === 'pro';
      }
      return true;
    };
    const ensureProAccess = () => {
      if (isProTier()) return true;
      if (typeof safeBridge.requirePro === 'function') {
        return Boolean(safeBridge.requirePro('pro_brand'));
      }
      return false;
    };

    const state = get();
    const proNow = isProTier();

    containerEl.innerHTML = `
      <div class="rb-wrap">
        <section class="rb-card">
          <div class="rb-head">
            <h3 class="rb-title">自院ブランド＆テーマ設定</h3>
            <span class="rb-badge${proNow ? '' : ' is-locked'}" data-rb-tier-badge>
              ${proNow ? 'PRO 有効' : 'PRO 限定機能'}
            </span>
          </div>
          <p class="rb-sub">
            院名・ロゴ・4つの空間テーマを登録すると、アプリ画面・姿勢チェック比較シート・QR説明書すべてに自動で反映されます。
          </p>

          <div class="rb-preview" data-rb-preview>
            <div class="rb-preview-bar">
              <div class="rb-preview-brand">
                <span data-rb-preview-logo-slot></span>
                <div class="rb-preview-name-col">
                  <div class="rb-preview-app" data-rb-preview-app></div>
                  <div class="rb-preview-clinic" data-rb-preview-clinic></div>
                </div>
              </div>
              <span class="rb-preview-chip" data-rb-preview-theme-chip></span>
            </div>
            <div class="rb-preview-meta">
              <div data-rb-preview-staff></div>
              <div data-rb-preview-label></div>
              <div class="rb-preview-url" data-rb-preview-url></div>
            </div>
          </div>
        </section>

        <section class="rb-card">
          <div class="rb-head">
            <h3 class="rb-title">サロン空間テーマ（4種類）</h3>
            <span class="rb-hint">タップで即時切替</span>
          </div>
          <div class="rb-theme-grid" data-rb-theme-grid>
            ${THEME_ORDER.map((id) => {
              const t = THEMES[id];
              return `
                <button type="button" class="rb-theme-btn" data-rb-theme="${t.id}">
                  <div class="rb-swatch-row">
                    <span class="rb-swatches">
                      <span class="rb-swatch" style="background:${t.bg}"></span>
                      <span class="rb-swatch" style="background:${t.surface}"></span>
                      <span class="rb-swatch" style="background:${t.gold}"></span>
                      <span class="rb-swatch" style="background:${t.forest}"></span>
                    </span>
                    <span class="rb-theme-check" data-rb-check="${t.id}"></span>
                  </div>
                  <div>
                    <div class="rb-theme-name">${escapeHtml(t.name)}</div>
                    <div class="rb-theme-sub">${escapeHtml(t.subtitle)}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </section>

        <section class="rb-card">
          <div class="rb-head">
            <h3 class="rb-title">自院ロゴマーク</h3>
            <span class="rb-hint">PNG/JPG・自動で256px以下に調整</span>
          </div>
          <div class="rb-logo-row">
            <div class="rb-logo-box" data-rb-logo-box></div>
            <div class="rb-logo-actions">
              <button type="button" class="rb-btn rb-btn-primary" data-rb-logo-pick>ロゴ画像を選ぶ</button>
              <button type="button" class="rb-btn rb-btn-danger" data-rb-logo-clear>ロゴを外す</button>
              <input type="file" accept="image/*" class="rb-file-hidden" data-rb-logo-input />
            </div>
          </div>
        </section>

        <section class="rb-card">
          <div class="rb-head">
            <h3 class="rb-title">院名・担当・QR案内情報</h3>
            <span class="rb-hint">QR説明書とも自動連動</span>
          </div>
          <div class="rb-form">
            <label class="rb-field">
              <span class="rb-label">院名・サロン名</span>
              <input type="text" class="rb-input" data-rb-field="clinicName" maxlength="60" placeholder="例：〇〇カイロプラクティック" />
            </label>

            <label class="rb-field">
              <span class="rb-label">
                <span>ヘッダー表示名</span>
                <span class="rb-hint">空欄で院名から自動生成</span>
              </span>
              <input type="text" class="rb-input" data-rb-field="appTitle" maxlength="32" placeholder="例：〇〇 3D" />
            </label>

            <label class="rb-field">
              <span class="rb-label">担当・監修名</span>
              <input type="text" class="rb-input" data-rb-field="practitionerName" maxlength="64" placeholder="例：Mrボディハック（WHO基準カイロプラクター）" />
            </label>

            <label class="rb-field">
              <span class="rb-label">ご予約・公式LINE URL</span>
              <input type="url" class="rb-input" data-rb-field="bookingUrl" maxlength="200" placeholder="https://..." inputmode="url" />
            </label>

            <label class="rb-field">
              <span class="rb-label">QR案内見出し</span>
              <input type="text" class="rb-input" data-rb-field="bookingLabel" maxlength="44" placeholder="例：ご予約・LINE相談はQRから" />
            </label>

            <label class="rb-field">
              <span class="rb-label">お渡しシート定型ひとこと</span>
              <textarea class="rb-textarea" data-rb-field="defaultMemo" maxlength="160" placeholder="お風呂あがりに1日1回、呼吸を止めずにやさしくお試しください。"></textarea>
            </label>

            <div class="rb-footer-bar">
              <span class="rb-status" data-rb-status></span>
              <button type="button" class="rb-btn" data-rb-reset>標準設定に戻す</button>
            </div>
          </div>
        </section>
      </div>
    `;

    const els = {
      tierBadge: containerEl.querySelector('[data-rb-tier-badge]'),
      previewLogoSlot: containerEl.querySelector('[data-rb-preview-logo-slot]'),
      previewApp: containerEl.querySelector('[data-rb-preview-app]'),
      previewClinic: containerEl.querySelector('[data-rb-preview-clinic]'),
      previewThemeChip: containerEl.querySelector('[data-rb-preview-theme-chip]'),
      previewStaff: containerEl.querySelector('[data-rb-preview-staff]'),
      previewLabel: containerEl.querySelector('[data-rb-preview-label]'),
      previewUrl: containerEl.querySelector('[data-rb-preview-url]'),
      themeBtns: Array.from(containerEl.querySelectorAll('[data-rb-theme]')),
      logoBox: containerEl.querySelector('[data-rb-logo-box]'),
      logoPickBtn: containerEl.querySelector('[data-rb-logo-pick]'),
      logoClearBtn: containerEl.querySelector('[data-rb-logo-clear]'),
      logoInput: containerEl.querySelector('[data-rb-logo-input]'),
      fields: Array.from(containerEl.querySelectorAll('[data-rb-field]')),
      status: containerEl.querySelector('[data-rb-status]'),
      resetBtn: containerEl.querySelector('[data-rb-reset]'),
    };

    let statusTimer = null;
    function flashStatus(text) {
      if (!els.status) return;
      els.status.textContent = text;
      if (statusTimer) clearTimeout(statusTimer);
      statusTimer = setTimeout(() => {
        if (els.status) els.status.textContent = '端末内に保存済み（外部送信なし）';
      }, 2400);
    }

    function syncUi(cur) {
      const s = cur || get();
      const theme = THEMES[s.theme] || THEMES.emerald;
      const pro = isProTier();

      if (els.tierBadge) {
        els.tierBadge.textContent = pro ? 'PRO 有効' : 'PRO 限定機能';
        els.tierBadge.classList.toggle('is-locked', !pro);
      }

      if (els.previewLogoSlot) {
        if (s.logoDataUrl) {
          els.previewLogoSlot.innerHTML = `<img class="rb-preview-logo" src="${escapeHtml(s.logoDataUrl)}" alt="${escapeHtml(s.clinicName)}" />`;
        } else {
          const initial = (s.clinicName || 'R').trim().charAt(0) || 'R';
          els.previewLogoSlot.innerHTML = `<span class="rb-preview-logo-empty">${escapeHtml(initial)}</span>`;
        }
      }
      if (els.previewApp) els.previewApp.textContent = s.appTitle || deriveAppTitle(s.clinicName);
      if (els.previewClinic) els.previewClinic.textContent = s.clinicName;
      if (els.previewThemeChip) els.previewThemeChip.textContent = theme.name;
      if (els.previewStaff) els.previewStaff.textContent = s.practitionerName ? `担当：${s.practitionerName}` : '担当：未設定';
      if (els.previewLabel) els.previewLabel.textContent = `QR見出し：${s.bookingLabel}`;
      if (els.previewUrl) els.previewUrl.textContent = s.bookingUrl;

      els.themeBtns.forEach((btn) => {
        const active = btn.dataset.rbTheme === theme.id;
        btn.classList.toggle('is-active', active);
        const checkEl = btn.querySelector(`[data-rb-check="${btn.dataset.rbTheme}"]`);
        if (checkEl) {
          checkEl.textContent = active ? '✓ 使用中' : (pro ? '' : 'PRO');
        }
      });

      if (els.logoBox) {
        if (s.logoDataUrl) {
          els.logoBox.innerHTML = `<img src="${escapeHtml(s.logoDataUrl)}" alt="${escapeHtml(s.clinicName)}" />`;
        } else {
          els.logoBox.innerHTML = `<span class="rb-logo-placeholder">未登録</span>`;
        }
      }
      if (els.logoClearBtn) {
        els.logoClearBtn.disabled = !s.logoDataUrl;
      }

      els.fields.forEach((input) => {
        const key = input.dataset.rbField;
        const val = s[key] == null ? '' : String(s[key]);
        if (document.activeElement !== input && input.value !== val) {
          input.value = val;
        }
      });
    }

    /* Theme click handlers */
    els.themeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!ensureProAccess()) return;
        const themeId = btn.dataset.rbTheme;
        const updated = save({ theme: themeId });
        syncUi(updated);
        flashStatus(`✓ テーマを「${THEMES[updated.theme].name}」に変更しました`);
        if (typeof safeBridge.refreshQrPreview === 'function') {
          try { safeBridge.refreshQrPreview(); } catch (_) {}
        }
      });
    });

    /* Logo upload & clear */
    if (els.logoPickBtn && els.logoInput) {
      els.logoPickBtn.addEventListener('click', () => {
        if (!ensureProAccess()) return;
        els.logoInput.value = '';
        els.logoInput.click();
      });

      els.logoInput.addEventListener('change', () => {
        const file = els.logoInput.files && els.logoInput.files[0];
        if (!file) return;
        flashStatus('ロゴ画像を調整しています...');
        uploadLogoFile(file)
          .then(() => {
            syncUi(get());
            flashStatus('✓ 自院ロゴを登録しました');
            if (typeof safeBridge.refreshQrPreview === 'function') {
              try { safeBridge.refreshQrPreview(); } catch (_) {}
            }
          })
          .catch((err) => {
            flashStatus(err && err.message ? err.message : 'ロゴの読み込みに失敗しました');
          });
      });
    }

    if (els.logoClearBtn) {
      els.logoClearBtn.addEventListener('click', () => {
        if (!ensureProAccess()) return;
        clearLogo();
        syncUi(get());
        flashStatus('ロゴを外しました');
        if (typeof safeBridge.refreshQrPreview === 'function') {
          try { safeBridge.refreshQrPreview(); } catch (_) {}
        }
      });
    }

    /* Input fields (debounced batched auto-save + immediate flush on blur/change) */
    let inputDebounce = null;
    let pendingPatch = {};
    function flushPendingPatch() {
      if (inputDebounce) {
        clearTimeout(inputDebounce);
        inputDebounce = null;
      }
      const keys = Object.keys(pendingPatch);
      if (!keys.length) return;
      const patch = { ...pendingPatch };
      pendingPatch = {};
      const updated = save(patch);
      syncUi(updated);
      flashStatus('✓ 設定を自動保存しました');
      if (typeof safeBridge.refreshQrPreview === 'function') {
        try { safeBridge.refreshQrPreview(); } catch (_) {}
      }
    }

    els.fields.forEach((input) => {
      input.addEventListener('focus', () => {
        if (!isProTier()) {
          input.blur();
          ensureProAccess();
        }
      });

      input.addEventListener('input', () => {
        if (!ensureProAccess()) return;
        const key = input.dataset.rbField;
        pendingPatch[key] = input.value;
        if (inputDebounce) clearTimeout(inputDebounce);
        inputDebounce = setTimeout(flushPendingPatch, 140);
      });

      input.addEventListener('blur', () => {
        if (isProTier()) flushPendingPatch();
      });
    });

    /* Reset button with gentle two-step confirmation */
    let resetArmed = false;
    let resetArmTimer = null;
    if (els.resetBtn) {
      els.resetBtn.addEventListener('click', () => {
        if (!ensureProAccess()) return;
        if (!resetArmed) {
          resetArmed = true;
          els.resetBtn.textContent = 'もう一度押すと初期化します';
          flashStatus('初期設定へ戻す場合はもう一度タップしてください');
          resetArmTimer = setTimeout(() => {
            resetArmed = false;
            if (els.resetBtn) els.resetBtn.textContent = '標準設定に戻す';
          }, 3500);
          return;
        }
        resetArmed = false;
        if (resetArmTimer) clearTimeout(resetArmTimer);
        els.resetBtn.textContent = '標準設定に戻す';
        const fresh = reset();
        syncUi(fresh);
        flashStatus('✓ 標準設定に戻しました');
        if (typeof safeBridge.refreshQrPreview === 'function') {
          try { safeBridge.refreshQrPreview(); } catch (_) {}
        }
      });
    }

    /* Subscribe to external brand & tier changes */
    const unsubBrand = onChange((updated) => syncUi(updated));
    let unsubTier = null;
    if (typeof safeBridge.onTierChange === 'function') {
      try {
        unsubTier = safeBridge.onTierChange(() => syncUi(get()));
      } catch (_) {}
    }

    syncUi(state);
    if (els.status) els.status.textContent = '端末内に保存済み（外部送信なし）';

    return {
      refresh: () => syncUi(get()),
      destroy: () => {
        unsubBrand();
        if (typeof unsubTier === 'function') unsubTier();
      },
    };
  }

  /* Cross-tab sync listener */
  if (typeof global.addEventListener === 'function') {
    global.addEventListener('storage', (ev) => {
      if (
        ev.key === STORAGE_KEY_BRAND ||
        ev.key === STORAGE_KEY_CLINIC_PRIMARY ||
        ev.key === STORAGE_KEY_CLINIC_LEGACY
      ) {
        const updated = applyToDom();
        notifyListeners(updated);
      }
    });
  }

  /* Auto-apply saved theme & header as soon as DOM is available */
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => applyToDom());
    } else {
      applyToDom();
    }
  }

  const RootonBrand = {
    THEMES,
    DEFAULTS,
    get,
    save,
    applyToDom,
    getCanvasPalette,
    uploadLogoFile,
    clearLogo,
    reset,
    onChange,
    mountSettingsUi,
  };

  global.RootonBrand = RootonBrand;
})(typeof window !== 'undefined' ? window : globalThis);
