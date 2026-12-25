/* ============================================================================
   Rooton 3D PRO Studio 2.0 — Posture Check & Before/After Comparison Studio
   Module: window.RootonPosture
   Design: Apple Health x Leica x Tokyo Luxury Anatomy Gallery
   Features:
   - Immediate auto-load of real 3D full-body anatomical posture models (4 WebPs)
   - Side (5 landmarks) & Front (6 landmarks) calibrated posture analysis
   - Default Curtain Overlap Comparison + 2-Pane Split + Precision Point Edit + 3D Link
   - Leica-grade hairline Canvas HUD (champagne gold plumb, angle arc, glass reticles)
   - Pointer-event drag editing (>= 56px hit target) with 2.2x auto-dodging loupe
   - Local-only photo processing (<= 1080px JPEG, zero external upload)
   - Editorial 1080x1620 PNG comparison report export (LINE share ready, 4 themes)
   - Full compatibility with RootonProBridge, RootonBrand, and RootonKarte
   ============================================================================ */
(function (global) {
  'use strict';

  const STYLE_TAG_ID = 'rooton-posture-studio-styles';
  const DRAFT_STORAGE_KEY = 'rooton_pro_posture_drafts_v1';
  const STAGE_W = 768;
  const STAGE_H = 1024;
  const ASPECT = STAGE_W / STAGE_H; // 0.75 (3:4 exact match with 768x1024 WebPs)

  const SIDE_KEYS = ['ear', 'shoulder', 'pelvis', 'knee', 'ankle'];
  const FRONT_KEYS = ['earL', 'earR', 'shoulderL', 'shoulderR', 'pelvisL', 'pelvisR'];

  const POINT_LABELS = {
    ear: '耳',
    shoulder: '肩',
    pelvis: '骨盤',
    knee: 'ひざ',
    ankle: 'くるぶし',
    earL: '右耳',
    earR: '左耳',
    shoulderL: '右肩',
    shoulderR: '左肩',
    pelvisL: '右骨盤',
    pelvisR: '左骨盤',
  };

  /* Calibrated landmark coordinates for the 4 real 3D full-body WebP models */
  const DEFAULT_SIDE_POINTS = {
    before: {
      ear: { x: 0.550, y: 0.146 },
      shoulder: { x: 0.492, y: 0.248 },
      pelvis: { x: 0.482, y: 0.512 },
      knee: { x: 0.488, y: 0.708 },
      ankle: { x: 0.478, y: 0.905 },
    },
    after: {
      ear: { x: 0.495, y: 0.136 },
      shoulder: { x: 0.486, y: 0.242 },
      pelvis: { x: 0.484, y: 0.510 },
      knee: { x: 0.488, y: 0.708 },
      ankle: { x: 0.478, y: 0.905 },
    },
  };

  const DEFAULT_FRONT_POINTS = {
    before: {
      earL: { x: 0.494, y: 0.140 },
      earR: { x: 0.594, y: 0.154 },
      shoulderL: { x: 0.392, y: 0.228 },
      shoulderR: { x: 0.612, y: 0.256 },
      pelvisL: { x: 0.408, y: 0.464 },
      pelvisR: { x: 0.596, y: 0.448 },
    },
    after: {
      earL: { x: 0.452, y: 0.142 },
      earR: { x: 0.548, y: 0.142 },
      shoulderL: { x: 0.388, y: 0.236 },
      shoulderR: { x: 0.612, y: 0.236 },
      pelvisL: { x: 0.412, y: 0.458 },
      pelvisR: { x: 0.588, y: 0.458 },
    },
  };

  const FALLBACK_SCENARIOS = {
    desk: {
      num: 1,
      name: '首・肩こり',
      tags: 'PC・スマホ・ストレートネック',
      cat: 'upper',
      tier: 'free',
      catchText: '頭が前へずれるほど、首前と胸の筋膜が縮み、首裏と背中が引かれ続けます。',
      careTitle: '首・肩こりの30秒ゆるめ手順',
      careSteps: [
        '鎖骨のすぐ下に指の腹を軽く当て、息をゆっくり吐きながら胸の前を広げます（15秒）。',
        'あごを軽く引いて頭の位置を整え、深呼吸を2回くり返します。',
      ],
      pro: {
        fasciaLine: '浅前線（SFL）・深前線（DFL）⇄ 浅背線（SBL）',
        talkScript: '「首裏の張りは、胸や首前の筋膜が頭を前へ引くクセから起きやすくなります。」',
      },
    },
    rounded_shoulder: {
      num: 2,
      name: '巻き肩・猫背',
      tags: '胸筋の引き込み・背中丸み',
      cat: 'upper',
      tier: 'free',
      catchText: '胸の奥が縮み続けると肩が内側へ巻かれ、背中の筋膜が丸く引き伸ばされます。',
      careTitle: '巻き肩・猫背の30秒ゆるめ手順',
      careSteps: [
        'わきの前側をやさしく押さえ、肘をゆっくり後ろへ3回まわします。',
        '息を吸いながら胸を開き、肩をすとんと落として深呼吸します。',
      ],
      pro: {
        fasciaLine: '深前腕線（DFAL）・浅前線（SFL）',
        talkScript: '「背中を伸ばそうとする前に、胸とわき前のこわばりをほどくのが近道です。」',
      },
    },
    swayback: {
      num: 11,
      name: '反り腰・立ち疲れ',
      tags: '骨盤の前傾・腰の詰まり',
      cat: 'core',
      tier: 'free',
      catchText: '骨盤が前へ傾きやすくなると、ももの付け根が縮み、腰まわりに負担が集まります。',
      careTitle: '反り腰の30秒ゆるめ手順',
      careSteps: [
        '片足を後ろへ軽く引き、息を吐きながらそけい部の前側をやさしく伸ばします（15秒ずつ）。',
        'みぞおちの力を抜き、かかとと土踏まずへ均等に体重を戻します。',
      ],
      pro: {
        fasciaLine: '深前線（DFL）・浅前線（SFL）⇄ 浅背線（SBL）',
        talkScript: '「腰を揉むだけでなく、骨盤を前へ引く股関節の付け根をゆるめると立ちやすくなります。」',
      },
    },
    side_carry: {
      num: 15,
      name: '片側かけ・左右差',
      tags: '肩の傾き・わき腹の偏り',
      cat: 'core',
      tier: 'free',
      catchText: '片側へ重心が偏るクセがあると、わき腹と首横の筋膜が左右でアンバランスに働きます。',
      careTitle: '左右バランスの30秒ゆるめ手順',
      careSteps: [
        '下がりやすい側の腕をゆっくり上げ、わき腹の伸びを感じながら3回深呼吸します。',
        '両足へ均等に体重を乗せ、肩の高さを鏡でそっと確かめます。',
      ],
      pro: {
        fasciaLine: '外側線（LL）・らせん線（SL）',
        talkScript: '「肩の高さの違いは、わき腹や骨盤の左右の引き合いと連動しています。」',
      },
    },
  };

  /* Minimal hairline SVG icons (no emojis) */
  const ICONS = {
    photo: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h2.1l1.2-1.8a1.5 1.5 0 0 1 1.25-.7h1.9a1.5 1.5 0 0 1 1.25.7L15.4 6h2.1A2.5 2.5 0 0 1 20 8.5v8.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17V8.5Z"/><circle cx="12" cy="12.5" r="3.2"/></svg>',
    model3d: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.2 4.5 7.4v9.2L12 20.8l7.5-4.2V7.4L12 3.2Z"/><path d="M4.5 7.4 12 11.6l7.5-4.2"/><path d="M12 11.6v9.2"/></svg>',
    sheet: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8"/><path d="M8 12.5h8"/><path d="M8 16.5h5"/></svg>',
    karte: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h9.5L19 7.5V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20V5.5A1.5 1.5 0 0 1 6 4Z"/><path d="M9 11h6"/><path d="M9 15h4"/></svg>',
    play: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.5 5.2c0-.9.98-1.46 1.76-1l10.2 6.02a1.15 1.15 0 0 1 0 1.98l-10.2 6.02a1.15 1.15 0 0 1-1.76-1V5.2Z"/></svg>',
    qr: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1"/><path d="M14 14h2.5v2.5H14zM18.5 14h2v2h-2zM14 18.5h2v2h-2zM18 18h2.5v2.5H18z"/></svg>',
    shield: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5.5 5.6v5.7c0 4.5 2.8 8.2 6.5 9.7 3.7-1.5 6.5-5.2 6.5-9.7V5.6L12 3Z"/><path d="m9.2 12.2 2 2 3.8-4.1"/></svg>',
    reset: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 11.5a7.5 7.5 0 1 1 2.1 5.2"/><path d="M4.5 6.5v5h5"/></svg>',
  };

  /* --------------------------------------------------------------------------
     Module Runtime State
     -------------------------------------------------------------------------- */
  let rootContainer = null;
  let bridgeRef = {};
  let unsubBrand = null;
  let unsubTier = null;
  let toastTimer = null;
  let latestReportDataUrl = '';
  const modelImageCache = Object.create(null);

  function clonePoints(obj) {
    const out = {};
    Object.keys(obj).forEach((k) => {
      out[k] = { x: obj[k].x, y: obj[k].y };
    });
    return out;
  }

  function createEmptySlot(viewType, slotKey) {
    const base = viewType === 'front' ? DEFAULT_FRONT_POINTS[slotKey] : DEFAULT_SIDE_POINTS[slotKey];
    return {
      img: null,
      dataUrl: '',
      thumbUrl: '',
      isSample: true,
      points: clonePoints(base),
    };
  }

  const state = {
    viewType: 'side',          // 'side' | 'front'
    compareMode: 'compare',    // 'compare' | 'edit' | 'motion' (Hero curtain compare by default!)
    compareSubMode: 'curtain', // 'curtain' | 'split'
    activeSlot: 'before',      // 'before' | 'after'
    showOverlay: true,
    curtainRatio: 0.50,
    clientId: '',
    clientName: '',
    clientNameManual: false,
    memo: '',
    selectedMotionKey: '',
    manualMotionOverride: false,
    draggingPoint: null,
    draggingPointerId: null,
    draggingCurtain: false,
    slots: {
      side: {
        before: createEmptySlot('side', 'before'),
        after: createEmptySlot('side', 'after'),
      },
      front: {
        before: createEmptySlot('front', 'before'),
        after: createEmptySlot('front', 'after'),
      },
    },
  };

  /* --------------------------------------------------------------------------
     Safe Bridge & Formatting Helpers
     -------------------------------------------------------------------------- */
  function escapeHtml(str) {
    if (bridgeRef && typeof bridgeRef.escapeHtml === 'function') {
      return bridgeRef.escapeHtml(str);
    }
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDateYmd(date) {
    if (bridgeRef && typeof bridgeRef.formatDateYmd === 'function') {
      return bridgeRef.formatDateYmd(date || new Date());
    }
    const d = date instanceof Date ? date : new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}/${m}/${day}`;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    if (bridgeRef && typeof bridgeRef.roundRectPath === 'function') {
      bridgeRef.roundRectPath(ctx, x, y, w, h, r);
      return;
    }
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function wrapJapaneseLines(ctx, text, maxW, maxLines) {
    if (bridgeRef && typeof bridgeRef.wrapJapaneseLines === 'function') {
      return bridgeRef.wrapJapaneseLines(ctx, text, maxW, maxLines);
    }
    const raw = String(text || '').replace(/\r/g, '');
    if (!raw) return [];
    const lines = [];
    const paragraphs = raw.split('\n');
    for (let p = 0; p < paragraphs.length; p++) {
      let cur = '';
      const chars = Array.from(paragraphs[p]);
      for (let i = 0; i < chars.length; i++) {
        const next = cur + chars[i];
        if (ctx.measureText(next).width > maxW && cur.length > 0) {
          lines.push(cur);
          cur = chars[i];
          if (maxLines && lines.length >= maxLines) {
            const last = lines[lines.length - 1];
            lines[lines.length - 1] = last.length > 1 ? last.slice(0, -1) + '…' : last;
            return lines;
          }
        } else {
          cur = next;
        }
      }
      if (cur) {
        lines.push(cur);
        if (maxLines && lines.length >= maxLines) {
          if (p < paragraphs.length - 1) {
            const last = lines[lines.length - 1];
            lines[lines.length - 1] = last.length > 1 ? last.slice(0, -1) + '…' : last;
          }
          return lines.slice(0, maxLines);
        }
      }
    }
    return maxLines ? lines.slice(0, maxLines) : lines;
  }

  function getBrandInfo() {
    if (global.RootonBrand && typeof global.RootonBrand.get === 'function') {
      return global.RootonBrand.get();
    }
    return {
      clinicName: 'Rooton カイロプラクティック',
      appTitle: 'Rooton 3D',
      practitionerName: 'Mrボディハック（WHO基準カイロプラクター）',
      bookingUrl: 'https://rootonchiro.com/',
      bookingLabel: 'ご予約・LINE相談はQRから',
      defaultMemo: 'お風呂あがりに1日1回、呼吸を止めずにやさしくお試しください。',
      logoDataUrl: '',
      theme: 'emerald',
    };
  }

  function getPalette() {
    if (global.RootonBrand && typeof global.RootonBrand.getCanvasPalette === 'function') {
      return global.RootonBrand.getCanvasPalette();
    }
    return {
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
      red: '#E55C63',
      redSoft: '#F39AA0',
      blue: '#6487A8',
      blueSoft: '#A8CCE9',
      positive: '#58C49E',
      mutedLine: 'rgba(244,239,230,0.14)',
      goldSoft: 'rgba(229,200,130,0.16)',
      badgeInk: '#0B0F0D',
    };
  }

  function isProTier() {
    if (bridgeRef && typeof bridgeRef.getTier === 'function') {
      return bridgeRef.getTier() === 'pro';
    }
    return false;
  }

  function requireProForPosture() {
    if (isProTier()) return true;
    if (bridgeRef && typeof bridgeRef.requirePro === 'function') {
      return Boolean(bridgeRef.requirePro('pro_posture'));
    }
    return false;
  }

  function getAllScenarios() {
    if (bridgeRef && typeof bridgeRef.getScenarios === 'function') {
      const sc = bridgeRef.getScenarios();
      if (sc && typeof sc === 'object' && Object.keys(sc).length > 0) return sc;
    }
    return FALLBACK_SCENARIOS;
  }

  function getScenarioOrderList() {
    if (bridgeRef && typeof bridgeRef.getScenarioOrder === 'function') {
      const order = bridgeRef.getScenarioOrder();
      if (Array.isArray(order) && order.length > 0) return order;
    }
    return Object.keys(getAllScenarios());
  }

  function getAssetVersionSuffix() {
    const ver = bridgeRef && typeof bridgeRef.getAssetVersion === 'function'
      ? bridgeRef.getAssetVersion()
      : '';
    return ver ? `?v=${encodeURIComponent(ver)}` : '';
  }

  function getModelAssetUrl(viewType, slotKey) {
    const dir = viewType === 'front' ? 'front' : 'side';
    const phase = slotKey === 'after' ? 'after' : 'before';
    return `./images/posture_${dir}_${phase}.webp${getAssetVersionSuffix()}`;
  }

  function getPosterUrl(key, scenario) {
    if (scenario && scenario.posterUrl) return scenario.posterUrl;
    if (scenario && scenario.poster) return scenario.poster;
    return `./videos/${key}_poster.webp${getAssetVersionSuffix()}`;
  }

  function getCurrentSlots() {
    return state.slots[state.viewType];
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function loadImageFromUrl(src) {
    return new Promise((resolve, reject) => {
      if (!src) {
        reject(new Error('empty image url'));
        return;
      }
      const img = new Image();
      if (/^https?:\/\//i.test(src)) {
        try {
          const parsed = new URL(src, global.location ? global.location.href : undefined);
          if (global.location && parsed.origin !== global.location.origin) {
            img.crossOrigin = 'anonymous';
          }
        } catch (_) {}
      }
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('image load failed'));
      img.src = src;
    });
  }

  /* --------------------------------------------------------------------------
     Real 3D Full-Body Model Loader (Instant Cache & Seamless Switching)
     -------------------------------------------------------------------------- */
  function fetchModelImage(viewType, slotKey) {
    const cacheKey = `${viewType}_${slotKey}`;
    if (modelImageCache[cacheKey]) {
      return Promise.resolve(modelImageCache[cacheKey]);
    }
    const url = getModelAssetUrl(viewType, slotKey);
    return loadImageFromUrl(url).then((img) => {
      modelImageCache[cacheKey] = img;
      return img;
    });
  }

  function loadModelSlotIfNeeded(viewType, slotKey, forceReplace) {
    const pair = state.slots[viewType];
    if (!pair || !pair[slotKey]) return Promise.resolve(null);
    const slot = pair[slotKey];

    // Preserve user-uploaded real photos unless explicitly asked to restore 3D models
    if (!forceReplace && slot.img && !slot.isSample) {
      return Promise.resolve(slot.img);
    }

    const defaults = viewType === 'front' ? DEFAULT_FRONT_POINTS : DEFAULT_SIDE_POINTS;
    const url = getModelAssetUrl(viewType, slotKey);

    if (forceReplace || !slot.img) {
      slot.points = clonePoints(defaults[slotKey]);
      slot.isSample = true;
      slot.dataUrl = url;
    }

    return fetchModelImage(viewType, slotKey)
      .then((img) => {
        // Guard against race if user uploaded a custom photo while fetching
        if (forceReplace || slot.isSample || !slot.img) {
          slot.img = img;
          slot.dataUrl = url;
          slot.isSample = true;
          if (state.viewType === viewType) {
            renderAllViews();
          }
        }
        return img;
      })
      .catch(() => null);
  }

  function ensureModelsForView(viewType, forceReplace) {
    const target = viewType === 'front' ? 'front' : 'side';
    return Promise.all([
      loadModelSlotIfNeeded(target, 'before', Boolean(forceReplace)),
      loadModelSlotIfNeeded(target, 'after', Boolean(forceReplace)),
    ]).then(() => {
      if (state.viewType === target) {
        renderAllViews();
      }
    });
  }

  /* --------------------------------------------------------------------------
     Biomechanics Metrics & 3D Motion Recommendation
     -------------------------------------------------------------------------- */
  function computeSideMetrics(pts) {
    if (!pts || !pts.ear || !pts.shoulder || !pts.pelvis || !pts.knee || !pts.ankle) {
      return { neckAngle: 0, shoulderShiftPct: 0, pelvisTilt: 0 };
    }
    const neckDx = Math.abs(pts.ear.x - pts.shoulder.x) * ASPECT;
    const neckDy = Math.max(0.015, pts.shoulder.y - pts.ear.y);
    const neckAngle = (Math.atan2(neckDx, neckDy) * 180) / Math.PI;

    const spanH = Math.max(0.18, pts.ankle.y - pts.ear.y);
    const shoulderShiftPct = (Math.abs(pts.shoulder.x - pts.ankle.x) * ASPECT / spanH) * 100;

    const lowerDx = (pts.pelvis.x - pts.knee.x) * ASPECT;
    const lowerDy = Math.max(0.015, pts.knee.y - pts.pelvis.y);
    const lowerAngle = (Math.atan2(lowerDx, lowerDy) * 180) / Math.PI;

    const upperDx = (pts.shoulder.x - pts.pelvis.x) * ASPECT;
    const upperDy = Math.max(0.015, pts.pelvis.y - pts.shoulder.y);
    const upperAngle = (Math.atan2(upperDx, upperDy) * 180) / Math.PI;

    const pelvisShiftAngle = (Math.atan2(Math.abs(pts.pelvis.x - pts.ankle.x) * ASPECT, Math.max(0.02, pts.ankle.y - pts.pelvis.y)) * 180) / Math.PI;
    const foldAngle = Math.abs(lowerAngle - upperAngle);
    const pelvisTilt = Math.max(pelvisShiftAngle, foldAngle * 0.65);

    return {
      neckAngle: round1(neckAngle),
      shoulderShiftPct: round1(shoulderShiftPct),
      pelvisTilt: round1(pelvisTilt),
    };
  }

  function computeFrontMetrics(pts) {
    if (!pts || !pts.earL || !pts.earR || !pts.shoulderL || !pts.shoulderR || !pts.pelvisL || !pts.pelvisR) {
      return { headTilt: 0, shoulderDiff: 0, pelvisDiff: 0 };
    }
    const calcTilt = (p1, p2) => {
      const dx = Math.max(0.02, Math.abs(p2.x - p1.x) * ASPECT);
      const dy = Math.abs(p2.y - p1.y);
      return round1((Math.atan2(dy, dx) * 180) / Math.PI);
    };
    return {
      headTilt: calcTilt(pts.earL, pts.earR),
      shoulderDiff: calcTilt(pts.shoulderL, pts.shoulderR),
      pelvisDiff: calcTilt(pts.pelvisL, pts.pelvisR),
    };
  }

  function computeComparisonSummary() {
    const pair = getCurrentSlots();
    const hasBefore = Boolean(pair.before.img || pair.before.isSample);
    const hasAfter = Boolean(pair.after.img || pair.after.isSample);

    if (state.viewType === 'side') {
      const b = computeSideMetrics(pair.before.points);
      const a = computeSideMetrics(pair.after.points);
      return {
        viewType: 'side',
        hasBefore,
        hasAfter,
        before: b,
        after: a,
        items: [
          {
            id: 'neck',
            label: '首の前傾角',
            unit: '°',
            before: b.neckAngle,
            after: a.neckAngle,
            delta: round1(a.neckAngle - b.neckAngle),
          },
          {
            id: 'shoulder',
            label: '肩のズレ目安',
            unit: '%',
            before: b.shoulderShiftPct,
            after: a.shoulderShiftPct,
            delta: round1(a.shoulderShiftPct - b.shoulderShiftPct),
          },
          {
            id: 'pelvis',
            label: '骨盤の傾き',
            unit: '°',
            before: b.pelvisTilt,
            after: a.pelvisTilt,
            delta: round1(a.pelvisTilt - b.pelvisTilt),
          },
        ],
      };
    }

    const b = computeFrontMetrics(pair.before.points);
    const a = computeFrontMetrics(pair.after.points);
    return {
      viewType: 'front',
      hasBefore,
      hasAfter,
      before: b,
      after: a,
      items: [
        {
          id: 'head',
          label: '頭の傾き',
          unit: '°',
          before: b.headTilt,
          after: a.headTilt,
          delta: round1(a.headTilt - b.headTilt),
        },
        {
          id: 'shoulder',
          label: '肩の左右差',
          unit: '°',
          before: b.shoulderDiff,
          after: a.shoulderDiff,
          delta: round1(a.shoulderDiff - b.shoulderDiff),
        },
        {
          id: 'pelvis',
          label: '骨盤の左右差',
          unit: '°',
          before: b.pelvisDiff,
          after: a.pelvisDiff,
          delta: round1(a.pelvisDiff - b.pelvisDiff),
        },
      ],
    };
  }

  function getRecommendedMotions() {
    const scenarios = getAllScenarios();
    const order = getScenarioOrderList();
    const summary = computeComparisonSummary();
    const pair = getCurrentSlots();
    const refMetrics = (pair.before.img || pair.before.isSample)
      ? summary.before
      : (pair.after.img ? summary.after : summary.before);

    const pickValid = (keys) => {
      const out = [];
      keys.forEach((k) => {
        if (scenarios[k] && !out.includes(k)) out.push(k);
      });
      if (out.length === 0 && order.length > 0) out.push(order[0]);
      return out;
    };

    let candidates = [];
    let reason = '';

    if (state.viewType === 'side') {
      const neck = refMetrics.neckAngle || 0;
      const shoulder = refMetrics.shoulderShiftPct || 0;
      const pelvis = refMetrics.pelvisTilt || 0;

      if (pelvis >= 9.5 && pelvis >= neck * 0.68) {
        candidates = pickValid(['swayback', 'sofa_slouch', 'rib_flare', 'desk']);
        reason = `骨盤の傾き（${pelvis.toFixed(1)}°）が目立つため、骨盤〜体幹の連動3D動作を表示しています。`;
      } else if (shoulder >= 5.2 && neck < 13) {
        candidates = pickValid(['rounded_shoulder', 'desk', 'overhead_arch', 'swayback']);
        reason = `肩のズレ目安（${shoulder.toFixed(1)}%）が目立つため、胸〜背中の巻き肩連動3D動作を表示しています。`;
      } else if (neck >= 10) {
        candidates = pickValid(['desk', 'rounded_shoulder', 'neck_crick', 'swayback']);
        reason = `首の前傾角（${neck.toFixed(1)}°）が目立つため、頭の前方引き込み3D動作を表示しています。`;
      } else {
        candidates = pickValid(['desk', 'rounded_shoulder', 'swayback']);
        reason = '全体のバランスが整っています。日常ケアの確認用に標準の3D動作を表示しています。';
      }
    } else {
      const head = refMetrics.headTilt || 0;
      const shoulder = refMetrics.shoulderDiff || 0;
      const pelvis = refMetrics.pelvisDiff || 0;

      if (shoulder >= 3.2 && shoulder >= pelvis) {
        candidates = pickValid(['side_carry', 'trunk_twist', 'neck_crick', 'desk']);
        reason = `肩の左右差（${shoulder.toFixed(1)}°）が目立つため、左右の引き合い連動3D動作を表示しています。`;
      } else if (pelvis >= 3.0) {
        candidates = pickValid(['side_carry', 'o_x_leg', 'knee_in', 'swayback']);
        reason = `骨盤の左右差（${pelvis.toFixed(1)}°）が目立つため、骨盤〜下肢の左右連動3D動作を表示しています。`;
      } else if (head >= 3.2) {
        candidates = pickValid(['neck_crick', 'desk', 'side_carry', 'jaw_breath']);
        reason = `頭の傾き（${head.toFixed(1)}°）が目立つため、首すじの左右連動3D動作を表示しています。`;
      } else {
        candidates = pickValid(['side_carry', 'desk', 'swayback']);
        reason = '左右のバランスが整っています。維持ケアの目安として関連3D動作を表示しています。';
      }
    }

    const activeKey = (state.manualMotionOverride && scenarios[state.selectedMotionKey])
      ? state.selectedMotionKey
      : candidates[0];

    return {
      activeKey,
      candidates,
      reason,
      scenario: scenarios[activeKey] || scenarios[order[0]] || FALLBACK_SCENARIOS.desk,
    };
  }

  /* --------------------------------------------------------------------------
     Local Photo Compression (Long Side <= 1080px JPEG, Zero Network Upload)
     -------------------------------------------------------------------------- */
  function readFileAsCompressedImage(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('写真ファイルが選択されていません。'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('写真の読み込みに失敗しました。'));
      reader.onload = () => {
        const rawImg = new Image();
        rawImg.onerror = () => reject(new Error('対応していない画像形式です。'));
        rawImg.onload = () => {
          const srcW = rawImg.naturalWidth || rawImg.width || 1;
          const srcH = rawImg.naturalHeight || rawImg.height || 1;
          const maxSide = 1080;
          const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
          const outW = Math.max(1, Math.round(srcW * scale));
          const outH = Math.max(1, Math.round(srcH * scale));

          const c = document.createElement('canvas');
          c.width = outW;
          c.height = outH;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#0C1411';
          ctx.fillRect(0, 0, outW, outH);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(rawImg, 0, 0, outW, outH);

          const dataUrl = c.toDataURL('image/jpeg', 0.84);
          const finalImg = new Image();
          finalImg.onload = () => resolve({ img: finalImg, dataUrl });
          finalImg.onerror = () => resolve({ img: rawImg, dataUrl });
          finalImg.src = dataUrl;
        };
        rawImg.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  /* --------------------------------------------------------------------------
     Leica × Medical Museum Canvas Rendering
     -------------------------------------------------------------------------- */
  function drawContainedPhoto(ctx, img, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#0C1411';
    ctx.fillRect(x, y, w, h);
    if (!img) {
      // Quiet dark gallery placeholder while 3D model loads
      const g = ctx.createRadialGradient(x + w * 0.5, y + h * 0.42, w * 0.06, x + w * 0.5, y + h * 0.5, h * 0.65);
      g.addColorStop(0, '#16221D');
      g.addColorStop(1, '#0C1411');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
      return { x, y, w, h };
    }

    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const scale = Math.min(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
    return { x: dx, y: dy, w: dw, h: dh };
  }

  function drawDiamondFinial(ctx, x, y, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.72, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.72, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawPostureOverlay(ctx, slotData, viewType, slotKey, rect, options) {
    const opts = options || {};
    const pts = slotData && slotData.points;
    if (!pts) return;

    const ox = rect.x;
    const oy = rect.y;
    const rw = rect.w;
    const rh = rect.h;
    const px = (p) => ox + p.x * rw;
    const py = (p) => oy + p.y * rh;
    const s = rw / STAGE_W;
    const isBefore = slotKey === 'before';
    const lineColor = isBefore ? '#E55C63' : '#58C49E';
    const glowColor = isBefore ? 'rgba(229, 92, 99, 0.28)' : 'rgba(88, 196, 158, 0.28)';
    const goldStroke = 'rgba(229, 200, 130, 0.72)';
    const goldBright = '#E5C882';
    const activeDragKey = opts.activeDragKey || null;
    const showHandles = Boolean(opts.showHandles);
    const showEditTags = Boolean(opts.showEditTags);
    const showAngleValue = opts.showAngleValue !== false;

    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, rw, rh);
    ctx.clip();

    if (viewType === 'side') {
      const ankleX = px(pts.ankle);
      const topY = oy + rh * 0.055;
      const botY = oy + rh * 0.945;

      // 1. Hairline Champagne Gold vertical plumb line from ankle + subtle top/bottom diamonds
      ctx.save();
      ctx.strokeStyle = goldStroke;
      ctx.lineWidth = Math.max(1.0, 1.35 * s);
      ctx.setLineDash([7 * s, 6 * s]);
      ctx.beginPath();
      ctx.moveTo(ankleX, topY + 6 * s);
      ctx.lineTo(ankleX, botY - 6 * s);
      ctx.stroke();
      ctx.setLineDash([]);
      drawDiamondFinial(ctx, ankleX, topY, 4.2 * s, 'rgba(229, 200, 130, 0.85)');
      drawDiamondFinial(ctx, ankleX, botY, 4.2 * s, 'rgba(229, 200, 130, 0.85)');
      ctx.restore();

      // 2. Delicate horizontal deviation hairlines from plumb to ear / shoulder
      ['ear', 'shoulder'].forEach((k) => {
        const pt = pts[k];
        if (!pt) return;
        const x1 = ankleX;
        const x2 = px(pt);
        const y1 = py(pt);
        if (Math.abs(x2 - x1) > 8 * s) {
          ctx.save();
          ctx.strokeStyle = 'rgba(229, 200, 130, 0.34)';
          ctx.lineWidth = Math.max(0.9, 1.15 * s);
          ctx.setLineDash([3 * s, 3.5 * s]);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y1);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
      });

      // 3. Neck forward angle arc at shoulder (Leica precision optical wedge + degree value)
      const shX = px(pts.shoulder);
      const shY = py(pts.shoulder);
      const earX = px(pts.ear);
      const earY = py(pts.ear);
      const neckDeg = computeSideMetrics(pts).neckAngle;

      if (shY - earY > 18 * s) {
        const upAngle = -Math.PI / 2;
        const earAngle = Math.atan2(earY - shY, earX - shX);
        const arcR = 52 * s;
        const refUpLen = 78 * s;

        ctx.save();
        // Delicate vertical shoulder axis tick
        ctx.strokeStyle = 'rgba(229, 200, 130, 0.42)';
        ctx.lineWidth = Math.max(0.9, 1.1 * s);
        ctx.beginPath();
        ctx.moveTo(shX, shY - 12 * s);
        ctx.lineTo(shX, shY - refUpLen);
        ctx.stroke();

        // Luminous angle wedge & gold arc
        const anticlockwise = earAngle < upAngle;
        if (neckDeg >= 1.2) {
          ctx.beginPath();
          ctx.moveTo(shX, shY);
          ctx.arc(shX, shY, arcR, upAngle, earAngle, anticlockwise);
          ctx.closePath();
          ctx.fillStyle = isBefore ? 'rgba(229, 200, 130, 0.14)' : 'rgba(88, 196, 158, 0.14)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(shX, shY, arcR, upAngle, earAngle, anticlockwise);
          ctx.strokeStyle = goldBright;
          ctx.lineWidth = Math.max(1.2, 1.65 * s);
          ctx.stroke();
        }

        // Crisp subtle numeric degree readout placed in open dark negative space (0px body overlap)
        if (showAngleValue && !showEditTags) {
          const degText = `${neckDeg.toFixed(1)}°`;
          const fontSize = Math.max(13, Math.round(21 * s));
          ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif`;
          const labelY = shY - 58 * s;
          // Before -> open left dark space; After -> open right dark space so both show at 50% curtain!
          const placeLeft = isBefore;
          const labelX = placeLeft
            ? clamp(Math.min(shX, earX) - 72 * s, ox + 46 * s, ox + rw - 46 * s)
            : clamp(Math.max(shX, earX) + 92 * s, ox + 46 * s, ox + rw - 46 * s);

          ctx.textBaseline = 'middle';
          ctx.textAlign = 'center';
          ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
          ctx.shadowBlur = 8 * s;
          ctx.fillStyle = isBefore ? '#F0D594' : '#8ADAC0';
          ctx.fillText(degText, labelX, labelY);
        }
        ctx.restore();
      }

      // 4. Connected anatomical joint polyline (soft glow + crisp hairline)
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      SIDE_KEYS.forEach((k, idx) => {
        const x = px(pts[k]);
        const y = py(pts[k]);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = Math.max(4.0, 6.2 * s);
      ctx.stroke();

      ctx.strokeStyle = lineColor;
      ctx.lineWidth = Math.max(1.5, 2.0 * s);
      ctx.stroke();
      ctx.restore();
    } else {
      // Front view: center champagne-gold plumb line through pelvis midpoint + top/bottom diamonds
      const midX = (px(pts.pelvisL) + px(pts.pelvisR)) / 2;
      const topY = oy + rh * 0.055;
      const botY = oy + rh * 0.945;

      ctx.save();
      ctx.strokeStyle = goldStroke;
      ctx.lineWidth = Math.max(1.0, 1.35 * s);
      ctx.setLineDash([7 * s, 6 * s]);
      ctx.beginPath();
      ctx.moveTo(midX, topY + 6 * s);
      ctx.lineTo(midX, botY - 6 * s);
      ctx.stroke();
      ctx.setLineDash([]);
      drawDiamondFinial(ctx, midX, topY, 4.2 * s, 'rgba(229, 200, 130, 0.85)');
      drawDiamondFinial(ctx, midX, botY, 4.2 * s, 'rgba(229, 200, 130, 0.85)');
      ctx.restore();

      const pairs = [
        ['earL', 'earR'],
        ['shoulderL', 'shoulderR'],
        ['pelvisL', 'pelvisR'],
      ];

      pairs.forEach(([k1, k2]) => {
        const x1 = px(pts[k1]);
        const y1 = py(pts[k1]);
        const x2 = px(pts[k2]);
        const y2 = py(pts[k2]);
        const midY = (y1 + y2) / 2;

        // Subtle horizontal true-level gold hairline
        ctx.save();
        ctx.strokeStyle = 'rgba(229, 200, 130, 0.36)';
        ctx.lineWidth = Math.max(0.9, 1.15 * s);
        ctx.setLineDash([4 * s, 4 * s]);
        ctx.beginPath();
        ctx.moveTo(Math.min(x1, x2) - 24 * s, midY);
        ctx.lineTo(Math.max(x1, x2) + 24 * s, midY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Bilateral joint hairline with refined translucent glow
        ctx.save();
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = Math.max(4.0, 6.0 * s);
        ctx.stroke();

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = Math.max(1.5, 2.0 * s);
        ctx.stroke();
        ctx.restore();
      });
    }

    // 5. Leica Optical Joint Reticles (4.5px ivory core + 11px champagne-gold hairline ring)
    const keys = viewType === 'side' ? SIDE_KEYS : FRONT_KEYS;
    keys.forEach((k) => {
      const pt = pts[k];
      if (!pt) return;
      const cx = px(pt);
      const cy = py(pt);
      const isActive = activeDragKey === k;
      const ringR = (isActive ? 16.5 : (showHandles ? 12.5 : 10.5)) * s;
      const coreR = (isActive ? 5.6 : 4.5) * s;

      ctx.save();
      if (isActive) {
        ctx.beginPath();
        ctx.arc(cx, cy, ringR + 9 * s, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(229, 200, 130, 0.18)';
        ctx.fill();
      }

      // Subtle dark optical backing so reticle reads clearly over light or dark photos
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(12, 20, 17, 0.42)';
      ctx.fill();
      ctx.strokeStyle = isActive ? '#F7E7B8' : goldBright;
      ctx.lineWidth = Math.max(1.1, (isActive ? 2.2 : 1.45) * s);
      ctx.stroke();

      // Subtle optical micro-ticks on active / edit reticle
      if (showHandles) {
        const tIn = ringR + 2.5 * s;
        const tOut = ringR + 6.5 * s;
        ctx.strokeStyle = isActive ? '#F7E7B8' : 'rgba(229, 200, 130, 0.55)';
        ctx.lineWidth = Math.max(1.0, 1.2 * s);
        ctx.beginPath();
        ctx.moveTo(cx - tOut, cy); ctx.lineTo(cx - tIn, cy);
        ctx.moveTo(cx + tIn, cy);  ctx.lineTo(cx + tOut, cy);
        ctx.moveTo(cx, cy - tOut); ctx.lineTo(cx, cy - tIn);
        ctx.moveTo(cx, cy + tIn);  ctx.lineTo(cx, cy + tOut);
        ctx.stroke();
      }

      // Crisp ivory core
      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fillStyle = '#F7F3EA';
      ctx.fill();
      ctx.strokeStyle = 'rgba(12, 20, 17, 0.55)';
      ctx.lineWidth = Math.max(0.8, 1.0 * s);
      ctx.stroke();

      // Compact glass tag ONLY in Point Edit mode, smartly placed clear of anatomy
      if (showEditTags) {
        const tagText = POINT_LABELS[k] || k;
        const fontSize = Math.max(12, Math.round(16.5 * s));
        ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif`;
        const tw = ctx.measureText(tagText).width;
        const padX = 11 * s;
        const pillW = tw + padX * 2;
        const pillH = fontSize + 12 * s;

        let tx;
        if (viewType === 'side') {
          // Place cleanly in the open dark studio margin beside the body (no long cross-screen bars)
          const rightClear = Math.max(cx + 88 * s, ox + rw * 0.67);
          if (rightClear + pillW + 14 * s <= ox + rw) {
            tx = rightClear;
          } else {
            tx = Math.max(ox + 14 * s, cx - 88 * s - pillW);
          }
        } else {
          // Front view: L points clearly outside left silhouette, R points outside right silhouette
          const isLeft = k.endsWith('L');
          const clearOffset = k.startsWith('pelvis') ? 105 * s : (k.startsWith('shoulder') ? 76 * s : 62 * s);
          tx = isLeft
            ? clamp(cx - clearOffset - pillW, ox + 12 * s, ox + rw * 0.34 - pillW)
            : clamp(cx + clearOffset, ox + rw * 0.66, ox + rw - pillW - 12 * s);
        }
        const ty = clamp(cy - pillH / 2, oy + 46 * s, oy + rh - pillH - 20 * s);

        // Whisper-thin dotted optical link (starts cleanly outside reticle)
        const edgeX = tx > cx ? tx - 4 * s : tx + pillW + 4 * s;
        const startX = cx + (tx > cx ? ringR + 8 * s : -(ringR + 8 * s));
        if ((tx > cx && edgeX > startX) || (tx < cx && edgeX < startX)) {
          ctx.save();
          ctx.strokeStyle = isActive ? 'rgba(229, 200, 130, 0.78)' : 'rgba(244, 239, 230, 0.24)';
          ctx.lineWidth = Math.max(0.9, 1.1 * s);
          ctx.setLineDash([2.5 * s, 3.5 * s]);
          ctx.beginPath();
          ctx.moveTo(startX, cy);
          ctx.lineTo(edgeX, ty + pillH / 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        // Subtle dark frosted glass pill
        ctx.fillStyle = isActive ? 'rgba(229, 200, 130, 0.94)' : 'rgba(12, 20, 17, 0.76)';
        roundRectPath(ctx, tx, ty, pillW, pillH, pillH / 2);
        ctx.fill();
        ctx.strokeStyle = isActive ? '#F7E7B8' : 'rgba(229, 200, 130, 0.32)';
        ctx.lineWidth = Math.max(1.0, 1.15 * s);
        ctx.stroke();

        ctx.fillStyle = isActive ? '#0C1411' : '#F4EFE6';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText(tagText, tx + pillW / 2, ty + pillH / 2 + 0.5);
      }

      ctx.restore();
    });

    ctx.restore();
  }

  function drawCurtainDivider(ctx, splitX, h, w) {
    const s = w / STAGE_W;
    const handleY = h * 0.5;
    // Renders at ~36px visual diameter on standard mobile/iPad stages
    const handleR = Math.round(35 * s);

    ctx.save();
    // Hairline champagne gold divider with subtle contrast glow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 8 * s;
    ctx.strokeStyle = 'rgba(229, 200, 130, 0.88)';
    ctx.lineWidth = Math.max(1.3, 1.8 * s);
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, handleY - handleR);
    ctx.moveTo(splitX, handleY + handleR);
    ctx.lineTo(splitX, h);
    ctx.stroke();
    ctx.restore();

    // Refined 36px frosted dark-glass circular handle
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 18 * s;
    ctx.beginPath();
    ctx.arc(splitX, handleY, handleR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(12, 20, 17, 0.76)';
    ctx.fill();
    ctx.restore();

    ctx.save();
    // Champagne outer hairline ring
    ctx.beginPath();
    ctx.arc(splitX, handleY, handleR, 0, Math.PI * 2);
    ctx.strokeStyle = '#E5C882';
    ctx.lineWidth = Math.max(1.5, 2.0 * s);
    ctx.stroke();

    // Subtle inner specular ring
    ctx.beginPath();
    ctx.arc(splitX, handleY, handleR - 3.5 * s, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 250, 238, 0.16)';
    ctx.lineWidth = Math.max(0.8, 1.0 * s);
    ctx.stroke();

    // Precision hairline dual chevrons (< >)
    const chevOff = 9.5 * s;
    const chevW = 5.5 * s;
    const chevH = 6.8 * s;
    ctx.strokeStyle = '#F3DFAC';
    ctx.lineWidth = Math.max(1.5, 2.1 * s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    // Left chevron
    ctx.moveTo(splitX - chevOff + chevW, handleY - chevH);
    ctx.lineTo(splitX - chevOff, handleY);
    ctx.lineTo(splitX - chevOff + chevW, handleY + chevH);
    // Right chevron
    ctx.moveTo(splitX + chevOff - chevW, handleY - chevH);
    ctx.lineTo(splitX + chevOff, handleY);
    ctx.lineTo(splitX + chevOff - chevW, handleY + chevH);
    ctx.stroke();
    ctx.restore();
  }

  function drawLoupeWindow(ctx, slotData, pointKey, canvasW, canvasH) {
    if (!pointKey || !slotData || !slotData.points[pointKey]) return;
    const pt = slotData.points[pointKey];
    const targetX = pt.x * canvasW;
    const targetY = pt.y * canvasH;

    // Auto-dodge finger: position circular 2.2x loupe in opposite upper corner
    const radius = Math.round(canvasW * 0.145);
    const margin = Math.round(canvasW * 0.042);
    const centerX = pt.x < 0.5 ? (canvasW - margin - radius) : (margin + radius);
    const centerY = margin + radius + Math.round(canvasH * 0.045);
    const zoom = 2.2;

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = canvasW;
    srcCanvas.height = canvasH;
    const sctx = srcCanvas.getContext('2d');
    drawContainedPhoto(sctx, slotData.img, 0, 0, canvasW, canvasH);
    drawPostureOverlay(sctx, slotData, state.viewType, state.activeSlot, { x: 0, y: 0, w: canvasW, h: canvasH }, {
      showHandles: false,
      showEditTags: false,
      showAngleValue: false,
    });

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#0C1411';
    ctx.fill();
    ctx.restore();

    // Magnified circular optical slice
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 2, 0, Math.PI * 2);
    ctx.clip();

    const srcSpan = (radius * 2) / zoom;
    const sx = targetX - srcSpan / 2;
    const sy = targetY - srcSpan / 2;
    ctx.fillStyle = '#0C1411';
    ctx.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
    ctx.drawImage(
      srcCanvas,
      sx,
      sy,
      srcSpan,
      srcSpan,
      centerX - radius,
      centerY - radius,
      radius * 2,
      radius * 2
    );

    // Leica hairline crosshair
    ctx.strokeStyle = 'rgba(229, 200, 130, 0.88)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(centerX - radius * 0.72, centerY);
    ctx.lineTo(centerX - 11, centerY);
    ctx.moveTo(centerX + 11, centerY);
    ctx.lineTo(centerX + radius * 0.72, centerY);
    ctx.moveTo(centerX, centerY - radius * 0.72);
    ctx.lineTo(centerX, centerY - 11);
    ctx.moveTo(centerX, centerY + 11);
    ctx.lineTo(centerX, centerY + radius * 0.72);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, 4.2, 0, Math.PI * 2);
    ctx.fillStyle = '#F7F3EA';
    ctx.fill();
    ctx.strokeStyle = '#E5C882';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Outer optical brass ring + minimal glass cap
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#E5C882';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    const label = `${POINT_LABELS[pointKey] || pointKey}  2.2×`;
    ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const tw = ctx.measureText(label).width + 24;
    const th = 30;
    const lx = centerX - tw / 2;
    const ly = centerY + radius - th * 0.45;
    ctx.fillStyle = 'rgba(12, 20, 17, 0.88)';
    roundRectPath(ctx, lx, ly, tw, th, 15);
    ctx.fill();
    ctx.strokeStyle = '#E5C882';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#E5C882';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, centerX, ly + th / 2 + 0.5);
    ctx.restore();
  }

  function renderSlotSnapshotDataUrl(slotKey, outW, outH, withOverlay) {
    const pair = getCurrentSlots();
    const slotData = pair[slotKey];
    if (!slotData || !slotData.img) return '';
    try {
      const c = document.createElement('canvas');
      c.width = outW;
      c.height = outH;
      const ctx = c.getContext('2d');
      drawContainedPhoto(ctx, slotData.img, 0, 0, outW, outH);
      if (withOverlay) {
        drawPostureOverlay(ctx, slotData, state.viewType, slotKey, { x: 0, y: 0, w: outW, h: outH }, {
          showHandles: false,
          showEditTags: false,
          showAngleValue: false,
        });
      }
      return c.toDataURL('image/jpeg', 0.78);
    } catch (_) {
      return '';
    }
  }

  /* --------------------------------------------------------------------------
     Offline QR Drawing Helper
     -------------------------------------------------------------------------- */
  function drawQrSafe(ctx, url, x, y, boxSize) {
    if (bridgeRef && typeof bridgeRef.drawOfflineQrBlock === 'function') {
      try {
        bridgeRef.drawOfflineQrBlock(ctx, url, x, y, boxSize);
        return;
      } catch (_) {}
    }
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, x, y, boxSize, boxSize, 14);
    ctx.fill();

    if (bridgeRef && typeof bridgeRef.generateQR === 'function') {
      try {
        const qr = bridgeRef.generateQR(url);
        if (qr && qr.size && qr.modules) {
          const quiet = 4;
          const total = qr.size + quiet * 2;
          const mod = Math.max(1, Math.floor(boxSize / total));
          const drawn = total * mod;
          const ox = x + Math.floor((boxSize - drawn) / 2);
          const oy = y + Math.floor((boxSize - drawn) / 2);
          ctx.fillStyle = '#0C1411';
          for (let r = 0; r < qr.size; r++) {
            for (let c = 0; c < qr.size; c++) {
              if (qr.modules[r][c]) {
                ctx.fillRect(ox + (c + quiet) * mod, oy + (r + quiet) * mod, mod, mod);
              }
            }
          }
          ctx.restore();
          return;
        }
      } catch (_) {}
    }

    ctx.strokeStyle = '#0C1411';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, x + 16, y + 16, boxSize - 32, boxSize - 32, 10);
    ctx.stroke();
    ctx.fillStyle = '#0C1411';
    ctx.font = '700 21px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WEB / LINE', x + boxSize / 2, y + boxSize / 2 - 12);
    ctx.font = '500 15px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.fillText('URLからアクセス', x + boxSize / 2, y + boxSize / 2 + 16);
    ctx.restore();
  }

  /* --------------------------------------------------------------------------
     1080 x 1620 Editorial Museum PNG Report Generator (LINE Share Ready)
     4-Theme Compliant (emerald / navy / ivory / noir), Zero Cutoff
     -------------------------------------------------------------------------- */
  async function exportReportPng(triggerDownload) {
    if (!requireProForPosture()) return '';

    const pair = getCurrentSlots();
    if (!pair.before.img && !pair.after.img) {
      await ensureModelsForView(state.viewType, false);
    }
    if (!pair.before.img && !pair.after.img) {
      showToast('画像が読み込まれていません。もう一度お試しください。');
      return '';
    }

    const W = 1080;
    const H = 1620;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const brand = getBrandInfo();
    const pal = getPalette();
    const summary = computeComparisonSummary();
    const rec = getRecommendedMotions();
    const sc = rec.scenario;

    let logoImg = null;
    if (brand.logoDataUrl) {
      try { logoImg = await loadImageFromUrl(brand.logoDataUrl); } catch (_) {}
    }
    let posterImg = null;
    try {
      const candidate = await loadImageFromUrl(getPosterUrl(rec.activeKey, sc));
      const probe = document.createElement('canvas');
      probe.width = 2;
      probe.height = 2;
      probe.getContext('2d').drawImage(candidate, 0, 0, 2, 2);
      probe.toDataURL('image/png');
      posterImg = candidate;
    } catch (_) {
      posterImg = null;
    }

    // 1. Museum backdrop + double hairline gallery border
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, pal.canvasBgTop);
    bgGrad.addColorStop(0.5, pal.canvasBgMid);
    bgGrad.addColorStop(1, pal.canvasBgBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = pal.isLight ? 'rgba(158, 118, 40, 0.34)' : 'rgba(229, 200, 130, 0.24)';
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, 28, 28, W - 56, H - 56, 24);
    ctx.stroke();

    // 2. Editorial Header (y: 56..184)
    let headerTextX = 64;
    if (logoImg) {
      const box = 56;
      const lw = logoImg.naturalWidth || logoImg.width || 1;
      const lh = logoImg.naturalHeight || logoImg.height || 1;
      const scRatio = Math.min(box / lw, box / lh);
      const dw = lw * scRatio;
      const dh = lh * scRatio;
      ctx.save();
      ctx.fillStyle = pal.isLight ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.06)';
      roundRectPath(ctx, 64, 56, box, box, 12);
      ctx.fill();
      ctx.strokeStyle = pal.mutedLine;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.drawImage(logoImg, 64 + (box - dw) / 2, 56 + (box - dh) / 2, dw, dh);
      ctx.restore();
      headerTextX = 136;
    }

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.gold;
    ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const clinicLine = wrapJapaneseLines(ctx, brand.clinicName, 560, 1)[0] || brand.clinicName;
    ctx.fillText(clinicLine, headerTextX, 82);

    ctx.fillStyle = pal.inkDim;
    ctx.font = '500 18px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const viewLabel = state.viewType === 'side' ? '横向きチェック' : '正面チェック';
    ctx.fillText(`${formatDateYmd(new Date())}  ｜  ${viewLabel}`, headerTextX, 108);

    // Top-right minimal hairline tag
    ctx.save();
    ctx.strokeStyle = pal.isLight ? 'rgba(158, 118, 40, 0.45)' : 'rgba(229, 200, 130, 0.36)';
    ctx.lineWidth = 1.25;
    roundRectPath(ctx, W - 268, 60, 204, 36, 18);
    ctx.stroke();
    ctx.fillStyle = pal.gold;
    ctx.font = '600 15px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POSTURE CHECK', W - 166, 79);
    ctx.restore();

    // Main serif title
    const cleanClient = state.clientName.trim();
    const sheetTitle = cleanClient ? `${cleanClient}様 姿勢バランス比較シート` : '姿勢バランス比較シート';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = pal.ink;
    ctx.font = '600 37px "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif';
    const titleFit = wrapJapaneseLines(ctx, sheetTitle, W - 128, 1)[0] || sheetTitle;
    ctx.fillText(titleFit, 64, 166);

    ctx.strokeStyle = pal.mutedLine;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(64, 186);
    ctx.lineTo(W - 64, 186);
    ctx.stroke();

    // 3. Before & After Parallel Museum Frames (y: 206..798)
    const photoY = 206;
    const cardW = 456;
    const headerH = 44;
    const frameH = 548;
    const cardTotalH = headerH + frameH;
    const leftX = 64;
    const rightX = W - 64 - cardW;

    const drawPhotoFrame = (x, labelJa, labelEn, dotColor, slotKey, slotData) => {
      ctx.save();
      ctx.fillStyle = pal.canvasCard;
      roundRectPath(ctx, x, photoY, cardW, cardTotalH, 20);
      ctx.fill();
      ctx.strokeStyle = pal.mutedLine;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Dedicated clean label bar above anatomy (0px text on figure)
      ctx.beginPath();
      ctx.arc(x + 24, photoY + headerH / 2, 5, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();

      ctx.fillStyle = pal.ink;
      ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelJa, x + 38, photoY + headerH / 2 + 1);

      ctx.fillStyle = pal.inkDim;
      ctx.font = '600 14px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(labelEn, x + cardW - 20, photoY + headerH / 2 + 1);

      // Dark museum gallery interior around 3D model / photo
      const fy = photoY + headerH;
      const fx = x + 10;
      const fw = cardW - 20;
      const fh = frameH - 12;
      ctx.save();
      roundRectPath(ctx, fx, fy + 2, fw, fh, 14);
      ctx.clip();
      ctx.fillStyle = '#0C1411';
      ctx.fillRect(fx, fy + 2, fw, fh);

      if (slotData && slotData.img) {
        drawContainedPhoto(ctx, slotData.img, fx, fy + 2, fw, fh);
        drawPostureOverlay(
          ctx,
          slotData,
          state.viewType,
          slotKey,
          { x: fx, y: fy + 2, w: fw, h: fh },
          { showHandles: false, showEditTags: false, showAngleValue: true }
        );
      } else {
        ctx.fillStyle = '#8D887E';
        ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('写真未登録', fx + fw / 2, fy + fh / 2);
      }
      ctx.restore();
      ctx.restore();
    };

    drawPhotoFrame(leftX, '施術前', 'BEFORE', '#E55C63', 'before', pair.before);
    drawPhotoFrame(rightX, '施術後', 'AFTER', '#58C49E', 'after', pair.after);

    // Subtle hairline transition medallion between frames
    ctx.save();
    const medY = photoY + headerH + frameH / 2;
    ctx.fillStyle = pal.canvasCard;
    ctx.beginPath();
    ctx.arc(W / 2, medY, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(W / 2 - 7, medY);
    ctx.lineTo(W / 2 + 6, medY);
    ctx.moveTo(W / 2 + 1, medY - 5);
    ctx.lineTo(W / 2 + 6.5, medY);
    ctx.lineTo(W / 2 + 1, medY + 5);
    ctx.stroke();
    ctx.restore();

    // 4. Unified 3-Metric Strip (y: 816..962, spacious hairline dividers)
    const metY = 816;
    const metH = 146;
    const metTotalW = W - 128;
    const colW = metTotalW / 3;

    ctx.save();
    ctx.fillStyle = pal.canvasCard;
    roundRectPath(ctx, 64, metY, metTotalW, metH, 20);
    ctx.fill();
    ctx.strokeStyle = pal.mutedLine;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    summary.items.forEach((item, idx) => {
      const cx = 64 + colW * idx + colW / 2;
      if (idx > 0) {
        ctx.strokeStyle = pal.mutedLine;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(64 + colW * idx, metY + 24);
        ctx.lineTo(64 + colW * idx, metY + metH - 24);
        ctx.stroke();
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = pal.inkSoft;
      ctx.font = '600 19px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.fillText(item.label, cx, metY + 38);

      const bText = summary.hasBefore ? `${item.before.toFixed(1)}${item.unit}` : '--';
      const aText = summary.hasAfter ? `${item.after.toFixed(1)}${item.unit}` : '--';
      ctx.fillStyle = pal.ink;
      ctx.font = '700 27px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.fillText(`${bText} → ${aText}`, cx, metY + 82);

      const hasBoth = summary.hasBefore && summary.hasAfter;
      const deltaSign = item.delta > 0 ? '+' : '';
      const deltaLabel = hasBoth ? `変化 ${deltaSign}${item.delta.toFixed(1)}${item.unit}` : '比較待ち';
      const improved = hasBoth && item.delta < -0.2;

      const badgeW = 166;
      const badgeH = 32;
      ctx.fillStyle = improved
        ? (pal.isLight ? 'rgba(31, 122, 84, 0.14)' : 'rgba(88, 196, 158, 0.18)')
        : pal.goldSoft;
      roundRectPath(ctx, cx - badgeW / 2, metY + 98, badgeW, badgeH, 16);
      ctx.fill();

      ctx.fillStyle = improved ? pal.positive : pal.gold;
      ctx.font = '700 17px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(deltaLabel, cx, metY + 115);
    });
    ctx.restore();

    // 5. Linked 3D Fascia Guidance & Complete 1-Step Self-Care Card (y: 982..1278)
    const moY = 982;
    const moH = 296;
    ctx.save();
    ctx.fillStyle = pal.canvasCard;
    roundRectPath(ctx, 64, moY, W - 128, moH, 22);
    ctx.fill();
    ctx.strokeStyle = pal.mutedLine;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const thX = 84;
    const thY = moY + 20;
    const thW = 198;
    const thH = 256;
    ctx.save();
    roundRectPath(ctx, thX, thY, thW, thH, 14);
    ctx.clip();
    ctx.fillStyle = '#0C1411';
    ctx.fillRect(thX, thY, thW, thH);
    if (posterImg) {
      const pw = posterImg.naturalWidth || posterImg.width || 1;
      const ph = posterImg.naturalHeight || posterImg.height || 1;
      const scCover = Math.max(thW / pw, thH / ph);
      const dw = pw * scCover;
      const dh = ph * scCover;
      ctx.drawImage(posterImg, thX + (thW - dw) / 2, thY + (thH - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = pal.forest;
      ctx.fillRect(thX, thY, thW, thH);
      ctx.fillStyle = '#F4EFE6';
      ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('3D 筋膜モデル', thX + thW / 2, thY + thH / 2 - 14);
      ctx.fillStyle = '#E5C882';
      ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.fillText(`#${sc.num || 1}`, thX + thW / 2, thY + thH / 2 + 18);
    }
    ctx.restore();

    const tx = thX + thW + 26;
    const tw = W - 64 - tx - 22;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = pal.gold;
    ctx.font = '600 17px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.fillText('連動する3D筋膜とご自宅ケア', tx, moY + 44);

    ctx.fillStyle = pal.ink;
    ctx.font = '700 26px "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif';
    const scName = `#${sc.num || 1} ${sc.shortTitle || sc.name || ''}`;
    ctx.fillText(wrapJapaneseLines(ctx, scName, tw, 1)[0] || scName, tx, moY + 80);

    ctx.fillStyle = pal.inkSoft;
    ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const catchLines = wrapJapaneseLines(ctx, sc.catchText || '', tw, 2);
    catchLines.forEach((ln, i) => {
      ctx.fillText(ln, tx, moY + 112 + i * 24);
    });

    // Self-care box: 1 complete step (careSteps[0]) with generous 3-line capacity -> zero ellipsis cutoff
    const careBoxY = moY + 162;
    const careBoxH = 114;
    ctx.fillStyle = pal.isLight ? '#F4EFE5' : 'rgba(255, 255, 255, 0.04)';
    roundRectPath(ctx, tx, careBoxY, tw, careBoxH, 14);
    ctx.fill();

    ctx.fillStyle = pal.gold;
    ctx.font = '700 16px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.fillText(sc.careTitle || '30秒セルフケアの目安', tx + 16, careBoxY + 26);

    const firstStep = Array.isArray(sc.careSteps) && sc.careSteps.length > 0
      ? sc.careSteps[0]
      : '呼吸を止めずにやさしく30秒ほどゆるめてみてください。';
    ctx.fillStyle = pal.ink;
    ctx.font = '500 17.5px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const careLines = wrapJapaneseLines(ctx, firstStep, tw - 32, 3);
    careLines.forEach((ln, i) => {
      ctx.fillText(ln, tx + 16, careBoxY + 54 + i * 24);
    });
    ctx.restore();

    // 6. Clinic Memo, Brand Identity & Offline QR Footer (y: 1296..1528)
    const footY = 1296;
    const footH = 232;
    ctx.save();
    ctx.fillStyle = pal.canvasCard;
    roundRectPath(ctx, 64, footY, W - 128, footH, 22);
    ctx.fill();
    ctx.strokeStyle = pal.mutedLine;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const qrSize = 182;
    const qrX = W - 64 - 24 - qrSize;
    const qrY = footY + Math.floor((footH - qrSize) / 2);
    drawQrSafe(ctx, brand.bookingUrl || 'https://rootonchiro.com/', qrX, qrY, qrSize);

    const infoX = 90;
    const infoW = qrX - infoX - 24;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    const memoText = (state.memo || '').trim() || brand.defaultMemo || '';
    if (memoText) {
      ctx.fillStyle = pal.gold;
      ctx.font = '600 16px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.fillText('担当からのひとこと', infoX, footY + 36);

      ctx.fillStyle = pal.ink;
      ctx.font = '500 19px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      const memoLines = wrapJapaneseLines(ctx, memoText, infoW, 2);
      memoLines.forEach((ln, i) => {
        ctx.fillText(ln, infoX, footY + 64 + i * 26);
      });
    }

    ctx.strokeStyle = pal.mutedLine;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(infoX, footY + 114);
    ctx.lineTo(infoX + infoW, footY + 114);
    ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.font = '700 22px "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif';
    ctx.fillText(wrapJapaneseLines(ctx, brand.clinicName, infoW, 1)[0] || brand.clinicName, infoX, footY + 148);

    if (brand.practitionerName) {
      ctx.fillStyle = pal.inkSoft;
      ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.fillText(wrapJapaneseLines(ctx, brand.practitionerName, infoW, 1)[0], infoX, footY + 176);
    }

    ctx.fillStyle = pal.gold;
    ctx.font = '600 17px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.fillText(wrapJapaneseLines(ctx, brand.bookingLabel || 'ご予約・LINE相談はQRから', infoW, 1)[0], infoX, footY + 206);
    ctx.restore();

    // 7. Quiet Safety Note (y: 1562)
    ctx.save();
    ctx.fillStyle = pal.inkDim;
    ctx.font = '500 16px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '※姿勢のバランス目安を確認する視覚ガイドです（医療行為の代わりではありません）',
      W / 2,
      1562
    );
    ctx.restore();

    let pngDataUrl = '';
    try {
      pngDataUrl = canvas.toDataURL('image/png');
    } catch (_) {
      showToast('画像の書き出しに失敗しました。HTTPS環境または実写写真でお試しください。');
      return '';
    }

    latestReportDataUrl = pngDataUrl;

    if (triggerDownload) {
      triggerPngDownload(pngDataUrl);
    }
    return pngDataUrl;
  }

  function triggerPngDownload(dataUrl) {
    if (!dataUrl || typeof document === 'undefined') return;
    const d = new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const safeName = (state.clientName.trim() || 'posture').replace(/[\\/:*?"<>|\s]+/g, '_').slice(0, 24);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `posture_report_${safeName}_${stamp}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  /* --------------------------------------------------------------------------
     Snapshot & Karte Save Integration (100% Contract Compatible)
     -------------------------------------------------------------------------- */
  function buildKarteMetricSet(summary, which) {
    const items = summary && Array.isArray(summary.items) ? summary.items : [];
    const pick = (idx) => {
      const it = items[idx];
      if (!it) return { label: '', val: '' };
      const num = which === 'after' ? it.after : it.before;
      return {
        label: it.label || '',
        val: typeof num === 'number' ? `${num.toFixed(1)}${it.unit || ''}` : '',
      };
    };
    const m0 = pick(0);
    const m1 = pick(1);
    const m2 = pick(2);
    return {
      primaryLabel: m0.label,
      primaryVal: m0.val,
      secondaryLabel: m1.label,
      secondaryVal: m1.val,
      tertiaryLabel: m2.label,
      tertiaryVal: m2.val,
    };
  }

  function getLatestSnapshot() {
    const pair = getCurrentSlots();
    const summary = computeComparisonSummary();
    const rec = getRecommendedMotions();
    const hasBefore = Boolean(pair.before.img);
    const hasAfter = Boolean(pair.after.img);
    const beforeMetrics = hasBefore ? buildKarteMetricSet(summary, 'before') : null;
    const afterMetrics = hasAfter ? buildKarteMetricSet(summary, 'after') : null;
    const motionKeys = rec.activeKey ? [rec.activeKey] : [];
    const defaultNote = state.memo.trim()
      || `${state.viewType === 'side' ? '横向き' : '正面'}の姿勢チェックを記録しました。`;

    return {
      date: formatDateYmd(new Date()),
      createdAt: new Date().toISOString(),
      viewType: state.viewType,
      mode: state.viewType,
      viewLabel: state.viewType === 'side' ? '横向きチェック' : '正面チェック',
      clientId: state.clientId,
      clientName: state.clientName.trim(),
      memo: state.memo.trim(),
      note: defaultNote,
      metrics: summary,
      beforeMetrics,
      afterMetrics,
      motionKey: rec.activeKey,
      motions: motionKeys,
      motionName: rec.scenario ? (rec.scenario.shortTitle || rec.scenario.name || '') : '',
      beforeThumb: hasBefore ? renderSlotSnapshotDataUrl('before', 360, 480, true) : '',
      afterThumb: hasAfter ? renderSlotSnapshotDataUrl('after', 360, 480, true) : '',
      beforePoints: clonePoints(pair.before.points),
      afterPoints: clonePoints(pair.after.points),
      hasBefore,
      hasAfter,
    };
  }

  function saveCurrentToKarte() {
    if (!requireProForPosture()) return false;
    const pair = getCurrentSlots();
    if (!pair.before.img && !pair.after.img) {
      showToast('先に写真を選ぶか「3D見本」を読み込んでください。');
      return false;
    }

    const activeClient = bridgeRef && typeof bridgeRef.getActiveClient === 'function'
      ? bridgeRef.getActiveClient()
      : null;
    const resolvedName = state.clientName.trim()
      || (activeClient && activeClient.name)
      || 'ゲスト様';
    const targetRef = (activeClient && activeClient.id && (!state.clientName.trim() || state.clientName.trim() === activeClient.name))
      ? activeClient.id
      : (state.clientId || resolvedName);

    const snapshot = getLatestSnapshot();
    snapshot.clientName = resolvedName;

    if (global.RootonKarte && typeof global.RootonKarte.savePostureVisit === 'function') {
      try {
        const res = global.RootonKarte.savePostureVisit(targetRef, snapshot);
        if (res && typeof res.then === 'function') {
          res.then(() => {
            showToast(`「${resolvedName}」様のカルテへ姿勢チェックを保存しました。`);
          }).catch(() => {
            showToast('カルテ保存中にエラーが起きました。入力内容をご確認ください。');
          });
        } else {
          showToast(`「${resolvedName}」様のカルテへ姿勢チェックを保存しました。`);
        }
        return true;
      } catch (_) {
        showToast('カルテ保存中にエラーが起きました。入力内容をご確認ください。');
        return false;
      }
    }

    try {
      const existing = JSON.parse(global.localStorage.getItem(DRAFT_STORAGE_KEY) || '[]');
      const list = Array.isArray(existing) ? existing : [];
      list.unshift({ target: targetRef, ...snapshot });
      global.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
      showToast(`「${resolvedName}」様の姿勢記録を端末内に保存しました。`);
      return true;
    } catch (_) {
      showToast('端末の保存容量をご確認ください。');
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     Public API Actions: loadSampleDemo, openForClient, setCompareMode
     -------------------------------------------------------------------------- */
  function loadSampleDemo(mode) {
    const targetMode = mode === 'front' ? 'front' : (mode === 'side' ? 'side' : state.viewType);
    state.viewType = targetMode;
    state.manualMotionOverride = false;
    state.selectedMotionKey = '';

    return ensureModelsForView(targetMode, true).then(() => {
      renderAllViews();
      showToast(
        targetMode === 'side'
          ? '横向き3Dモデル（施術前・後）に戻しました。'
          : '正面3Dモデル（施術前・後）に戻しました。'
      );
      return getLatestSnapshot();
    });
  }

  function openForClient(client) {
    if (client && typeof client === 'object') {
      state.clientId = client.id || '';
      state.clientName = client.name || '';
      state.clientNameManual = false;
    } else if (typeof client === 'string') {
      state.clientId = '';
      state.clientName = client;
      state.clientNameManual = false;
    }
    if (rootContainer) {
      const nameInput = rootContainer.querySelector('[data-ps-client-name]');
      if (nameInput) nameInput.value = state.clientName;
    }
    if (bridgeRef && typeof bridgeRef.setViewTab === 'function') {
      try { bridgeRef.setViewTab('posture'); } catch (_) {}
    }
    renderAllViews();
  }

  function setCompareMode(mode) {
    if (mode !== 'edit' && mode !== 'compare' && mode !== 'motion') return;
    state.compareMode = mode;
    renderAllViews();
  }

  /* --------------------------------------------------------------------------
     Scoped Museum Gallery Styles (4 Themes + Responsive 2-Col iPad Layout)
     -------------------------------------------------------------------------- */
  function injectStyles() {
    if (typeof document === 'undefined') return;
    const existing = document.getElementById(STYLE_TAG_ID);
    if (existing) existing.remove();

    const style = document.createElement('style');
    style.id = STYLE_TAG_ID;
    style.textContent = `
      .ps-wrap {
        width: 100%;
        max-width: 100%;
        color: var(--ink, #F4EFE6);
      }

      .ps-layout {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }
      .ps-col-stage,
      .ps-col-controls {
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-width: 0;
      }

      /* === HERO MUSEUM STAGE FRAME (Always Obsidian Gallery Bezel #0C1411) === */
      .ps-stage-frame {
        background: #0C1411;
        border: 1px solid rgba(244, 239, 230, 0.13);
        border-radius: 22px;
        overflow: hidden;
        box-shadow: 0 18px 44px rgba(0, 0, 0, 0.44);
        color: #F4EFE6;
      }

      /* Ultra-slim Stage Header Bar (44px+ hit targets with sleek inner pills) */
      .ps-stage-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 2px 8px;
        min-height: 46px;
        background: linear-gradient(180deg, #131E1A 0%, #0E1714 100%);
        border-bottom: 1px solid rgba(244, 239, 230, 0.09);
      }
      .ps-head-group {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        min-width: 0;
      }
      .ps-head-btn {
        appearance: none;
        border: none;
        background: transparent;
        padding: 0 2px;
        min-height: 44px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: rgba(244, 239, 230, 0.62);
        font-family: inherit;
        transition: color 0.16s ease;
      }
      .ps-head-pill {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 5px 9px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.02em;
        white-space: nowrap;
        border: 1px solid transparent;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }
      .ps-head-btn.is-active {
        color: #F4EFE6;
      }
      .ps-head-btn.is-active .ps-head-pill {
        background: rgba(229, 200, 130, 0.14);
        border-color: rgba(229, 200, 130, 0.48);
        color: #F3DFAC;
      }
      .ps-head-group-view .ps-head-btn.is-active .ps-head-pill {
        background: rgba(244, 239, 230, 0.12);
        border-color: rgba(244, 239, 230, 0.24);
        color: #FFFFFF;
      }

      /* Stage Panels inside Dark Museum Frame */
      .ps-stage-panel {
        display: none;
        position: relative;
        background: #0C1411;
      }
      .ps-stage-panel.is-active {
        display: block;
      }

      .ps-canvas-stage {
        position: relative;
        width: 100%;
        aspect-ratio: 3 / 4;
        background: #0C1411;
        overflow: hidden;
      }
      .ps-canvas {
        display: block;
        width: 100%;
        height: 100%;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
      }
      .ps-canvas-curtain {
        cursor: ew-resize;
      }
      .ps-canvas-edit {
        cursor: crosshair;
      }

      /* Whisper-Quiet Corner Labels (Strictly in Upper Dark Negative Space) */
      .ps-corner-tag {
        position: absolute;
        top: 11px;
        z-index: 4;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(12, 20, 17, 0.62);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(244, 239, 230, 0.11);
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.04em;
        color: #F4EFE6;
        pointer-events: none;
        transition: opacity 0.16s ease;
      }
      .ps-corner-left { left: 11px; }
      .ps-corner-right { right: 11px; }
      .ps-corner-hint {
        color: rgba(244, 239, 230, 0.64);
        font-weight: 500;
        font-size: 10.5px;
      }
      .ps-corner-hint.is-dragging {
        opacity: 0;
      }

      .ps-dot-before,
      .ps-dot-after,
      .ps-dot-gold {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .ps-dot-before { background: #E55C63; }
      .ps-dot-after { background: #58C49E; }
      .ps-dot-gold { background: #E5C882; }

      /* Split 2-Pane & 3D-Linked Dual Gallery Stage */
      .ps-dual-stage {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        background: #0C1411;
        position: relative;
      }
      .ps-dual-pane {
        position: relative;
        aspect-ratio: 3 / 4;
        background: #0C1411;
        overflow: hidden;
      }
      .ps-dual-pane + .ps-dual-pane {
        border-left: 1px solid rgba(229, 200, 130, 0.22);
      }
      .ps-dual-canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      .ps-poster-fill {
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #0C1411;
      }
      .ps-poster-fill img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .ps-poster-fallback {
        padding: 16px;
        text-align: center;
        color: #F4EFE6;
        font-size: 12.5px;
        font-weight: 600;
        line-height: 1.5;
      }

      /* Floating-Look Glass Control Dock at Stage Lower Margin (Zero Foot Overlap, 44px+ Tap) */
      .ps-stage-dock {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 4px 10px 6px;
        background: linear-gradient(180deg, rgba(12, 20, 17, 0.96) 0%, #0C1411 100%);
        border-top: 1px solid rgba(244, 239, 230, 0.06);
      }
      .ps-glass-group {
        display: inline-flex;
        align-items: center;
        gap: 0;
        padding: 0 3px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(244, 239, 230, 0.11);
      }
      .ps-glass-btn {
        appearance: none;
        border: none;
        background: transparent;
        color: rgba(244, 239, 230, 0.72);
        min-height: 44px;
        padding: 0 2px;
        border-radius: 999px;
        font-family: inherit;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        white-space: nowrap;
        transition: color 0.16s ease;
      }
      .ps-glass-inner {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        padding: 6px 11px;
        border-radius: 999px;
        border: 1px solid transparent;
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.02em;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }
      .ps-glass-btn.is-active {
        color: #F4EFE6;
      }
      .ps-glass-btn.is-active .ps-glass-inner {
        background: rgba(229, 200, 130, 0.18);
        border-color: rgba(229, 200, 130, 0.45);
        color: #F4EFE6;
      }
      .ps-glass-pill {
        appearance: none;
        min-height: 44px;
        padding: 0 12px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(244, 239, 230, 0.13);
        color: rgba(244, 239, 230, 0.78);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        white-space: nowrap;
        transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
      }
      .ps-glass-pill.is-on {
        background: rgba(229, 200, 130, 0.14);
        border-color: rgba(229, 200, 130, 0.48);
        color: #F3DFAC;
      }
      .ps-glass-pill-gold {
        background: linear-gradient(180deg, #E8CE8E 0%, #CFA859 100%);
        border-color: #F3DFAC;
        color: #0C1411;
        font-weight: 700;
      }
      .ps-dock-motion-title {
        font-size: 12px;
        font-weight: 600;
        color: #F4EFE6;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
        padding-left: 4px;
      }

      /* Smooth Curtain Seek Bar (Directly Integrated at Stage Bottom) */
      .ps-curtain-bar {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 2px 14px 8px;
        background: #0C1411;
        border-top: 1px solid rgba(244, 239, 230, 0.06);
      }
      .ps-curtain-bar.is-hidden {
        display: none;
      }
      .ps-curtain-lbl {
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.03em;
        color: rgba(244, 239, 230, 0.62);
        white-space: nowrap;
      }
      .ps-curtain-range {
        -webkit-appearance: none;
        appearance: none;
        flex: 1;
        min-width: 0;
        height: 44px;
        background: transparent;
        cursor: pointer;
        outline: none;
      }
      .ps-curtain-range::-webkit-slider-runnable-track {
        height: 3px;
        border-radius: 999px;
        background: linear-gradient(
          90deg,
          rgba(229, 92, 99, 0.72) 0%,
          #E5C882 var(--ps-curtain-pct, 50%),
          rgba(88, 196, 158, 0.68) 100%
        );
      }
      .ps-curtain-range::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 22px;
        height: 22px;
        margin-top: -9.5px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #FAF0D1 0%, #D9B464 62%, #8F6825 100%);
        border: 1.5px solid rgba(255, 250, 238, 0.92);
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.55);
      }
      .ps-curtain-range::-moz-range-track {
        height: 3px;
        border-radius: 999px;
        background: rgba(229, 200, 130, 0.35);
      }
      .ps-curtain-range::-moz-range-thumb {
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #FAF0D1 0%, #D9B464 62%, #8F6825 100%);
        border: 1.5px solid rgba(255, 250, 238, 0.92);
      }

      /* === 1. REAL-TIME 3-METRIC STRIP (Spacious Hairline Columns, No Cluttered Sub-boxes) === */
      .ps-metrics-strip {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        background: var(--surface, #121D19);
        border: 1px solid var(--border, rgba(244, 239, 230, 0.12));
        border-radius: 18px;
        padding: 13px 4px;
      }
      .ps-metric-cell {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 0 6px;
        min-width: 0;
        gap: 4px;
      }
      .ps-metric-cell + .ps-metric-cell {
        border-left: 1px solid var(--border, rgba(244, 239, 230, 0.10));
      }
      .ps-metric-label {
        font-size: 10.5px;
        font-weight: 600;
        letter-spacing: 0.02em;
        color: var(--ink-soft, #B8B2A6);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }
      .ps-metric-vals {
        font-size: 12.5px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--ink, #F4EFE6);
        white-space: nowrap;
        letter-spacing: -0.01em;
      }
      .ps-metric-before {
        color: var(--ink-soft, #B8B2A6);
        font-weight: 600;
      }
      .ps-metric-arrow {
        color: var(--ink-dim, #8D887E);
        font-weight: 500;
        margin: 0 2px;
        font-size: 11px;
      }
      .ps-metric-badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 2px 8px;
        border-radius: 999px;
        font-size: 10.5px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        background: rgba(229, 200, 130, 0.13);
        color: var(--gold, #E5C882);
      }
      .ps-metric-badge.is-improved {
        background: rgba(88, 196, 158, 0.16);
        color: #58C49E;
      }

      /* === 2. SINGLE-ROW PHOTO SWAP BAR (3 Hairline SVG Buttons, Zero Emojis) === */
      .ps-photo-bar {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
        gap: 8px;
        width: 100%;
      }
      .ps-photo-btn {
        appearance: none;
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 46px;
        padding: 8px 11px;
        border-radius: 14px;
        border: 1px solid var(--border, rgba(244, 239, 230, 0.13));
        background: var(--surface, #121D19);
        color: var(--ink, #F4EFE6);
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        transition: border-color 0.16s ease, background 0.16s ease, transform 0.1s ease;
      }
      .ps-photo-btn:active { transform: scale(0.985); }
      .ps-photo-btn.is-custom {
        border-color: rgba(229, 200, 130, 0.45);
      }
      .ps-photo-btn-model {
        padding: 8px 13px;
        color: var(--gold, #E5C882);
        border-color: rgba(229, 200, 130, 0.28);
      }
      .ps-file-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        opacity: 0;
        pointer-events: none;
      }

      /* === 3D MOTION CONTEXTUAL PANEL === */
      .ps-motion-card {
        background: var(--surface, #121D19);
        border: 1px solid var(--border, rgba(244, 239, 230, 0.12));
        border-radius: 18px;
        padding: 14px 15px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ps-motion-card.is-compact .ps-motion-expand {
        display: none;
      }
      .ps-motion-compact-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .ps-motion-compact-meta {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .ps-kicker {
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: var(--gold, #E5C882);
      }
      .ps-motion-title {
        font-family: var(--serif, Georgia, serif);
        font-size: 15px;
        font-weight: 600;
        color: var(--ink, #F4EFE6);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ps-motion-reason {
        font-size: 12px;
        line-height: 1.55;
        color: var(--ink-soft, #B8B2A6);
      }
      .ps-motion-line {
        font-size: 11.5px;
        font-weight: 600;
        color: var(--gold, #E5C882);
      }
      .ps-motion-desc {
        font-size: 12.5px;
        line-height: 1.65;
        color: var(--ink-soft, #B8B2A6);
      }
      .ps-motion-expand {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding-top: 8px;
        border-top: 1px solid var(--border, rgba(244, 239, 230, 0.09));
      }
      .ps-motion-actions {
        display: grid;
        grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
        gap: 8px;
      }
      .ps-link-pill {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 44px;
        padding: 0 13px;
        border-radius: 12px;
        border: 1px solid rgba(229, 200, 130, 0.36);
        background: var(--surface-2, #182621);
        color: var(--gold, #E5C882);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        white-space: nowrap;
        flex-shrink: 0;
        line-height: 1;
      }

      /* === 3. UNIFIED LINE SHEET & KARTE SAVE CARD === */
      .ps-export-card {
        background: var(--surface, #121D19);
        border: 1px solid var(--border, rgba(244, 239, 230, 0.12));
        border-radius: 20px;
        padding: 16px 15px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .ps-card-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 8px;
      }
      .ps-heading {
        font-family: var(--serif, Georgia, serif);
        font-size: 16px;
        font-weight: 600;
        letter-spacing: 0.02em;
        color: var(--ink, #F4EFE6);
      }
      .ps-head-sub {
        font-size: 11px;
        color: var(--ink-dim, #8D887E);
        white-space: nowrap;
      }

      .ps-fields {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .ps-field-label {
        display: block;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--ink-soft, #B8B2A6);
        margin-bottom: 5px;
      }
      .ps-input,
      .ps-select {
        width: 100%;
        min-height: 44px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--border, rgba(244, 239, 230, 0.15));
        background: var(--surface-2, #182621);
        color: var(--ink, #F4EFE6);
        font-family: inherit;
        font-size: 16px;
        line-height: 1.4;
        transition: border-color 0.16s ease;
      }
      .ps-input:focus,
      .ps-select:focus {
        outline: none;
        border-color: var(--gold, #E5C882);
      }
      .ps-input::placeholder {
        color: var(--ink-dim, #8D887E);
      }

      .ps-cta-stack {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 2px;
      }
      .ps-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        min-height: 46px;
        padding: 10px 14px;
        border-radius: 13px;
        border: 1px solid var(--border, rgba(244, 239, 230, 0.16));
        background: var(--surface-2, #182621);
        color: var(--ink, #F4EFE6);
        font-family: inherit;
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.01em;
        cursor: pointer;
        text-align: center;
        line-height: 1.3;
        width: 100%;
        transition: transform 0.1s ease, opacity 0.15s ease, border-color 0.15s ease;
      }
      .ps-btn:active { transform: scale(0.988); }
      .ps-btn-champagne {
        min-height: 48px;
        background: linear-gradient(180deg, #EBD498 0%, #CFA756 100%);
        border-color: #F3DFAC;
        color: #0C1411;
        box-shadow: 0 8px 22px rgba(207, 167, 86, 0.20);
      }
      .ps-btn-secondary {
        background: var(--forest, #1E4433);
        border-color: rgba(229, 200, 130, 0.42);
        color: #F4EFE6;
      }
      .ps-btn-subtle {
        background: var(--surface-2, #182621);
        border-color: var(--border, rgba(244, 239, 230, 0.16));
        color: var(--ink, #F4EFE6);
      }

      .ps-toast {
        min-height: 18px;
        font-size: 12px;
        font-weight: 600;
        color: var(--gold, #E5C882);
        line-height: 1.45;
      }
      .ps-toast:empty {
        display: none;
      }

      /* PNG Report Preview Drawer */
      .ps-report-box {
        display: none;
        flex-direction: column;
        gap: 10px;
        padding-top: 12px;
        border-top: 1px solid var(--border, rgba(244, 239, 230, 0.12));
      }
      .ps-report-box.is-open {
        display: flex;
      }
      .ps-report-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .ps-report-img {
        width: 100%;
        height: auto;
        border-radius: 14px;
        border: 1px solid var(--border, rgba(244, 239, 230, 0.16));
        display: block;
      }

      /* Quiet Privacy & Safety Footnotes */
      .ps-footnotes {
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding-top: 8px;
        border-top: 1px solid var(--border, rgba(244, 239, 230, 0.08));
      }
      .ps-privacy-note {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        font-size: 11px;
        color: var(--ink-soft, #B8B2A6);
        line-height: 1.45;
        text-align: center;
      }
      .ps-privacy-note svg {
        color: #58C49E;
        flex-shrink: 0;
      }
      .ps-disclaimer {
        font-size: 10.5px;
        line-height: 1.5;
        color: var(--ink-dim, #8D887E);
        text-align: center;
      }

      /* === iPAD LANDSCAPE & DESKTOP (>= 880px) 2-COLUMN CONSULTATION LAYOUT === */
      @media (min-width: 880px) {
        .ps-layout {
          display: grid;
          grid-template-columns: 440px minmax(0, 1fr);
          gap: 20px;
          align-items: start;
        }
        .ps-col-stage {
          position: sticky;
          top: 12px;
        }
        .ps-metric-vals {
          font-size: 13.5px;
        }
        .ps-head-pill {
          padding: 5px 11px;
          font-size: 12px;
        }
        .ps-motion-card.is-compact .ps-motion-expand {
          display: flex;
        }
      }

      /* === LIGHT THEME: WARM LINEN (IVORY) HIGH-CONTRAST MUSEUM HARMONY === */
      /* 3D Stage Frame intentionally preserves dark gallery interior (#0C1411) */
      html[data-brand-theme="ivory"] .ps-stage-frame {
        background: #0C1411;
        border-color: rgba(27, 36, 31, 0.22);
        box-shadow: 0 16px 38px rgba(27, 36, 31, 0.16);
      }
      html[data-brand-theme="ivory"] .ps-metrics-strip,
      html[data-brand-theme="ivory"] .ps-motion-card,
      html[data-brand-theme="ivory"] .ps-export-card {
        background: #FFFFFF;
        border-color: rgba(27, 36, 31, 0.13);
        box-shadow: 0 8px 24px rgba(27, 36, 31, 0.05);
      }
      html[data-brand-theme="ivory"] .ps-photo-btn {
        background: #FFFFFF;
        border-color: rgba(27, 36, 31, 0.16);
        color: #1B241F;
        box-shadow: 0 3px 10px rgba(27, 36, 31, 0.04);
      }
      html[data-brand-theme="ivory"] .ps-photo-btn-model {
        color: #7D5B1A;
        border-color: rgba(158, 118, 40, 0.42);
        background: #FAF5E9;
      }
      html[data-brand-theme="ivory"] .ps-metric-badge {
        background: rgba(158, 118, 40, 0.13);
        color: #7D5B1A;
      }
      html[data-brand-theme="ivory"] .ps-metric-badge.is-improved {
        background: rgba(27, 105, 71, 0.13);
        color: #1A6947;
      }
      html[data-brand-theme="ivory"] .ps-input,
      html[data-brand-theme="ivory"] .ps-select {
        background: #FAF8F4;
        border-color: rgba(27, 36, 31, 0.18);
        color: #1B241F;
      }
      html[data-brand-theme="ivory"] .ps-btn-champagne {
        background: linear-gradient(180deg, #B98E3A 0%, #966F24 100%);
        border-color: #87631F;
        color: #FFFFFF;
        box-shadow: 0 8px 20px rgba(150, 111, 36, 0.22);
      }
      html[data-brand-theme="ivory"] .ps-btn-secondary {
        background: #1B3B2B;
        border-color: #1B3B2B;
        color: #FFFFFF;
      }
      html[data-brand-theme="ivory"] .ps-btn-subtle {
        background: #F4EFE5;
        border-color: rgba(27, 36, 31, 0.18);
        color: #1B241F;
      }
      html[data-brand-theme="ivory"] .ps-link-pill {
        background: #FAF5E9;
        border-color: rgba(158, 118, 40, 0.42);
        color: #7D5B1A;
      }
      html[data-brand-theme="ivory"] .ps-privacy-note svg {
        color: #1A6947;
      }

      /* Navy & Noir subtle accent adaptation */
      html[data-brand-theme="noir"] .ps-btn-champagne {
        background: linear-gradient(180deg, #E3E7EE 0%, #C2C8D4 100%);
        border-color: #EEF1F6;
        color: #0B0B0D;
        box-shadow: 0 8px 20px rgba(214, 219, 227, 0.16);
      }
    `;
    document.head.appendChild(style);
  }

  /* --------------------------------------------------------------------------
     UI Rendering & Canvas Draw Functions
     -------------------------------------------------------------------------- */
  function showToast(msg) {
    if (!rootContainer) return;
    const el = rootContainer.querySelector('[data-ps-toast]');
    if (!el) return;
    el.textContent = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (el && el.textContent === msg) el.textContent = '';
    }, 4500);
  }

  function syncActiveClientFromBridge() {
    if (state.clientNameManual) return;
    if (bridgeRef && typeof bridgeRef.getActiveClient === 'function') {
      try {
        const active = bridgeRef.getActiveClient();
        if (active && active.name && active.name !== state.clientName) {
          state.clientId = active.id || '';
          state.clientName = active.name;
          if (rootContainer) {
            const nameInput = rootContainer.querySelector('[data-ps-client-name]');
            if (nameInput && document.activeElement !== nameInput) {
              nameInput.value = state.clientName;
            }
          }
        }
      } catch (_) {}
    }
  }

  function syncCurtainSeekbarVisual() {
    if (!rootContainer) return;
    const range = rootContainer.querySelector('[data-ps-curtain-range]');
    if (!range) return;
    const pct = Math.round(clamp(state.curtainRatio, 0.04, 0.96) * 100);
    range.value = String(pct);
    range.style.setProperty('--ps-curtain-pct', `${pct}%`);
  }

  function drawEditCanvas() {
    if (!rootContainer) return;
    const canvas = rootContainer.querySelector('[data-ps-edit-canvas]');
    if (!canvas) return;

    const pair = getCurrentSlots();
    const slotData = pair[state.activeSlot];
    const hasImg = Boolean(slotData && slotData.img);

    const slotLabelEl = rootContainer.querySelector('[data-ps-edit-corner-label]');
    const slotDotEl = rootContainer.querySelector('[data-ps-edit-corner-dot]');
    const hintEl = rootContainer.querySelector('[data-ps-edit-hint]');
    if (slotLabelEl) {
      slotLabelEl.textContent = state.activeSlot === 'before' ? '施術前・点調整' : '施術後・点調整';
    }
    if (slotDotEl) {
      slotDotEl.className = state.activeSlot === 'before' ? 'ps-dot-before' : 'ps-dot-after';
    }
    if (hintEl) {
      hintEl.classList.toggle('is-dragging', Boolean(state.draggingPoint));
    }

    const ctx = canvas.getContext('2d');
    drawContainedPhoto(ctx, slotData ? slotData.img : null, 0, 0, canvas.width, canvas.height);

    if (hasImg) {
      drawPostureOverlay(
        ctx,
        slotData,
        state.viewType,
        state.activeSlot,
        { x: 0, y: 0, w: canvas.width, h: canvas.height },
        {
          showHandles: true,
          showEditTags: true,
          showAngleValue: false,
          activeDragKey: state.draggingPoint,
        }
      );

      if (state.draggingPoint) {
        drawLoupeWindow(ctx, slotData, state.draggingPoint, canvas.width, canvas.height);
      }
    }
  }

  function drawCompareCanvases() {
    if (!rootContainer) return;
    const pair = getCurrentSlots();
    const curtainWrap = rootContainer.querySelector('[data-ps-curtain-wrap]');
    const splitWrap = rootContainer.querySelector('[data-ps-split-wrap]');
    const curtainBar = rootContainer.querySelector('[data-ps-curtain-bar]');

    const isCurtain = state.compareSubMode === 'curtain';
    if (curtainWrap) curtainWrap.style.display = isCurtain ? 'block' : 'none';
    if (splitWrap) splitWrap.style.display = isCurtain ? 'none' : 'grid';
    if (curtainBar) curtainBar.classList.toggle('is-hidden', !isCurtain);

    if (!isCurtain) {
      const cBefore = rootContainer.querySelector('[data-ps-split-before]');
      const cAfter = rootContainer.querySelector('[data-ps-split-after]');
      [
        [cBefore, 'before', pair.before],
        [cAfter, 'after', pair.after],
      ].forEach(([cv, slotKey, slotData]) => {
        if (!cv) return;
        const ctx = cv.getContext('2d');
        drawContainedPhoto(ctx, slotData.img, 0, 0, cv.width, cv.height);
        if (slotData.img && state.showOverlay) {
          drawPostureOverlay(
            ctx,
            slotData,
            state.viewType,
            slotKey,
            { x: 0, y: 0, w: cv.width, h: cv.height },
            { showHandles: false, showEditTags: false, showAngleValue: true }
          );
        }
      });
      return;
    }

    const cv = rootContainer.querySelector('[data-ps-curtain-canvas]');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const w = cv.width;
    const h = cv.height;
    const splitX = Math.round(w * clamp(state.curtainRatio, 0.04, 0.96));

    // Right side: AFTER
    drawContainedPhoto(ctx, pair.after.img, 0, 0, w, h);
    if (pair.after.img && state.showOverlay) {
      drawPostureOverlay(ctx, pair.after, state.viewType, 'after', { x: 0, y: 0, w, h }, {
        showHandles: false,
        showEditTags: false,
        showAngleValue: true,
      });
    }

    // Left side: BEFORE (clipped cleanly at splitX)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();
    drawContainedPhoto(ctx, pair.before.img, 0, 0, w, h);
    if (pair.before.img && state.showOverlay) {
      drawPostureOverlay(ctx, pair.before, state.viewType, 'before', { x: 0, y: 0, w, h }, {
        showHandles: false,
        showEditTags: false,
        showAngleValue: true,
      });
    }
    ctx.restore();

    drawCurtainDivider(ctx, splitX, h, w);
  }

  function renderMetricsSection() {
    if (!rootContainer) return;
    const strip = rootContainer.querySelector('[data-ps-metrics]');
    if (!strip) return;

    const summary = computeComparisonSummary();
    strip.innerHTML = summary.items.map((item) => {
      const bStr = summary.hasBefore ? `${item.before.toFixed(1)}${item.unit}` : '--';
      const aStr = summary.hasAfter ? `${item.after.toFixed(1)}${item.unit}` : '--';
      const hasBoth = summary.hasBefore && summary.hasAfter;
      const sign = item.delta > 0 ? '+' : '';
      const deltaStr = hasBoth ? `${sign}${item.delta.toFixed(1)}${item.unit}` : '比較待ち';
      const improved = hasBoth && item.delta < -0.2;

      return `
        <div class="ps-metric-cell">
          <div class="ps-metric-label">${escapeHtml(item.label)}</div>
          <div class="ps-metric-vals">
            <span class="ps-metric-before">${escapeHtml(bStr)}</span><span class="ps-metric-arrow">→</span><span>${escapeHtml(aStr)}</span>
          </div>
          <span class="ps-metric-badge${improved ? ' is-improved' : ''}">${escapeHtml(deltaStr)}</span>
        </div>
      `;
    }).join('');
  }

  function renderMotionView() {
    if (!rootContainer) return;
    const rec = getRecommendedMotions();
    const sc = rec.scenario;
    const pair = getCurrentSlots();
    const scenarios = getAllScenarios();
    const order = getScenarioOrderList();

    // Left posture preview in 3D Link stage
    const moCanvas = rootContainer.querySelector('[data-ps-motion-canvas]');
    if (moCanvas) {
      const slotKey = pair.before.img ? 'before' : 'after';
      const slotData = pair[slotKey];
      const ctx = moCanvas.getContext('2d');
      drawContainedPhoto(ctx, slotData.img, 0, 0, moCanvas.width, moCanvas.height);
      if (slotData.img) {
        drawPostureOverlay(
          ctx,
          slotData,
          state.viewType,
          slotKey,
          { x: 0, y: 0, w: moCanvas.width, h: moCanvas.height },
          { showHandles: false, showEditTags: false, showAngleValue: false }
        );
      }
    }

    // Right 3D fascia poster in 3D Link stage
    const posterWrap = rootContainer.querySelector('[data-ps-motion-poster]');
    if (posterWrap) {
      const posterUrl = getPosterUrl(rec.activeKey, sc);
      if (posterWrap.dataset.lastPoster !== posterUrl) {
        posterWrap.dataset.lastPoster = posterUrl;
        posterWrap.innerHTML = `<img src="${escapeHtml(posterUrl)}" alt="${escapeHtml(sc.name || '')}" />`;
        const imgEl = posterWrap.querySelector('img');
        if (imgEl) {
          imgEl.onerror = () => {
            posterWrap.innerHTML = `<div class="ps-poster-fallback">#${escapeHtml(sc.num || 1)}<br/>${escapeHtml(sc.name || '')}</div>`;
          };
        }
      }
    }

    const scTitleText = `#${sc.num || 1} ${sc.shortTitle || sc.name || ''}`;
    const dockTitleEl = rootContainer.querySelector('[data-ps-dock-motion-title]');
    const reasonEl = rootContainer.querySelector('[data-ps-motion-reason]');
    const titleEl = rootContainer.querySelector('[data-ps-motion-title]');
    const lineEl = rootContainer.querySelector('[data-ps-motion-line]');
    const descEl = rootContainer.querySelector('[data-ps-motion-desc]');
    const selectEl = rootContainer.querySelector('[data-ps-motion-select]');
    const motionCard = rootContainer.querySelector('[data-ps-motion-card]');
    const compactBtn = rootContainer.querySelector('[data-ps-open-motion-tab]');

    if (dockTitleEl) dockTitleEl.textContent = scTitleText;
    if (titleEl) titleEl.textContent = scTitleText;
    if (reasonEl) reasonEl.textContent = rec.reason;
    if (lineEl) lineEl.textContent = (sc.pro && sc.pro.fasciaLine) ? `筋膜ライン：${sc.pro.fasciaLine}` : '';
    if (descEl) descEl.textContent = sc.catchText || '';

    if (motionCard) {
      motionCard.classList.toggle('is-compact', state.compareMode !== 'motion');
    }
    if (compactBtn) {
      compactBtn.style.display = state.compareMode === 'motion' ? 'none' : 'inline-flex';
    }

    if (selectEl) {
      const expectedCount = order.length;
      if (selectEl.options.length !== expectedCount) {
        selectEl.innerHTML = order.map((k) => {
          const item = scenarios[k];
          if (!item) return '';
          return `<option value="${escapeHtml(k)}">#${item.num || ''} ${escapeHtml(item.name || k)}</option>`;
        }).join('');
      }
      if (selectEl.value !== rec.activeKey) {
        selectEl.value = rec.activeKey;
      }
    }
  }

  function renderAllViews() {
    if (!rootContainer) return;
    syncActiveClientFromBridge();

    rootContainer.querySelectorAll('[data-ps-view-type]').forEach((btn) => {
      const active = btn.dataset.psViewType === state.viewType;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    rootContainer.querySelectorAll('[data-ps-mode-tab]').forEach((btn) => {
      const active = btn.dataset.psModeTab === state.compareMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    rootContainer.querySelectorAll('[data-ps-panel]').forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.psPanel === state.compareMode);
    });

    rootContainer.querySelectorAll('[data-ps-slot-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.psSlotTab === state.activeSlot);
    });

    rootContainer.querySelectorAll('[data-ps-compare-sub]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.psCompareSub === state.compareSubMode);
    });

    const ovBtn = rootContainer.querySelector('[data-ps-toggle-overlay]');
    if (ovBtn) {
      ovBtn.classList.toggle('is-on', state.showOverlay);
      ovBtn.setAttribute('aria-pressed', state.showOverlay ? 'true' : 'false');
    }

    syncCurtainSeekbarVisual();

    // Update photo swap button states cleanly
    const pair = getCurrentSlots();
    const beforeBtn = rootContainer.querySelector('[data-ps-pick="before"]');
    const afterBtn = rootContainer.querySelector('[data-ps-pick="after"]');
    if (beforeBtn) beforeBtn.classList.toggle('is-custom', Boolean(pair.before.img && !pair.before.isSample));
    if (afterBtn) afterBtn.classList.toggle('is-custom', Boolean(pair.after.img && !pair.after.isSample));

    renderMetricsSection();
    drawEditCanvas();
    drawCompareCanvases();
    renderMotionView();
  }

  /* --------------------------------------------------------------------------
     Pointer Interactions (Landmark Drag >= 56px Hit Area & Curtain Slide)
     -------------------------------------------------------------------------- */
  function getNormalizedPointFromEvent(canvas, ev) {
    const rect = canvas.getBoundingClientRect();
    const x = clamp((ev.clientX - rect.left) / Math.max(1, rect.width), 0.03, 0.97);
    const y = clamp((ev.clientY - rect.top) / Math.max(1, rect.height), 0.03, 0.97);
    return { x, y, rect };
  }

  function findHitLandmark(canvas, ev, slotData) {
    if (!slotData || !slotData.points) return null;
    const rect = canvas.getBoundingClientRect();
    const px = ev.clientX - rect.left;
    const py = ev.clientY - rect.top;
    const keys = state.viewType === 'side' ? SIDE_KEYS : FRONT_KEYS;
    const hitRadiusPx = 30; // 60px touch diameter (> 44px thumb standard)

    let bestKey = null;
    let bestDist = hitRadiusPx;
    keys.forEach((k) => {
      const pt = slotData.points[k];
      if (!pt) return;
      const dx = pt.x * rect.width - px;
      const dy = pt.y * rect.height - py;
      const d = Math.hypot(dx, dy);
      if (d <= bestDist) {
        bestDist = d;
        bestKey = k;
      }
    });
    return bestKey;
  }

  function bindCanvasInteractions(container) {
    const editCanvas = container.querySelector('[data-ps-edit-canvas]');
    if (editCanvas) {
      editCanvas.addEventListener('pointerdown', (ev) => {
        const pair = getCurrentSlots();
        const slotData = pair[state.activeSlot];
        if (!slotData || !slotData.img) return;

        const hitKey = findHitLandmark(editCanvas, ev, slotData);
        if (!hitKey) return;

        ev.preventDefault();
        state.draggingPoint = hitKey;
        state.draggingPointerId = ev.pointerId;
        try { editCanvas.setPointerCapture(ev.pointerId); } catch (_) {}
        drawEditCanvas();
      });

      editCanvas.addEventListener('pointermove', (ev) => {
        if (!state.draggingPoint || ev.pointerId !== state.draggingPointerId) return;
        const pair = getCurrentSlots();
        const slotData = pair[state.activeSlot];
        if (!slotData || !slotData.points[state.draggingPoint]) return;

        ev.preventDefault();
        const pos = getNormalizedPointFromEvent(editCanvas, ev);
        slotData.points[state.draggingPoint] = { x: pos.x, y: pos.y };
        drawEditCanvas();
        renderMetricsSection();
      });

      const endDrag = (ev) => {
        if (!state.draggingPoint) return;
        if (ev.pointerId !== state.draggingPointerId) return;
        state.draggingPoint = null;
        state.draggingPointerId = null;
        try { editCanvas.releasePointerCapture(ev.pointerId); } catch (_) {}
        renderAllViews();
      };

      editCanvas.addEventListener('pointerup', endDrag);
      editCanvas.addEventListener('pointercancel', endDrag);
    }

    const curtainCanvas = container.querySelector('[data-ps-curtain-canvas]');
    if (curtainCanvas) {
      const updateCurtainFromEv = (ev) => {
        const rect = curtainCanvas.getBoundingClientRect();
        state.curtainRatio = clamp((ev.clientX - rect.left) / Math.max(1, rect.width), 0.04, 0.96);
        syncCurtainSeekbarVisual();
        drawCompareCanvases();
      };

      curtainCanvas.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        state.draggingCurtain = true;
        try { curtainCanvas.setPointerCapture(ev.pointerId); } catch (_) {}
        updateCurtainFromEv(ev);
      });

      curtainCanvas.addEventListener('pointermove', (ev) => {
        if (!state.draggingCurtain) return;
        ev.preventDefault();
        updateCurtainFromEv(ev);
      });

      const stopCurtain = (ev) => {
        if (!state.draggingCurtain) return;
        state.draggingCurtain = false;
        try { curtainCanvas.releasePointerCapture(ev.pointerId); } catch (_) {}
      };
      curtainCanvas.addEventListener('pointerup', stopCurtain);
      curtainCanvas.addEventListener('pointercancel', stopCurtain);
    }
  }

  /* --------------------------------------------------------------------------
     Mount Entry Point (Hero-First Above-the-Fold, Auto-Loads Real 3D Models)
     -------------------------------------------------------------------------- */
  function mount(containerEl, bridge) {
    if (!containerEl) return null;
    injectStyles();

    if (typeof unsubBrand === 'function') { unsubBrand(); unsubBrand = null; }
    if (typeof unsubTier === 'function') { unsubTier(); unsubTier = null; }

    rootContainer = containerEl;
    bridgeRef = bridge && typeof bridge === 'object' ? bridge : {};

    syncActiveClientFromBridge();

    containerEl.innerHTML = `
      <div class="ps-wrap">
        <div class="ps-layout">

          <!-- LEFT / HERO COLUMN: Museum 3D Stage + Real-Time 3-Metric Strip -->
          <div class="ps-col-stage">
            <section class="ps-stage-frame" aria-label="姿勢チェック比較ステージ">
              <!-- Ultra-Slim Header Bar: View Toggle (Left) | Mode Switch (Right) -->
              <header class="ps-stage-header">
                <div class="ps-head-group ps-head-group-view" role="tablist" aria-label="撮影向き">
                  <button type="button" class="ps-head-btn is-active" role="tab" aria-selected="true" data-ps-view-type="side">
                    <span class="ps-head-pill">横向き</span>
                  </button>
                  <button type="button" class="ps-head-btn" role="tab" aria-selected="false" data-ps-view-type="front">
                    <span class="ps-head-pill">正面</span>
                  </button>
                </div>

                <div class="ps-head-group" role="tablist" aria-label="表示モード">
                  <button type="button" class="ps-head-btn is-active" role="tab" aria-selected="true" data-ps-mode-tab="compare">
                    <span class="ps-head-pill">前後比較</span>
                  </button>
                  <button type="button" class="ps-head-btn" role="tab" aria-selected="false" data-ps-mode-tab="edit">
                    <span class="ps-head-pill">点調整</span>
                  </button>
                  <button type="button" class="ps-head-btn" role="tab" aria-selected="false" data-ps-mode-tab="motion">
                    <span class="ps-head-pill">3D連動</span>
                  </button>
                </div>
              </header>

              <!-- PANEL 1 (Default): Before & After Comparison (Curtain / 2-Pane Split) -->
              <div class="ps-stage-panel is-active" data-ps-panel="compare">
                <div class="ps-canvas-stage" data-ps-curtain-wrap>
                  <div class="ps-corner-tag ps-corner-left">
                    <span class="ps-dot-before" aria-hidden="true"></span><span>施術前</span>
                  </div>
                  <div class="ps-corner-tag ps-corner-right">
                    <span class="ps-dot-after" aria-hidden="true"></span><span>施術後</span>
                  </div>
                  <canvas class="ps-canvas ps-canvas-curtain" width="${STAGE_W}" height="${STAGE_H}" data-ps-curtain-canvas></canvas>
                </div>

                <div class="ps-dual-stage" data-ps-split-wrap style="display:none;">
                  <div class="ps-dual-pane">
                    <div class="ps-corner-tag ps-corner-left">
                      <span class="ps-dot-before" aria-hidden="true"></span><span>施術前</span>
                    </div>
                    <canvas class="ps-dual-canvas" width="540" height="720" data-ps-split-before></canvas>
                  </div>
                  <div class="ps-dual-pane">
                    <div class="ps-corner-tag ps-corner-left">
                      <span class="ps-dot-after" aria-hidden="true"></span><span>施術後</span>
                    </div>
                    <canvas class="ps-dual-canvas" width="540" height="720" data-ps-split-after></canvas>
                  </div>
                </div>

                <!-- Floating Glass Controls cleanly parked below feet (0px overlap) -->
                <div class="ps-stage-dock">
                  <div class="ps-glass-group" role="tablist" aria-label="比較スタイル">
                    <button type="button" class="ps-glass-btn is-active" data-ps-compare-sub="curtain"><span class="ps-glass-inner">重ね比較</span></button>
                    <button type="button" class="ps-glass-btn" data-ps-compare-sub="split"><span class="ps-glass-inner">2画面並列</span></button>
                  </div>
                  <button type="button" class="ps-glass-pill is-on" aria-pressed="true" data-ps-toggle-overlay>
                    <span class="ps-dot-gold" aria-hidden="true"></span><span>基準線</span>
                  </button>
                </div>

                <!-- Synchronized Smooth Curtain Seekbar -->
                <div class="ps-curtain-bar" data-ps-curtain-bar>
                  <span class="ps-curtain-lbl">施術前</span>
                  <input type="range" min="4" max="96" value="50" class="ps-curtain-range" data-ps-curtain-range aria-label="施術前後の比較スライダー" />
                  <span class="ps-curtain-lbl">施術後</span>
                </div>
              </div>

              <!-- PANEL 2: Precision Point Editor with 2.2x Auto-Dodging Loupe -->
              <div class="ps-stage-panel" data-ps-panel="edit">
                <div class="ps-canvas-stage">
                  <div class="ps-corner-tag ps-corner-left">
                    <span class="ps-dot-before" data-ps-edit-corner-dot aria-hidden="true"></span>
                    <span data-ps-edit-corner-label>施術前・点調整</span>
                  </div>
                  <div class="ps-corner-tag ps-corner-right ps-corner-hint" data-ps-edit-hint>
                    点をドラッグで2.2倍拡大
                  </div>
                  <canvas class="ps-canvas ps-canvas-edit" width="${STAGE_W}" height="${STAGE_H}" data-ps-edit-canvas></canvas>
                </div>

                <div class="ps-stage-dock">
                  <div class="ps-glass-group" role="tablist" aria-label="調整対象">
                    <button type="button" class="ps-glass-btn is-active" data-ps-slot-tab="before"><span class="ps-glass-inner">施術前</span></button>
                    <button type="button" class="ps-glass-btn" data-ps-slot-tab="after"><span class="ps-glass-inner">施術後</span></button>
                  </div>
                  <button type="button" class="ps-glass-pill" data-ps-reset-points>
                    ${ICONS.reset}<span>初期位置</span>
                  </button>
                </div>
              </div>

              <!-- PANEL 3: 3D Fascia Motion Linked Stage -->
              <div class="ps-stage-panel" data-ps-panel="motion">
                <div class="ps-dual-stage">
                  <div class="ps-dual-pane">
                    <div class="ps-corner-tag ps-corner-left">
                      <span class="ps-dot-before" aria-hidden="true"></span><span>姿勢チェック</span>
                    </div>
                    <canvas class="ps-dual-canvas" width="540" height="720" data-ps-motion-canvas></canvas>
                  </div>
                  <div class="ps-dual-pane">
                    <div class="ps-corner-tag ps-corner-left">
                      <span class="ps-dot-gold" aria-hidden="true"></span><span>連動3D筋膜</span>
                    </div>
                    <div class="ps-poster-fill" data-ps-motion-poster></div>
                  </div>
                </div>

                <div class="ps-stage-dock">
                  <span class="ps-dock-motion-title" data-ps-dock-motion-title></span>
                  <button type="button" class="ps-glass-pill ps-glass-pill-gold" data-ps-play-motion>
                    ${ICONS.play}<span>この3D動作を再生</span>
                  </button>
                </div>
              </div>
            </section>

            <!-- 1. Real-Time 3-Metric Strip -->
            <div class="ps-metrics-strip" data-ps-metrics aria-label="姿勢バランス数値"></div>
          </div>

          <!-- RIGHT / CONTROLS COLUMN: Photo Swap Bar + 3D Link + Unified Export & Karte Card -->
          <div class="ps-col-controls">

            <!-- 2. Single-Row Photo Swap Bar (3 Clean SVG Buttons, Zero Emojis) -->
            <div class="ps-photo-bar">
              <button type="button" class="ps-photo-btn" data-ps-pick="before">
                <span class="ps-dot-before" aria-hidden="true"></span>
                ${ICONS.photo}
                <span>施術前の写真</span>
              </button>
              <button type="button" class="ps-photo-btn" data-ps-pick="after">
                <span class="ps-dot-after" aria-hidden="true"></span>
                ${ICONS.photo}
                <span>施術後の写真</span>
              </button>
              <button type="button" class="ps-photo-btn ps-photo-btn-model" data-ps-sample-btn>
                ${ICONS.model3d}
                <span>3D見本</span>
              </button>
              <input type="file" accept="image/*" class="ps-file-hidden" data-ps-file="before" />
              <input type="file" accept="image/*" class="ps-file-hidden" data-ps-file="after" />
            </div>

            <!-- Auto-Linked 3D Fascia Guidance Card -->
            <section class="ps-motion-card is-compact" data-ps-motion-card>
              <div class="ps-motion-compact-row">
                <div class="ps-motion-compact-meta">
                  <span class="ps-kicker">姿勢に連動する3D筋膜</span>
                  <div class="ps-motion-title" data-ps-motion-title></div>
                </div>
                <button type="button" class="ps-link-pill" data-ps-open-motion-tab>3D連動を見る</button>
              </div>

              <div class="ps-motion-expand">
                <div class="ps-motion-reason" data-ps-motion-reason></div>
                <div class="ps-motion-line" data-ps-motion-line></div>
                <div class="ps-motion-desc" data-ps-motion-desc></div>

                <label>
                  <span class="ps-field-label">3D動作を切り替え（全30動作）</span>
                  <select class="ps-select" data-ps-motion-select></select>
                </label>

                <div class="ps-motion-actions">
                  <button type="button" class="ps-btn ps-btn-secondary" data-ps-play-motion-card>
                    ${ICONS.play}<span>この3D動作を再生</span>
                  </button>
                  <button type="button" class="ps-btn ps-btn-subtle" data-ps-send-qr>
                    ${ICONS.qr}<span>QR説明書へ</span>
                  </button>
                </div>
              </div>
            </section>

            <!-- 3. Unified LINE Sheet & Karte Save Card -->
            <section class="ps-export-card">
              <div class="ps-card-head">
                <h3 class="ps-heading">比較シート作成・カルテ保存</h3>
                <span class="ps-head-sub">自院ブランド反映</span>
              </div>

              <div class="ps-fields">
                <label>
                  <span class="ps-field-label">お客様のお名前（任意）</span>
                  <input type="text" class="ps-input" data-ps-client-name maxlength="40" placeholder="例：山田 花子" value="${escapeHtml(state.clientName)}" />
                </label>
                <label>
                  <span class="ps-field-label">担当からのひとことメモ</span>
                  <input type="text" class="ps-input" data-ps-memo maxlength="120" placeholder="空欄時は自院設定の定型文が入ります" value="${escapeHtml(state.memo)}" />
                </label>
              </div>

              <div class="ps-cta-stack">
                <button type="button" class="ps-btn ps-btn-champagne" data-ps-export-sheet>
                  ${ICONS.sheet}<span>ビフォーアフター比較シートを作成</span>
                </button>
                <button type="button" class="ps-btn ps-btn-secondary" data-ps-save-karte>
                  ${ICONS.karte}<span>カルテへ保存</span>
                </button>
              </div>

              <div class="ps-toast" data-ps-toast role="status" aria-live="polite"></div>

              <div class="ps-report-box" data-ps-report-box>
                <div class="ps-report-head">
                  <strong style="font-size:12.5px;">LINE送付用シート（1080×1620 PNG）</strong>
                  <button type="button" class="ps-link-pill" data-ps-close-report>閉じる</button>
                </div>
                <img class="ps-report-img" data-ps-report-img alt="姿勢バランス比較シート" />
                <button type="button" class="ps-btn ps-btn-champagne" data-ps-download-report>
                  PNG画像を保存
                </button>
              </div>

              <div class="ps-footnotes">
                <div class="ps-privacy-note">
                  ${ICONS.shield}<span>写真・記録はこの端末内だけに保存され外部送信されません</span>
                </div>
                <p class="ps-disclaimer">
                  ※姿勢のバランス目安を確認する視覚ガイドです（医療行為の代わりではありません）
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    `;

    /* Bind UI Event Listeners */
    containerEl.querySelectorAll('[data-ps-view-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextType = btn.dataset.psViewType;
        if (nextType === state.viewType) return;
        state.viewType = nextType;
        state.manualMotionOverride = false;
        state.draggingPoint = null;
        renderAllViews();
        // Automatically load calibrated real 3D models if user has not uploaded photos for this orientation
        ensureModelsForView(nextType, false);
      });
    });

    containerEl.querySelectorAll('[data-ps-mode-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.compareMode = btn.dataset.psModeTab;
        renderAllViews();
      });
    });

    const openMotionTabBtn = containerEl.querySelector('[data-ps-open-motion-tab]');
    if (openMotionTabBtn) {
      openMotionTabBtn.addEventListener('click', () => {
        state.compareMode = 'motion';
        renderAllViews();
      });
    }

    containerEl.querySelectorAll('[data-ps-slot-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeSlot = btn.dataset.psSlotTab;
        renderAllViews();
      });
    });

    containerEl.querySelectorAll('[data-ps-compare-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.compareSubMode = btn.dataset.psCompareSub;
        renderAllViews();
      });
    });

    const toggleOvBtn = containerEl.querySelector('[data-ps-toggle-overlay]');
    if (toggleOvBtn) {
      toggleOvBtn.addEventListener('click', () => {
        state.showOverlay = !state.showOverlay;
        renderAllViews();
      });
    }

    const curtainRange = containerEl.querySelector('[data-ps-curtain-range]');
    if (curtainRange) {
      curtainRange.addEventListener('input', () => {
        state.curtainRatio = clamp(Number(curtainRange.value) / 100, 0.04, 0.96);
        syncCurtainSeekbarVisual();
        drawCompareCanvases();
      });
    }

    // Real photo uploaders (Before / After -> local 1080px JPEG compression)
    ['before', 'after'].forEach((slotKey) => {
      const pickBtn = containerEl.querySelector(`[data-ps-pick="${slotKey}"]`);
      const fileInput = containerEl.querySelector(`[data-ps-file="${slotKey}"]`);
      if (pickBtn && fileInput) {
        pickBtn.addEventListener('click', () => {
          fileInput.value = '';
          fileInput.click();
        });
        fileInput.addEventListener('change', () => {
          const file = fileInput.files && fileInput.files[0];
          if (!file) return;
          showToast('写真を端末内で読み込んでいます...');
          readFileAsCompressedImage(file)
            .then(({ img, dataUrl }) => {
              const pair = getCurrentSlots();
              const defaults = state.viewType === 'front' ? DEFAULT_FRONT_POINTS : DEFAULT_SIDE_POINTS;
              pair[slotKey].img = img;
              pair[slotKey].dataUrl = dataUrl;
              pair[slotKey].isSample = false;
              pair[slotKey].points = clonePoints(defaults[slotKey]);
              state.activeSlot = slotKey;
              state.compareMode = 'edit';
              renderAllViews();
              showToast(
                slotKey === 'before'
                  ? '施術前の写真を読み込みました。点をドラッグして合わせてください。'
                  : '施術後の写真を読み込みました。点をドラッグして合わせてください。'
              );
            })
            .catch((err) => {
              showToast(err && err.message ? err.message : '写真の読み込みに失敗しました。');
            });
        });
      }
    });

    // Restore 3D model button
    const sampleBtn = containerEl.querySelector('[data-ps-sample-btn]');
    if (sampleBtn) {
      sampleBtn.addEventListener('click', () => {
        loadSampleDemo(state.viewType);
      });
    }

    // Reset current slot points
    const resetPtsBtn = containerEl.querySelector('[data-ps-reset-points]');
    if (resetPtsBtn) {
      resetPtsBtn.addEventListener('click', () => {
        const pair = getCurrentSlots();
        const defaults = state.viewType === 'front' ? DEFAULT_FRONT_POINTS : DEFAULT_SIDE_POINTS;
        pair[state.activeSlot].points = clonePoints(defaults[state.activeSlot]);
        renderAllViews();
        showToast('点の位置を初期位置へ戻しました。');
      });
    }

    // 3D Motion selector & play / QR triggers
    const motionSelect = containerEl.querySelector('[data-ps-motion-select]');
    if (motionSelect) {
      motionSelect.addEventListener('change', () => {
        state.selectedMotionKey = motionSelect.value;
        state.manualMotionOverride = true;
        renderMotionView();
      });
    }

    const triggerPlayMotion = () => {
      const rec = getRecommendedMotions();
      if (typeof bridgeRef.selectScenarioAndShowDemo === 'function') {
        bridgeRef.selectScenarioAndShowDemo(rec.activeKey);
      } else {
        showToast(`3D動作「${rec.scenario.name}」を選択しました。`);
      }
    };
    const playMotionBtn = containerEl.querySelector('[data-ps-play-motion]');
    const playMotionCardBtn = containerEl.querySelector('[data-ps-play-motion-card]');
    if (playMotionBtn) playMotionBtn.addEventListener('click', triggerPlayMotion);
    if (playMotionCardBtn) playMotionCardBtn.addEventListener('click', triggerPlayMotion);

    const sendQrBtn = containerEl.querySelector('[data-ps-send-qr]');
    if (sendQrBtn) {
      sendQrBtn.addEventListener('click', () => {
        if (!requireProForPosture()) return;
        const rec = getRecommendedMotions();
        if (typeof bridgeRef.openQrWithMotions === 'function') {
          bridgeRef.openQrWithMotions([rec.activeKey], state.clientName.trim());
        } else {
          showToast('QR説明書機能と接続していません。');
        }
      });
    }

    // Client name & memo inputs
    const nameInput = containerEl.querySelector('[data-ps-client-name]');
    if (nameInput) {
      nameInput.addEventListener('input', () => {
        state.clientName = nameInput.value;
        state.clientNameManual = nameInput.value.trim().length > 0;
      });
    }
    const memoInput = containerEl.querySelector('[data-ps-memo]');
    if (memoInput) {
      memoInput.addEventListener('input', () => {
        state.memo = memoInput.value;
      });
    }

    // Export report PNG & preview drawer
    const exportBtn = containerEl.querySelector('[data-ps-export-sheet]');
    const reportBox = containerEl.querySelector('[data-ps-report-box]');
    const reportImg = containerEl.querySelector('[data-ps-report-img]');
    const closeReportBtn = containerEl.querySelector('[data-ps-close-report]');
    const downloadReportBtn = containerEl.querySelector('[data-ps-download-report]');

    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        showToast('比較シートを作成しています...');
        exportReportPng(false).then((dataUrl) => {
          if (!dataUrl) return;
          if (reportImg) reportImg.src = dataUrl;
          if (reportBox) reportBox.classList.add('is-open');
          showToast('LINE送付用シートを作成しました。下のボタンから保存できます。');
        });
      });
    }
    if (closeReportBtn && reportBox) {
      closeReportBtn.addEventListener('click', () => {
        reportBox.classList.remove('is-open');
      });
    }
    if (downloadReportBtn) {
      downloadReportBtn.addEventListener('click', () => {
        if (!requireProForPosture()) return;
        if (latestReportDataUrl) {
          triggerPngDownload(latestReportDataUrl);
          showToast('PNG画像の保存を開始しました。');
        } else {
          exportReportPng(true);
        }
      });
    }

    // Save to Karte
    const saveKarteBtn = containerEl.querySelector('[data-ps-save-karte]');
    if (saveKarteBtn) {
      saveKarteBtn.addEventListener('click', () => {
        saveCurrentToKarte();
      });
    }

    bindCanvasInteractions(containerEl);

    // React to brand theme changes & tier changes
    if (global.RootonBrand && typeof global.RootonBrand.onChange === 'function') {
      unsubBrand = global.RootonBrand.onChange(() => {
        renderAllViews();
      });
    }
    if (typeof bridgeRef.onTierChange === 'function') {
      try {
        unsubTier = bridgeRef.onTierChange(() => {
          renderAllViews();
        });
      } catch (_) {}
    }

    renderAllViews();

    // Immediately auto-load real 3D side models, then quietly warm front models in background
    ensureModelsForView(state.viewType, false).then(() => {
      const otherView = state.viewType === 'side' ? 'front' : 'side';
      ensureModelsForView(otherView, false);
    });

    return {
      refresh: renderAllViews,
      destroy: () => {
        if (typeof unsubBrand === 'function') unsubBrand();
        if (typeof unsubTier === 'function') unsubTier();
      },
    };
  }

  const RootonPosture = {
    mount,
    loadSampleDemo,
    getLatestSnapshot,
    openForClient,
    exportReportPng,
    setCompareMode,
  };

  global.RootonPosture = RootonPosture;
})(typeof window !== 'undefined' ? window : globalThis);
