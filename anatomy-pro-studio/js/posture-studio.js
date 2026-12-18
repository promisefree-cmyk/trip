/* ============================================================================
   Rooton 3D PRO Studio 2.0 — Posture Check & Before/After Comparison Studio
   Module: window.RootonPosture
   Features:
   - Local-only photo processing (no external upload)
   - Side (5 landmarks) & Front (6 landmarks) posture check modes
   - 1-tap studio silhouette sample generator (before & after)
   - Pointer-event drag editing with 2.2x auto-dodging loupe crosshair
   - Split / Curtain comparison views + overlay toggle
   - Automatic & manual 3D fascia motion recommendation (all 30 motions)
   - Brand-synced 1080x1620 PNG comparison report export (LINE share ready)
   - Karte visit persistence bridge (window.RootonKarte.savePostureVisit)
   ============================================================================ */
(function (global) {
  'use strict';

  const STYLE_TAG_ID = 'rooton-posture-studio-styles';
  const DRAFT_STORAGE_KEY = 'rooton_pro_posture_drafts_v1';
  const STAGE_W = 720;
  const STAGE_H = 960;
  const ASPECT = STAGE_W / STAGE_H; // 0.75 (3:4)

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

  const DEFAULT_SIDE_POINTS = {
    before: {
      ear: { x: 0.602, y: 0.148 },
      shoulder: { x: 0.545, y: 0.278 },
      pelvis: { x: 0.556, y: 0.486 },
      knee: { x: 0.508, y: 0.678 },
      ankle: { x: 0.490, y: 0.876 },
    },
    after: {
      ear: { x: 0.517, y: 0.138 },
      shoulder: { x: 0.506, y: 0.272 },
      pelvis: { x: 0.508, y: 0.486 },
      knee: { x: 0.502, y: 0.678 },
      ankle: { x: 0.495, y: 0.876 },
    },
  };

  const DEFAULT_FRONT_POINTS = {
    before: {
      earL: { x: 0.432, y: 0.168 },
      earR: { x: 0.564, y: 0.155 },
      shoulderL: { x: 0.342, y: 0.292 },
      shoulderR: { x: 0.648, y: 0.268 },
      pelvisL: { x: 0.388, y: 0.492 },
      pelvisR: { x: 0.618, y: 0.478 },
    },
    after: {
      earL: { x: 0.435, y: 0.158 },
      earR: { x: 0.565, y: 0.156 },
      shoulderL: { x: 0.346, y: 0.276 },
      shoulderR: { x: 0.654, y: 0.273 },
      pelvisL: { x: 0.385, y: 0.484 },
      pelvisR: { x: 0.615, y: 0.482 },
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

  /* --------------------------------------------------------------------------
     Module Runtime State
     -------------------------------------------------------------------------- */
  let rootContainer = null;
  let bridgeRef = {};
  let unsubBrand = null;
  let unsubTier = null;
  let toastTimer = null;
  let latestReportDataUrl = '';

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
      isSample: false,
      points: clonePoints(base),
    };
  }

  const state = {
    viewType: 'side', // 'side' | 'front'
    compareMode: 'edit', // 'edit' | 'compare' | 'motion'
    compareSubMode: 'split', // 'split' | 'curtain'
    activeSlot: 'before', // 'before' | 'after'
    showOverlay: true,
    curtainRatio: 0.5,
    clientId: '',
    clientName: '',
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
      red: '#D6454D',
      redSoft: '#F39AA0',
      blue: '#6487A8',
      blueSoft: '#A8CCE9',
      positive: '#56C898',
      mutedLine: 'rgba(244,239,230,0.14)',
      goldSoft: 'rgba(229,200,130,0.16)',
      badgeInk: '#0B0F0D',
    };
  }

  function isProTier() {
    if (bridgeRef && typeof bridgeRef.getTier === 'function') {
      return bridgeRef.getTier() === 'pro';
    }
    return true;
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

  function getPosterUrl(key, scenario) {
    if (scenario && scenario.posterUrl) return scenario.posterUrl;
    if (scenario && scenario.poster) return scenario.poster;
    const ver = bridgeRef && typeof bridgeRef.getAssetVersion === 'function'
      ? bridgeRef.getAssetVersion()
      : '';
    return `./videos/${key}_poster.webp${ver ? `?v=${encodeURIComponent(ver)}` : ''}`;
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
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('image load failed'));
      img.src = src;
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
    const hasBefore = Boolean(pair.before.img);
    const hasAfter = Boolean(pair.after.img);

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
            label: '肩の前ズレ目安',
            unit: '%',
            before: b.shoulderShiftPct,
            after: a.shoulderShiftPct,
            delta: round1(a.shoulderShiftPct - b.shoulderShiftPct),
          },
          {
            id: 'pelvis',
            label: '骨盤の傾き目安',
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
    const refMetrics = pair.before.img ? summary.before : (pair.after.img ? summary.after : summary.before);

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
        reason = `骨盤の傾き目安（${pelvis.toFixed(1)}°）が目立つため、骨盤〜体幹の連動3D動作を優先表示しています。`;
      } else if (shoulder >= 5.2 && neck < 13) {
        candidates = pickValid(['rounded_shoulder', 'desk', 'overhead_arch', 'swayback']);
        reason = `肩の前ズレ目安（${shoulder.toFixed(1)}%）が目立つため、胸〜背中の巻き肩連動3D動作を優先表示しています。`;
      } else if (neck >= 10) {
        candidates = pickValid(['desk', 'rounded_shoulder', 'neck_crick', 'swayback']);
        reason = `首の前傾角（${neck.toFixed(1)}°）が目立つため、頭の前方引き込み3D動作を優先表示しています。`;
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
        reason = `肩の左右差（${shoulder.toFixed(1)}°）が目立つため、左右の引き合い連動3D動作を優先表示しています。`;
      } else if (pelvis >= 3.0) {
        candidates = pickValid(['side_carry', 'o_x_leg', 'knee_in', 'swayback']);
        reason = `骨盤の左右差（${pelvis.toFixed(1)}°）が目立つため、骨盤〜下肢の左右連動3D動作を優先表示しています。`;
      } else if (head >= 3.2) {
        candidates = pickValid(['neck_crick', 'desk', 'side_carry', 'jaw_breath']);
        reason = `頭の傾き（${head.toFixed(1)}°）が目立つため、首すじの左右連動3D動作を優先表示しています。`;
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
     Museum-Grade Studio Silhouette Generator (Zero Stock Photos / Zero Text Overlap)
     -------------------------------------------------------------------------- */
  function drawStudioBackground(ctx, w, h) {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.34, w * 0.08, w * 0.5, h * 0.5, h * 0.78);
    grad.addColorStop(0, '#22312B');
    grad.addColorStop(0.55, '#131D19');
    grad.addColorStop(1, '#0B110F');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle architectural measurement grid
    ctx.save();
    ctx.strokeStyle = 'rgba(229, 200, 130, 0.065)';
    ctx.lineWidth = 1;
    const step = 48;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 24);
      ctx.lineTo(x, h - 42);
      ctx.stroke();
    }
    for (let y = step; y < h - 36; y += step) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(w - 24, y);
      ctx.stroke();
    }

    // Studio floor plane & soft contact shadow
    const floorY = h * 0.918;
    ctx.strokeStyle = 'rgba(229, 200, 130, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(40, floorY);
    ctx.lineTo(w - 40, floorY);
    ctx.stroke();

    const floorShadow = ctx.createRadialGradient(w * 0.52, floorY + 2, 12, w * 0.52, floorY + 2, w * 0.28);
    floorShadow.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
    floorShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorShadow;
    ctx.beginPath();
    ctx.ellipse(w * 0.52, floorY + 2, w * 0.27, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function paintSilhouetteFill(ctx, w, h, buildPathFn) {
    // Soft ambient studio aura behind silhouette
    ctx.save();
    ctx.shadowColor = 'rgba(229, 200, 130, 0.14)';
    ctx.shadowBlur = 24;
    buildPathFn();
    const bodyGrad = ctx.createLinearGradient(w * 0.34, h * 0.1, w * 0.68, h * 0.9);
    bodyGrad.addColorStop(0, '#D9D2C4');
    bodyGrad.addColorStop(0.32, '#B6AFA2');
    bodyGrad.addColorStop(0.72, '#8F897E');
    bodyGrad.addColorStop(1, '#6C685F');
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.restore();

    // Sculpted rim lighting highlight
    ctx.save();
    buildPathFn();
    ctx.clip();
    const rimGrad = ctx.createLinearGradient(w * 0.36, 0, w * 0.66, 0);
    rimGrad.addColorStop(0, 'rgba(255, 250, 240, 0.28)');
    rimGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0)');
    rimGrad.addColorStop(0.76, 'rgba(12, 20, 17, 0.24)');
    rimGrad.addColorStop(1, 'rgba(244, 232, 202, 0.25)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Crisp gallery contour
    ctx.save();
    buildPathFn();
    ctx.strokeStyle = 'rgba(248, 243, 233, 0.42)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function generateSideSilhouetteDataUrl(variant) {
    const canvas = document.createElement('canvas');
    canvas.width = STAGE_W;
    canvas.height = STAGE_H;
    const ctx = canvas.getContext('2d');
    const w = STAGE_W;
    const h = STAGE_H;

    drawStudioBackground(ctx, w, h);

    const pts = DEFAULT_SIDE_POINTS[variant === 'after' ? 'after' : 'before'];
    const isBefore = variant !== 'after';
    const earX = pts.ear.x * w;
    const earY = pts.ear.y * h;
    const shX = pts.shoulder.x * w;
    const shY = pts.shoulder.y * h;
    const pelX = pts.pelvis.x * w;
    const pelY = pts.pelvis.y * h;
    const knX = pts.knee.x * w;
    const knY = pts.knee.y * h;
    const anX = pts.ankle.x * w;
    const anY = pts.ankle.y * h;
    const floorY = h * 0.916;

    const buildBodyPath = () => {
      ctx.beginPath();
      // Crown of head -> face profile (facing right) -> chin -> anterior neck
      const crownX = earX + (isBefore ? 8 : 3);
      const crownY = earY - 56;
      const foreheadX = earX + 46;
      const foreheadY = earY - 34;
      const noseX = earX + 57;
      const noseY = earY - 2;
      const chinX = earX + 42;
      const chinY = earY + 34;

      ctx.moveTo(crownX, crownY);
      ctx.bezierCurveTo(crownX + 34, crownY + 2, foreheadX + 4, foreheadY - 12, foreheadX, foreheadY);
      ctx.bezierCurveTo(foreheadX + 5, foreheadY + 14, noseX + 2, noseY - 10, noseX, noseY);
      ctx.bezierCurveTo(noseX - 4, noseY + 14, chinX + 10, chinY - 12, chinX, chinY);
      // Jaw underside -> front neck -> sternum
      ctx.bezierCurveTo(chinX - 18, chinY + 6, earX + 14, earY + 40, shX + 36, shY - 30);
      // Upper chest & ribcage front
      const chestX = shX + (isBefore ? 66 : 64);
      const chestY = shY + 52;
      ctx.bezierCurveTo(shX + 58, shY - 4, chestX + 8, chestY - 26, chestX, chestY);
      // Ribcage -> abdomen (swayback pushes lower belly slightly forward)
      const bellyX = pelX + (isBefore ? 66 : 46);
      const bellyY = pelY - 24;
      ctx.bezierCurveTo(chestX - (isBefore ? 12 : 6), chestY + 46, bellyX + 4, bellyY - 46, bellyX, bellyY);
      // Lower abdomen -> front hip -> front thigh -> patella
      ctx.bezierCurveTo(bellyX + 2, pelY + 18, pelX + 52, pelY + 68, knX + 40, knY - 24);
      ctx.bezierCurveTo(knX + 44, knY - 4, knX + 38, knY + 16, knX + 32, knY + 34);
      // Shin -> instep -> toes
      ctx.bezierCurveTo(knX + 26, knY + 86, anX + 26, anY - 34, anX + 28, anY - 8);
      ctx.bezierCurveTo(anX + 56, anY + 12, anX + 94, floorY - 14, anX + 94, floorY - 2);
      ctx.bezierCurveTo(anX + 94, floorY + 2, anX + 38, floorY + 2, anX - 24, floorY + 1);
      // Heel -> Achilles -> calf curve -> back of knee
      ctx.bezierCurveTo(anX - 38, floorY, anX - 34, anY + 4, anX - 24, anY - 14);
      ctx.bezierCurveTo(anX - 22, anY - 48, knX - 46, knY + 86, knX - 30, knY + 18);
      ctx.bezierCurveTo(knX - 24, knY - 4, knX - 28, knY - 24, knX - 34, knY - 56);
      // Hamstring -> glute curve -> lumbar hollow -> thoracic kyphosis
      const gluteX = pelX - (isBefore ? 64 : 58);
      const gluteY = pelY + 18;
      ctx.bezierCurveTo(pelX - 58, pelY + 88, gluteX - 10, gluteY + 36, gluteX, gluteY);
      const lumbarX = pelX - (isBefore ? 36 : 42);
      const lumbarY = pelY - 76;
      ctx.bezierCurveTo(gluteX + 6, pelY - 34, lumbarX - (isBefore ? 2 : 6), lumbarY + 36, lumbarX, lumbarY);
      const upperBackX = shX - (isBefore ? 72 : 52);
      const upperBackY = shY + 18;
      ctx.bezierCurveTo(lumbarX - (isBefore ? 18 : 8), lumbarY - 44, upperBackX - 10, upperBackY + 48, upperBackX, upperBackY);
      // Upper trapezius / nape -> occiput -> crown
      ctx.bezierCurveTo(upperBackX + 4, shY - 34, earX - 48, earY + 42, earX - 42, earY + 8);
      ctx.bezierCurveTo(earX - 50, earY - 24, crownX - 36, crownY + 2, crownX, crownY);
      ctx.closePath();
    };

    paintSilhouetteFill(ctx, w, h, buildBodyPath);

    // Subtle contoured arm resting along torso for unmistakable natural silhouette
    ctx.save();
    ctx.beginPath();
    const armTopX = shX + (isBefore ? 4 : -2);
    const armTopY = shY + 4;
    const elbowX = shX + (isBefore ? -4 : -8);
    const elbowY = pelY - 42;
    const wristX = pelX + (isBefore ? 16 : 6);
    const wristY = pelY + 48;
    ctx.moveTo(armTopX - 20, armTopY);
    ctx.bezierCurveTo(elbowX - 22, elbowY, wristX - 14, wristY - 24, wristX - 10, wristY + 16);
    ctx.bezierCurveTo(wristX + 2, wristY + 24, wristX + 14, wristY + 14, wristX + 14, wristY - 12);
    ctx.bezierCurveTo(elbowX + 20, elbowY - 6, armTopX + 24, armTopY + 12, armTopX + 18, armTopY - 14);
    ctx.closePath();
    ctx.fillStyle = 'rgba(18, 28, 24, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(244, 239, 230, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    return canvas.toDataURL('image/jpeg', 0.9);
  }

  function generateFrontSilhouetteDataUrl(variant) {
    const canvas = document.createElement('canvas');
    canvas.width = STAGE_W;
    canvas.height = STAGE_H;
    const ctx = canvas.getContext('2d');
    const w = STAGE_W;
    const h = STAGE_H;

    drawStudioBackground(ctx, w, h);

    const pts = DEFAULT_FRONT_POINTS[variant === 'after' ? 'after' : 'before'];
    const eLx = pts.earL.x * w;
    const eLy = pts.earL.y * h;
    const eRx = pts.earR.x * w;
    const eRy = pts.earR.y * h;
    const sLx = pts.shoulderL.x * w;
    const sLy = pts.shoulderL.y * h;
    const sRx = pts.shoulderR.x * w;
    const sRy = pts.shoulderR.y * h;
    const pLx = pts.pelvisL.x * w;
    const pLy = pts.pelvisL.y * h;
    const pRx = pts.pelvisR.x * w;
    const pRy = pts.pelvisR.y * h;

    const headCx = (eLx + eRx) / 2;
    const headCy = (eLy + eRy) / 2 - 4;
    const headTiltRad = Math.atan2(eRy - eLy, eRx - eLx);
    const hipCx = (pLx + pRx) / 2;
    const floorY = h * 0.916;

    const buildBodyPath = () => {
      ctx.beginPath();
      // Left side of neck down to left shoulder -> outer left arm -> hand -> inner arm -> torso -> hip -> leg
      const neckLx = headCx - 26;
      const neckRx = headCx + 26;
      const neckY = headCy + 56;
      const waistLx = pLx + 16;
      const waistRx = pRx - 16;
      const waistY = (sLy + pLy) * 0.5 + 32;

      ctx.moveTo(neckLx, neckY);
      // Left trapezius to shoulder tip
      ctx.bezierCurveTo(neckLx - 18, neckY + 26, sLx + 22, sLy - 16, sLx - 16, sLy + 12);
      // Left outer arm -> forearm -> hand
      ctx.bezierCurveTo(sLx - 34, sLy + 68, sLx - 42, pLy - 28, sLx - 44, pLy + 42);
      ctx.bezierCurveTo(sLx - 48, pLy + 76, sLx - 36, pLy + 94, sLx - 22, pLy + 92);
      ctx.bezierCurveTo(sLx - 12, pLy + 88, sLx - 14, pLy + 56, sLx - 10, pLy + 24);
      // Inner left arm up to armpit
      ctx.bezierCurveTo(sLx - 2, pLy - 34, sLx + 16, sLy + 94, sLx + 32, sLy + 72);
      // Left ribcage -> waist -> left hip -> left thigh -> knee -> ankle -> foot
      ctx.bezierCurveTo(sLx + 34, waistY - 20, waistLx - 10, waistY, waistLx, waistY + 12);
      ctx.bezierCurveTo(pLx - 18, pLy - 18, pLx - 20, pLy + 34, pLx - 12, pLy + 96);
      ctx.bezierCurveTo(pLx - 4, h * 0.66, pLx + 4, h * 0.72, pLx + 8, h * 0.86);
      ctx.bezierCurveTo(pLx + 2, floorY - 12, pLx - 18, floorY - 2, pLx - 14, floorY + 2);
      ctx.bezierCurveTo(pLx + 12, floorY + 4, pLx + 44, floorY + 4, pLx + 50, floorY - 2);
      ctx.bezierCurveTo(pLx + 52, floorY - 18, pLx + 48, h * 0.78, pLx + 52, h * 0.69);
      ctx.bezierCurveTo(pLx + 58, h * 0.60, hipCx - 16, pLy + 62, hipCx, pLy + 56);
      // Right inner leg down to foot
      ctx.bezierCurveTo(hipCx + 16, pLy + 62, pRx - 58, h * 0.60, pRx - 52, h * 0.69);
      ctx.bezierCurveTo(pRx - 48, h * 0.78, pRx - 52, floorY - 18, pRx - 50, floorY - 2);
      ctx.bezierCurveTo(pRx - 44, floorY + 4, pRx - 12, floorY + 4, pRx + 14, floorY + 2);
      ctx.bezierCurveTo(pRx + 18, floorY - 2, pRx - 2, floorY - 12, pRx - 8, h * 0.86);
      ctx.bezierCurveTo(pRx - 4, h * 0.72, pRx + 4, h * 0.66, pRx + 12, pLy + 96);
      ctx.bezierCurveTo(pRx + 20, pLy + 34, pRx + 18, pLy - 18, waistRx, waistY + 12);
      ctx.bezierCurveTo(waistRx + 10, waistY, sRx - 34, waistY - 20, sRx - 32, sRy + 72);
      // Right armpit -> inner arm -> hand -> outer right arm -> shoulder
      ctx.bezierCurveTo(sRx - 16, sRy + 94, sRx + 2, pRy - 34, sRx + 10, pRy + 24);
      ctx.bezierCurveTo(sRx + 14, pRy + 56, sRx + 12, pRy + 88, sRx + 22, pRy + 92);
      ctx.bezierCurveTo(sRx + 36, pRy + 94, sRx + 48, pRy + 76, sRx + 44, pRy + 42);
      ctx.bezierCurveTo(sRx + 42, pRy - 28, sRx + 34, sRy + 68, sRx + 16, sRy + 12);
      ctx.bezierCurveTo(sRx - 22, sRy - 16, neckRx + 18, neckY + 26, neckRx, neckY);
      ctx.closePath();
    };

    paintSilhouetteFill(ctx, w, h, buildBodyPath);

    // Sculpted head with matching natural tilt & ears
    const buildHeadPath = () => {
      ctx.save();
      ctx.translate(headCx, headCy);
      ctx.rotate(headTiltRad);
      ctx.beginPath();
      ctx.ellipse(0, -4, 46, 56, 0, 0, Math.PI * 2);
      // Subtle ears aligned with earL/earR
      ctx.moveTo(-44, 0);
      ctx.ellipse(-46, 4, 7, 13, -0.1, 0, Math.PI * 2);
      ctx.moveTo(44, 0);
      ctx.ellipse(46, 4, 7, 13, 0.1, 0, Math.PI * 2);
      ctx.restore();
    };
    paintSilhouetteFill(ctx, w, h, buildHeadPath);

    return canvas.toDataURL('image/jpeg', 0.9);
  }

  /* --------------------------------------------------------------------------
     Photo Compression (Long Side <= 1080px JPEG + 360px Thumb)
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
     Canvas Rendering: Photo Fit + Posture Lines + Loupe
     -------------------------------------------------------------------------- */
  function drawContainedPhoto(ctx, img, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#0C1411';
    ctx.fillRect(x, y, w, h);
    if (!img) {
      // Elegant empty stage grid
      ctx.strokeStyle = 'rgba(229, 200, 130, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = x + 36; gx < x + w; gx += 36) {
        ctx.beginPath();
        ctx.moveTo(gx, y);
        ctx.lineTo(gx, y + h);
        ctx.stroke();
      }
      for (let gy = y + 36; gy < y + h; gy += 36) {
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x + w, gy);
        ctx.stroke();
      }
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

  function drawPostureOverlay(ctx, slotData, viewType, slotKey, rect, options) {
    const opts = options || {};
    const pts = slotData.points;
    if (!pts) return;

    const ox = rect.x;
    const oy = rect.y;
    const rw = rect.w;
    const rh = rect.h;
    const px = (p) => ox + p.x * rw;
    const py = (p) => oy + p.y * rh;
    const scaleFactor = rw / STAGE_W;
    const isBefore = slotKey === 'before';
    const lineColor = isBefore ? '#E85A61' : '#53CE9E';
    const goldColor = '#E5C882';
    const activeDragKey = opts.activeDragKey || null;
    const showHandles = opts.showHandles !== false;

    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, rw, rh);
    ctx.clip();

    if (viewType === 'side') {
      const ankleX = px(pts.ankle);

      // Vertical gold plumb reference line from ankle upward
      ctx.save();
      ctx.strokeStyle = 'rgba(229, 200, 130, 0.85)';
      ctx.lineWidth = Math.max(1.5, 2.2 * scaleFactor);
      ctx.setLineDash([8 * scaleFactor, 6 * scaleFactor]);
      ctx.beginPath();
      ctx.moveTo(ankleX, oy + rh * 0.05);
      ctx.lineTo(ankleX, oy + rh * 0.94);
      ctx.stroke();
      ctx.setLineDash([]);

      // Small subtle anchor triangle at top of plumb line (outside silhouette)
      ctx.fillStyle = goldColor;
      const tri = 6 * scaleFactor;
      ctx.beginPath();
      ctx.moveTo(ankleX, oy + rh * 0.05 + tri);
      ctx.lineTo(ankleX - tri, oy + rh * 0.05 - tri * 0.4);
      ctx.lineTo(ankleX + tri, oy + rh * 0.05 - tri * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Horizontal deviation ticks from gold plumb line to ear / shoulder / pelvis
      ['ear', 'shoulder', 'pelvis'].forEach((k) => {
        const pt = pts[k];
        if (!pt) return;
        const x1 = ankleX;
        const x2 = px(pt);
        const y1 = py(pt);
        if (Math.abs(x2 - x1) > 4 * scaleFactor) {
          ctx.save();
          ctx.strokeStyle = isBefore ? 'rgba(232, 90, 97, 0.55)' : 'rgba(83, 206, 158, 0.55)';
          ctx.lineWidth = Math.max(1.2, 1.8 * scaleFactor);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y1);
          ctx.stroke();
          ctx.restore();
        }
      });

      // Connected landmark polyline (ear -> shoulder -> pelvis -> knee -> ankle)
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.lineWidth = Math.max(3, 5.2 * scaleFactor);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      SIDE_KEYS.forEach((k, idx) => {
        const x = px(pts[k]);
        const y = py(pts[k]);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      ctx.strokeStyle = lineColor;
      ctx.lineWidth = Math.max(2, 3.2 * scaleFactor);
      ctx.stroke();
      ctx.restore();
    } else {
      // Front mode: center vertical gold reference line through pelvis midpoint
      const midX = (px(pts.pelvisL) + px(pts.pelvisR)) / 2;

      ctx.save();
      ctx.strokeStyle = 'rgba(229, 200, 130, 0.85)';
      ctx.lineWidth = Math.max(1.5, 2.2 * scaleFactor);
      ctx.setLineDash([8 * scaleFactor, 6 * scaleFactor]);
      ctx.beginPath();
      ctx.moveTo(midX, oy + rh * 0.05);
      ctx.lineTo(midX, oy + rh * 0.94);
      ctx.stroke();
      ctx.setLineDash([]);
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

        // Subtle true horizontal reference line
        ctx.save();
        ctx.strokeStyle = 'rgba(229, 200, 130, 0.42)';
        ctx.lineWidth = Math.max(1, 1.5 * scaleFactor);
        ctx.setLineDash([4 * scaleFactor, 4 * scaleFactor]);
        ctx.beginPath();
        ctx.moveTo(Math.min(x1, x2) - 24 * scaleFactor, midY);
        ctx.lineTo(Math.max(x1, x2) + 24 * scaleFactor, midY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Actual left-right connecting line
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.lineWidth = Math.max(3, 5 * scaleFactor);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.strokeStyle = lineColor;
        ctx.lineWidth = Math.max(2, 3 * scaleFactor);
        ctx.stroke();
        ctx.restore();
      });
    }

    // Landmark pins (precision crosshair rings without obscuring the figure)
    const keys = viewType === 'side' ? SIDE_KEYS : FRONT_KEYS;
    keys.forEach((k) => {
      const pt = pts[k];
      if (!pt) return;
      const cx = px(pt);
      const cy = py(pt);
      const isActive = activeDragKey === k;
      const outerR = (showHandles ? (isActive ? 16 : 12.5) : 7.5) * scaleFactor;
      const innerR = (showHandles ? 3.5 : 2.8) * scaleFactor;

      ctx.save();
      if (isActive) {
        ctx.beginPath();
        ctx.arc(cx, cy, outerR + 7 * scaleFactor, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(229, 200, 130, 0.24)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(12, 20, 17, 0.56)';
      ctx.fill();
      ctx.lineWidth = Math.max(1.8, (isActive ? 3.2 : 2.4) * scaleFactor);
      ctx.strokeStyle = isActive ? goldColor : '#FFFFFF';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fillStyle = isActive ? goldColor : lineColor;
      ctx.fill();

      // Place compact tag outside the body margin on edit view so zero text overlaps the figure
      if (showHandles && opts.showSideMarginTags) {
        const tagText = POINT_LABELS[k] || k;
        const fontSize = Math.max(11, Math.round(18 * scaleFactor));
        ctx.font = `700 ${fontSize}px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif`;
        const tw = ctx.measureText(tagText).width;
        const padX = 8 * scaleFactor;
        const pillW = tw + padX * 2;
        const pillH = fontSize + 10 * scaleFactor;
        let tx;
        if (viewType === 'side') {
          tx = ox + 14 * scaleFactor;
        } else {
          tx = k.endsWith('L')
            ? ox + 12 * scaleFactor
            : ox + rw - pillW - 12 * scaleFactor;
        }
        const ty = clamp(cy - pillH / 2, oy + 12 * scaleFactor, oy + rh - pillH - 12 * scaleFactor);

        // Delicate leader line to margin tag
        ctx.strokeStyle = isActive ? 'rgba(229,200,130,0.85)' : 'rgba(244,239,230,0.28)';
        ctx.lineWidth = Math.max(1, 1.3 * scaleFactor);
        ctx.beginPath();
        const edgeX = tx < cx ? tx + pillW : tx;
        ctx.moveTo(edgeX, ty + pillH / 2);
        ctx.lineTo(cx + (tx < cx ? -outerR : outerR), cy);
        ctx.stroke();

        ctx.fillStyle = isActive ? 'rgba(229, 200, 130, 0.94)' : 'rgba(12, 20, 17, 0.82)';
        roundRectPath(ctx, tx, ty, pillW, pillH, pillH / 2);
        ctx.fill();
        ctx.strokeStyle = isActive ? goldColor : 'rgba(244,239,230,0.28)';
        ctx.lineWidth = 1;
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

  function drawLoupeWindow(ctx, slotData, pointKey, canvasW, canvasH) {
    if (!pointKey || !slotData || !slotData.points[pointKey]) return;
    const pt = slotData.points[pointKey];
    const targetX = pt.x * canvasW;
    const targetY = pt.y * canvasH;

    // Auto-dodge finger: show loupe in opposite top corner
    const radius = Math.round(canvasW * 0.145);
    const margin = Math.round(canvasW * 0.04);
    const centerX = pt.x < 0.5 ? (canvasW - margin - radius) : (margin + radius);
    const centerY = margin + radius + 12;
    const zoom = 2.2;

    // Render clean offscreen snapshot of photo + lines without margin tags for sharp magnification
    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = canvasW;
    srcCanvas.height = canvasH;
    const sctx = srcCanvas.getContext('2d');
    drawContainedPhoto(sctx, slotData.img, 0, 0, canvasW, canvasH);
    drawPostureOverlay(sctx, slotData, state.viewType, state.activeSlot, { x: 0, y: 0, w: canvasW, h: canvasH }, {
      showHandles: false,
      showSideMarginTags: false,
    });

    ctx.save();
    // Drop shadow behind loupe
    ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
    ctx.shadowBlur = 22;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#0C1411';
    ctx.fill();
    ctx.restore();

    // Magnified photo slice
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

    // Precision gold crosshair
    ctx.strokeStyle = 'rgba(229, 200, 130, 0.92)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(centerX - radius * 0.65, centerY);
    ctx.lineTo(centerX - 10, centerY);
    ctx.moveTo(centerX + 10, centerY);
    ctx.lineTo(centerX + radius * 0.65, centerY);
    ctx.moveTo(centerX, centerY - radius * 0.65);
    ctx.lineTo(centerX, centerY - 10);
    ctx.moveTo(centerX, centerY + 10);
    ctx.lineTo(centerX, centerY + radius * 0.65);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#E5C882';
    ctx.fill();
    ctx.restore();

    // Outer brass ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#E5C882';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Small point label cap above rim
    const label = `${POINT_LABELS[pointKey] || pointKey} ×2.2`;
    ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const tw = ctx.measureText(label).width + 22;
    const th = 32;
    const lx = centerX - tw / 2;
    const ly = centerY + radius - th * 0.45;
    ctx.fillStyle = '#E5C882';
    roundRectPath(ctx, lx, ly, tw, th, 16);
    ctx.fill();
    ctx.fillStyle = '#0C1411';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, centerX, ly + th / 2 + 0.5);
    ctx.restore();
  }

  function renderSlotSnapshotDataUrl(slotKey, outW, outH, withOverlay) {
    const pair = getCurrentSlots();
    const slotData = pair[slotKey];
    if (!slotData || !slotData.img) return '';
    const c = document.createElement('canvas');
    c.width = outW;
    c.height = outH;
    const ctx = c.getContext('2d');
    drawContainedPhoto(ctx, slotData.img, 0, 0, outW, outH);
    if (withOverlay) {
      drawPostureOverlay(ctx, slotData, state.viewType, slotKey, { x: 0, y: 0, w: outW, h: outH }, {
        showHandles: false,
        showSideMarginTags: false,
      });
    }
    return c.toDataURL('image/jpeg', 0.78);
  }

  /* --------------------------------------------------------------------------
     Offline QR Drawing Fallback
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

    // Minimal clean fallback card when QR engine is not attached
    ctx.strokeStyle = '#0C1411';
    ctx.lineWidth = 3;
    roundRectPath(ctx, x + 16, y + 16, boxSize - 32, boxSize - 32, 10);
    ctx.stroke();
    ctx.fillStyle = '#0C1411';
    ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('WEB / LINE', x + boxSize / 2, y + boxSize / 2 - 12);
    ctx.font = '500 15px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.fillText('URLからアクセス', x + boxSize / 2, y + boxSize / 2 + 16);
    ctx.restore();
  }

  /* --------------------------------------------------------------------------
     1080 x 1620 PNG Report Generator (LINE Share Ready, Zero Text Overlap)
     -------------------------------------------------------------------------- */
  async function exportReportPng(triggerDownload) {
    if (!requireProForPosture()) return '';

    const pair = getCurrentSlots();
    if (!pair.before.img && !pair.after.img) {
      showToast('先に写真を選ぶか「サンプル姿勢で今すぐ体験」を押してください。');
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

    // Preload optional images (logo & 3D motion poster) safely with canvas exportability check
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

    // 1. Background gradient + museum border frame
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, pal.canvasBgTop);
    bgGrad.addColorStop(0.5, pal.canvasBgMid);
    bgGrad.addColorStop(1, pal.canvasBgBot);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = pal.isLight ? 'rgba(158, 118, 40, 0.35)' : 'rgba(229, 200, 130, 0.28)';
    ctx.lineWidth = 2;
    roundRectPath(ctx, 26, 26, W - 52, H - 52, 26);
    ctx.stroke();

    // 2. Top Header (y: 52..182)
    let headerTextX = 62;
    if (logoImg) {
      const box = 60;
      const lw = logoImg.naturalWidth || logoImg.width || 1;
      const lh = logoImg.naturalHeight || logoImg.height || 1;
      const scRatio = Math.min(box / lw, box / lh);
      const dw = lw * scRatio;
      const dh = lh * scRatio;
      ctx.save();
      ctx.fillStyle = pal.isLight ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.06)';
      roundRectPath(ctx, 62, 54, box, box, 12);
      ctx.fill();
      ctx.drawImage(logoImg, 62 + (box - dw) / 2, 54 + (box - dh) / 2, dw, dh);
      ctx.restore();
      headerTextX = 138;
    }

    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.gold;
    ctx.font = '700 22px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const clinicLine = wrapJapaneseLines(ctx, brand.clinicName, 560, 1)[0] || brand.clinicName;
    ctx.fillText(clinicLine, headerTextX, 82);

    ctx.fillStyle = pal.inkDim;
    ctx.font = '500 20px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const viewLabel = state.viewType === 'side' ? '横向きチェック（5点）' : '正面チェック（6点）';
    ctx.fillText(`${formatDateYmd(new Date())}  ｜  ${viewLabel}`, headerTextX, 110);

    // Top-right refined tag
    ctx.save();
    ctx.fillStyle = pal.goldSoft;
    roundRectPath(ctx, W - 294, 56, 232, 40, 20);
    ctx.fill();
    ctx.fillStyle = pal.gold;
    ctx.font = '700 17px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POSTURE REPORT', W - 178, 76);
    ctx.restore();

    // Main title
    const cleanClient = state.clientName.trim();
    const sheetTitle = cleanClient ? `${cleanClient}様 姿勢チェック比較シート` : '姿勢チェック比較シート';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = pal.ink;
    ctx.font = '700 38px "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif';
    const titleFit = wrapJapaneseLines(ctx, sheetTitle, W - 124, 1)[0] || sheetTitle;
    ctx.fillText(titleFit, 62, 166);

    // Thin divider
    ctx.strokeStyle = pal.mutedLine;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(62, 184);
    ctx.lineTo(W - 62, 184);
    ctx.stroke();

    // 3. Before & After Parallel Cards (y: 200..788, zero text on photos!)
    const photoY = 200;
    const cardW = 458;
    const headerH = 44;
    const frameH = 544;
    const cardTotalH = headerH + frameH;
    const leftX = 62;
    const rightX = W - 62 - cardW;

    const drawPhotoCard = (x, labelText, accentColor, slotKey, slotData) => {
      ctx.save();
      ctx.fillStyle = pal.canvasCard;
      roundRectPath(ctx, x, photoY, cardW, cardTotalH, 20);
      ctx.fill();
      ctx.strokeStyle = pal.mutedLine;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Dedicated top label strip (keeps photo 100% text-free)
      ctx.fillStyle = pal.isLight ? '#EFE9DE' : 'rgba(255, 255, 255, 0.04)';
      roundRectPath(ctx, x + 1, photoY + 1, cardW - 2, headerH, 19);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x + 24, photoY + headerH / 2, 6, 0, Math.PI * 2);
      ctx.fillStyle = accentColor;
      ctx.fill();

      ctx.fillStyle = pal.ink;
      ctx.font = '700 21px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, x + 40, photoY + headerH / 2 + 1);

      // Photo frame clipped cleanly below header strip
      const fy = photoY + headerH;
      ctx.save();
      roundRectPath(ctx, x + 10, fy + 8, cardW - 20, frameH - 18, 14);
      ctx.clip();
      if (slotData && slotData.img) {
        drawContainedPhoto(ctx, slotData.img, x + 10, fy + 8, cardW - 20, frameH - 18);
        drawPostureOverlay(
          ctx,
          slotData,
          state.viewType,
          slotKey,
          { x: x + 10, y: fy + 8, w: cardW - 20, h: frameH - 18 },
          { showHandles: false, showSideMarginTags: false }
        );
      } else {
        ctx.fillStyle = pal.isLight ? '#E6DFD1' : '#101916';
        ctx.fillRect(x + 10, fy + 8, cardW - 20, frameH - 18);
        ctx.fillStyle = pal.inkDim;
        ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('写真未登録', x + cardW / 2, fy + frameH / 2);
      }
      ctx.restore();
      ctx.restore();
    };

    drawPhotoCard(leftX, '施術前 ｜ BEFORE', '#E85A61', 'before', pair.before);
    drawPhotoCard(rightX, '施術後 ｜ AFTER', '#53CE9E', 'after', pair.after);

    // Center gold chevron badge between cards
    ctx.save();
    ctx.fillStyle = pal.gold;
    ctx.beginPath();
    ctx.arc(W / 2, photoY + headerH + frameH / 2, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.badgeInk;
    ctx.font = '800 22px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('→', W / 2, photoY + headerH + frameH / 2 + 1);
    ctx.restore();

    // 4. Three Metrics Comparison Bar (y: 808..958)
    const metY = 808;
    const metH = 150;
    const metGap = 16;
    const metW = Math.floor((W - 124 - metGap * 2) / 3);

    summary.items.forEach((item, idx) => {
      const mx = 62 + idx * (metW + metGap);
      ctx.save();
      ctx.fillStyle = pal.canvasCard;
      roundRectPath(ctx, mx, metY, metW, metH, 18);
      ctx.fill();
      ctx.strokeStyle = pal.mutedLine;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = pal.inkSoft;
      ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.fillText(item.label, mx + metW / 2, metY + 34);

      const bText = summary.hasBefore ? `${item.before.toFixed(1)}${item.unit}` : '--';
      const aText = summary.hasAfter ? `${item.after.toFixed(1)}${item.unit}` : '--';
      ctx.fillStyle = pal.ink;
      ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.fillText(`${bText} → ${aText}`, mx + metW / 2, metY + 80);

      // Change badge
      const hasBoth = summary.hasBefore && summary.hasAfter;
      const deltaSign = item.delta > 0 ? '+' : '';
      const deltaLabel = hasBoth
        ? `変化の目安 ${deltaSign}${item.delta.toFixed(1)}${item.unit}`
        : '比較待ち';
      const improved = hasBoth && item.delta < -0.3;

      ctx.fillStyle = improved
        ? (pal.isLight ? 'rgba(31, 122, 84, 0.14)' : 'rgba(83, 206, 158, 0.18)')
        : pal.goldSoft;
      roundRectPath(ctx, mx + 20, metY + 98, metW - 40, 34, 17);
      ctx.fill();

      ctx.fillStyle = improved ? pal.positive : pal.gold;
      ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(deltaLabel, mx + metW / 2, metY + 116);
      ctx.restore();
    });

    // 5. Linked 3D Fascia Motion Card (y: 976..1268)
    const moY = 976;
    const moH = 290;
    ctx.save();
    ctx.fillStyle = pal.canvasCard;
    roundRectPath(ctx, 62, moY, W - 124, moH, 22);
    ctx.fill();
    ctx.strokeStyle = pal.mutedLine;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Left 3D Poster Thumbnail (204 x 250)
    const thX = 82;
    const thY = moY + 20;
    const thW = 204;
    const thH = 250;
    ctx.save();
    roundRectPath(ctx, thX, thY, thW, thH, 14);
    ctx.clip();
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
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('3D 筋膜モデル', thX + thW / 2, thY + thH / 2 - 14);
      ctx.font = '600 18px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.fillStyle = '#E5C882';
      ctx.fillText(`#${sc.num || 1}`, thX + thW / 2, thY + thH / 2 + 20);
    }
    ctx.restore();

    // Right explanation column
    const tx = thX + thW + 26;
    const tw = W - 62 - tx - 22;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = pal.gold;
    ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.fillText('連動する3D筋膜の仕組み ＆ 30秒セルフケア', tx, moY + 46);

    ctx.fillStyle = pal.ink;
    ctx.font = '700 28px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const scName = `#${sc.num || 1} ${sc.shortTitle || sc.name || ''}`;
    ctx.fillText(wrapJapaneseLines(ctx, scName, tw, 1)[0] || scName, tx, moY + 84);

    ctx.fillStyle = pal.inkSoft;
    ctx.font = '500 20px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const catchLines = wrapJapaneseLines(ctx, sc.catchText || '', tw, 2);
    catchLines.forEach((ln, i) => {
      ctx.fillText(ln, tx, moY + 120 + i * 28);
    });

    // Self-care box inside motion card
    const careBoxY = moY + 174;
    ctx.fillStyle = pal.isLight ? '#F4EFE5' : 'rgba(255, 255, 255, 0.04)';
    roundRectPath(ctx, tx, careBoxY, tw, 96, 12);
    ctx.fill();

    ctx.fillStyle = pal.gold;
    ctx.font = '700 17px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.fillText(sc.careTitle || '30秒セルフケアの目安', tx + 14, careBoxY + 26);

    const firstStep = Array.isArray(sc.careSteps) && sc.careSteps.length > 0
      ? sc.careSteps[0]
      : '呼吸を止めずにやさしく30秒ほどゆるめてみてください。';
    ctx.fillStyle = pal.ink;
    ctx.font = '500 18px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    const careLines = wrapJapaneseLines(ctx, firstStep, tw - 28, 2);
    careLines.forEach((ln, i) => {
      ctx.fillText(ln, tx + 14, careBoxY + 56 + i * 24);
    });
    ctx.restore();

    // 6. Clinic Memo & Offline QR Footer (y: 1284..1524)
    const footY = 1284;
    const footH = 238;
    ctx.save();
    ctx.fillStyle = pal.canvasCard;
    roundRectPath(ctx, 62, footY, W - 124, footH, 22);
    ctx.fill();
    ctx.strokeStyle = pal.mutedLine;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const qrSize = 186;
    const qrX = W - 62 - 24 - qrSize;
    const qrY = footY + Math.floor((footH - qrSize) / 2);
    drawQrSafe(ctx, brand.bookingUrl || 'https://rootonchiro.com/', qrX, qrY, qrSize);

    const infoX = 88;
    const infoW = qrX - infoX - 24;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';

    const memoText = (state.memo || '').trim() || brand.defaultMemo || '';
    if (memoText) {
      ctx.fillStyle = pal.gold;
      ctx.font = '700 17px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.fillText('担当からのひとこと', infoX, footY + 38);

      ctx.fillStyle = pal.ink;
      ctx.font = '500 20px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      const memoLines = wrapJapaneseLines(ctx, memoText, infoW, 2);
      memoLines.forEach((ln, i) => {
        ctx.fillText(ln, infoX, footY + 68 + i * 28);
      });
    }

    ctx.fillStyle = pal.ink;
    ctx.font = '700 23px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.fillText(wrapJapaneseLines(ctx, brand.clinicName, infoW, 1)[0] || brand.clinicName, infoX, footY + 146);

    if (brand.practitionerName) {
      ctx.fillStyle = pal.inkSoft;
      ctx.font = '500 18px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.fillText(wrapJapaneseLines(ctx, brand.practitionerName, infoW, 1)[0], infoX, footY + 174);
    }

    ctx.fillStyle = pal.gold;
    ctx.font = '700 18px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.fillText(wrapJapaneseLines(ctx, brand.bookingLabel || 'ご予約・LINE相談はQRから', infoW, 1)[0], infoX, footY + 206);
    ctx.restore();

    // 7. Safety Footer Note (y: 1558)
    ctx.save();
    ctx.fillStyle = pal.inkDim;
    ctx.font = '500 17px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '※姿勢のバランス目安を確認する視覚ガイドです（医療行為の代わりではありません）',
      W / 2,
      1560
    );
    ctx.restore();

    const pngDataUrl = canvas.toDataURL('image/png');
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
     Snapshot & Karte Save Integration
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
      showToast('先に写真を選ぶか「サンプル姿勢で今すぐ体験」を押してください。');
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
            showToast(`✓ 「${resolvedName}」様のカルテへ姿勢チェックを保存しました`);
          }).catch(() => {
            showToast('カルテ保存中にエラーが起きました。入力内容をご確認ください。');
          });
        } else {
          showToast(`✓ 「${resolvedName}」様のカルテへ姿勢チェックを保存しました`);
        }
        return true;
      } catch (err) {
        showToast('カルテ保存中にエラーが起きました。入力内容をご確認ください。');
        return false;
      }
    }

    // Safe local fallback if Karte module is not mounted yet
    try {
      const existing = JSON.parse(global.localStorage.getItem(DRAFT_STORAGE_KEY) || '[]');
      const list = Array.isArray(existing) ? existing : [];
      list.unshift({ target: targetRef, ...snapshot });
      global.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
      showToast(`✓ 「${resolvedName}」様の姿勢記録を端末内に保存しました`);
      return true;
    } catch (_) {
      showToast('端末の保存容量を確認してください。');
      return false;
    }
  }

  /* --------------------------------------------------------------------------
     Sample Loader & Client Binding Public Actions
     -------------------------------------------------------------------------- */
  function loadSampleDemo(mode) {
    const targetMode = mode === 'front' ? 'front' : (mode === 'side' ? 'side' : state.viewType);
    state.viewType = targetMode;
    const pair = state.slots[targetMode];
    const defaults = targetMode === 'front' ? DEFAULT_FRONT_POINTS : DEFAULT_SIDE_POINTS;

    const beforeUrl = targetMode === 'front'
      ? generateFrontSilhouetteDataUrl('before')
      : generateSideSilhouetteDataUrl('before');
    const afterUrl = targetMode === 'front'
      ? generateFrontSilhouetteDataUrl('after')
      : generateSideSilhouetteDataUrl('after');

    pair.before.points = clonePoints(defaults.before);
    pair.after.points = clonePoints(defaults.after);
    pair.before.dataUrl = beforeUrl;
    pair.after.dataUrl = afterUrl;
    pair.before.isSample = true;
    pair.after.isSample = true;

    state.manualMotionOverride = false;
    state.selectedMotionKey = '';

    return Promise.all([
      loadImageFromUrl(beforeUrl).then((img) => { pair.before.img = img; }),
      loadImageFromUrl(afterUrl).then((img) => { pair.after.img = img; }),
    ]).then(() => {
      renderAllViews();
      showToast(
        targetMode === 'side'
          ? '✓ 横向きサンプル（施術前・後）を読み込みました。点をドラッグして体験できます。'
          : '✓ 正面サンプル（施術前・後）を読み込みました。点をドラッグして体験できます。'
      );
      return getLatestSnapshot();
    });
  }

  function openForClient(client) {
    if (client && typeof client === 'object') {
      state.clientId = client.id || '';
      state.clientName = client.name || '';
    } else if (typeof client === 'string') {
      state.clientId = '';
      state.clientName = client;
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
     Scoped Studio Styles
     -------------------------------------------------------------------------- */
  function injectStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById(STYLE_TAG_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_TAG_ID;
    style.textContent = `
      .ps-wrap {
        display: flex;
        flex-direction: column;
        gap: 12px;
        width: 100%;
        max-width: 100%;
        color: var(--ink, #F4EFE6);
      }
      .ps-privacy-bar {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 9px 12px;
        border-radius: 12px;
        background: var(--surface, #121D19);
        border: 1px solid var(--border, rgba(244,239,230,0.12));
        font-size: 12px;
        line-height: 1.45;
        color: var(--ink-soft, #B8B2A6);
      }
      .ps-privacy-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #53CE9E;
        flex-shrink: 0;
      }
      .ps-card {
        background: var(--surface, #121D19);
        border: 1px solid var(--border, rgba(244,239,230,0.12));
        border-radius: 18px;
        padding: 13px;
        width: 100%;
        min-width: 0;
      }
      .ps-row-between {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .ps-heading {
        font-family: var(--serif, Georgia, serif);
        font-size: 16px;
        font-weight: 600;
        color: var(--ink, #F4EFE6);
        letter-spacing: 0.02em;
      }
      .ps-sub {
        font-size: 12px;
        color: var(--ink-soft, #B8B2A6);
        line-height: 1.5;
      }

      /* Segmented Pill Controls */
      .ps-seg {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 4px;
        padding: 4px;
        border-radius: 14px;
        background: var(--surface-2, #182621);
        border: 1px solid var(--border, rgba(244,239,230,0.12));
      }
      .ps-seg-3 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
      .ps-seg-btn {
        appearance: none;
        border: 1px solid transparent;
        background: transparent;
        color: var(--ink-soft, #B8B2A6);
        min-height: 44px;
        padding: 6px 8px;
        border-radius: 10px;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
        line-height: 1.25;
        transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;
      }
      .ps-seg-btn.is-active {
        background: var(--forest, #1E4433);
        border-color: var(--gold, #E5C882);
        color: #FFFFFF;
      }

      /* Upload & Sample Action Row */
      .ps-upload-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
        margin-top: 10px;
      }
      .ps-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 44px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--border, rgba(244,239,230,0.16));
        background: var(--surface-2, #182621);
        color: var(--ink, #F4EFE6);
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
        line-height: 1.3;
        transition: opacity 0.15s ease, transform 0.12s ease;
      }
      .ps-btn:active { transform: scale(0.985); }
      .ps-btn-gold {
        background: linear-gradient(180deg, rgba(229,200,130,0.22) 0%, rgba(229,200,130,0.10) 100%);
        border-color: var(--gold, #E5C882);
        color: var(--ink, #F4EFE6);
      }
      .ps-btn-primary {
        background: var(--forest, #1E4433);
        border-color: var(--gold, #E5C882);
        color: #FFFFFF;
      }
      .ps-btn-full {
        width: 100%;
      }
      .ps-dot-before {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #E85A61;
        flex-shrink: 0;
      }
      .ps-dot-after {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #53CE9E;
        flex-shrink: 0;
      }
      .ps-file-hidden {
        position: absolute;
        width: 1px;
        height: 1px;
        opacity: 0;
        pointer-events: none;
      }

      /* Precision Stage Canvas */
      .ps-stage-shell {
        border-radius: 16px;
        overflow: hidden;
        border: 1px solid var(--border, rgba(244,239,230,0.14));
        background: #0C1411;
      }
      .ps-stage-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 12px;
        background: var(--surface-2, #182621);
        border-bottom: 1px solid var(--border, rgba(244,239,230,0.12));
        font-size: 12px;
        font-weight: 700;
        color: var(--ink, #F4EFE6);
      }
      .ps-stage-bar-sub {
        font-size: 11px;
        font-weight: 500;
        color: var(--ink-dim, #8D887E);
      }
      .ps-canvas-wrap {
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
        cursor: crosshair;
      }
      .ps-empty-prompt {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 20px;
        text-align: center;
        background: rgba(12, 20, 17, 0.72);
        color: #F4EFE6;
      }
      .ps-empty-prompt.is-hidden { display: none; }

      /* Split Comparison Grid (Zero text overlap on images) */
      .ps-split-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .ps-split-col {
        border-radius: 14px;
        overflow: hidden;
        border: 1px solid var(--border, rgba(244,239,230,0.14));
        background: #0C1411;
      }
      .ps-split-head {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 7px 10px;
        background: var(--surface-2, #182621);
        border-bottom: 1px solid var(--border, rgba(244,239,230,0.12));
        font-size: 11.5px;
        font-weight: 700;
        color: var(--ink, #F4EFE6);
      }
      .ps-split-canvas {
        display: block;
        width: 100%;
        aspect-ratio: 3 / 4;
        background: #0C1411;
      }

      /* Curtain Slider Bar */
      .ps-curtain-controls {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        background: var(--surface-2, #182621);
        border-top: 1px solid var(--border, rgba(244,239,230,0.12));
      }
      .ps-range {
        flex: 1;
        min-height: 44px;
        accent-color: var(--gold, #E5C882);
        cursor: pointer;
      }

      /* Metrics Score Cards */
      .ps-metrics-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 7px;
      }
      .ps-metric-card {
        border-radius: 14px;
        padding: 10px 8px;
        background: var(--surface-2, #182621);
        border: 1px solid var(--border, rgba(244,239,230,0.12));
        text-align: center;
        min-width: 0;
      }
      .ps-metric-label {
        font-size: 11px;
        font-weight: 700;
        color: var(--ink-soft, #B8B2A6);
        margin-bottom: 4px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .ps-metric-vals {
        font-size: 13px;
        font-weight: 700;
        color: var(--ink, #F4EFE6);
        margin-bottom: 5px;
        white-space: nowrap;
      }
      .ps-metric-delta {
        display: inline-block;
        font-size: 11px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(229, 200, 130, 0.16);
        color: var(--gold, #E5C882);
      }
      .ps-metric-delta.is-improved {
        background: rgba(83, 206, 158, 0.18);
        color: #53CE9E;
      }
      [data-brand-theme="ivory"] .ps-metric-delta.is-improved {
        color: #1F7A54;
      }

      /* 3D Motion Linked Comparison */
      .ps-motion-pair {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      .ps-poster-box {
        width: 100%;
        aspect-ratio: 3 / 4;
        background: #0C1411;
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .ps-poster-box img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }
      .ps-poster-fallback {
        padding: 14px;
        text-align: center;
        color: #F4EFE6;
        font-size: 13px;
        font-weight: 700;
      }
      .ps-motion-info {
        margin-top: 10px;
        padding: 12px;
        border-radius: 14px;
        background: var(--surface-2, #182621);
        border: 1px solid var(--border, rgba(244,239,230,0.12));
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .ps-motion-title {
        font-size: 15px;
        font-weight: 700;
        color: var(--ink, #F4EFE6);
      }
      .ps-motion-line {
        font-size: 11.5px;
        color: var(--gold, #E5C882);
        font-weight: 600;
      }
      .ps-motion-desc {
        font-size: 12.5px;
        line-height: 1.55;
        color: var(--ink-soft, #B8B2A6);
      }
      .ps-select,
      .ps-input {
        width: 100%;
        min-height: 44px;
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--border, rgba(244,239,230,0.16));
        background: var(--surface-2, #182621);
        color: var(--ink, #F4EFE6);
        font-family: inherit;
        font-size: 16px;
        line-height: 1.4;
      }

      /* Export & Karte Form */
      .ps-form-row {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .ps-field-label {
        font-size: 12px;
        font-weight: 700;
        color: var(--ink-soft, #B8B2A6);
        display: block;
        margin-bottom: 4px;
      }
      .ps-action-stack {
        display: grid;
        grid-template-columns: 1fr;
        gap: 8px;
        margin-top: 8px;
      }
      .ps-toast {
        min-height: 20px;
        font-size: 12.5px;
        font-weight: 600;
        color: var(--gold, #E5C882);
        line-height: 1.45;
      }

      /* PNG Report Preview Panel */
      .ps-report-box {
        display: none;
        flex-direction: column;
        gap: 10px;
        margin-top: 10px;
        padding-top: 10px;
        border-top: 1px solid var(--border, rgba(244,239,230,0.12));
      }
      .ps-report-box.is-open {
        display: flex;
      }
      .ps-report-img {
        width: 100%;
        height: auto;
        border-radius: 14px;
        border: 1px solid var(--border, rgba(244,239,230,0.18));
        display: block;
      }
      .ps-disclaimer {
        font-size: 11px;
        line-height: 1.5;
        color: var(--ink-dim, #8D887E);
        text-align: center;
      }
      .ps-view-panel { display: none; }
      .ps-view-panel.is-active { display: flex; flex-direction: column; gap: 10px; }
      .ps-layout {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      @media (min-width: 880px) {
        .ps-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
          grid-template-rows: auto 1fr;
          grid-template-areas:
            "stage setup"
            "stage export";
          gap: 14px;
          align-items: start;
        }
        .ps-card-stage { grid-area: stage; }
        .ps-card-setup { grid-area: setup; }
        .ps-card-export { grid-area: export; }
      }
      [data-brand-theme="ivory"] .ps-card,
      [data-brand-theme="ivory"] .ps-privacy-bar {
        box-shadow: 0 6px 20px rgba(27, 36, 31, 0.06);
      }
      [data-brand-theme="ivory"] .ps-btn-gold {
        background: linear-gradient(180deg, rgba(158, 118, 40, 0.16) 0%, rgba(158, 118, 40, 0.08) 100%);
        color: #1B241F;
      }
      [data-brand-theme="ivory"] .ps-metric-delta {
        background: rgba(158, 118, 40, 0.14);
        color: #7D5B1A;
      }
      [data-brand-theme="ivory"] .ps-metric-delta.is-improved {
        background: rgba(31, 122, 84, 0.14);
        color: #1A6947;
      }
      [data-brand-theme="ivory"] .ps-stage-shell {
        box-shadow: 0 10px 24px rgba(27, 36, 31, 0.12);
      }
      [data-brand-theme="ivory"] .ps-select,
      [data-brand-theme="ivory"] .ps-input {
        background: #FFFFFF;
        border-color: rgba(27, 36, 31, 0.22);
      }
    `;
    document.head.appendChild(style);
  }

  /* --------------------------------------------------------------------------
     UI Rendering & Interactive Handlers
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

  function drawEditCanvas() {
    if (!rootContainer) return;
    const canvas = rootContainer.querySelector('[data-ps-edit-canvas]');
    const emptyEl = rootContainer.querySelector('[data-ps-empty-prompt]');
    const barLabel = rootContainer.querySelector('[data-ps-edit-bar-label]');
    if (!canvas) return;

    const pair = getCurrentSlots();
    const slotData = pair[state.activeSlot];
    const hasImg = Boolean(slotData && slotData.img);

    if (emptyEl) emptyEl.classList.toggle('is-hidden', hasImg);
    if (barLabel) {
      barLabel.textContent = state.activeSlot === 'before'
        ? '施術前（BEFORE）の点位置を調整'
        : '施術後（AFTER）の点位置を調整';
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
          showSideMarginTags: true,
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
    const splitWrap = rootContainer.querySelector('[data-ps-split-wrap]');
    const curtainWrap = rootContainer.querySelector('[data-ps-curtain-wrap]');

    if (splitWrap) splitWrap.style.display = state.compareSubMode === 'split' ? 'block' : 'none';
    if (curtainWrap) curtainWrap.style.display = state.compareSubMode === 'curtain' ? 'block' : 'none';

    if (state.compareSubMode === 'split') {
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
            { showHandles: false, showSideMarginTags: false }
          );
        } else if (!slotData.img) {
          ctx.fillStyle = '#B8B2A6';
          ctx.font = '600 26px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('写真未登録', cv.width / 2, cv.height / 2);
        }
      });
    } else {
      const cv = rootContainer.querySelector('[data-ps-curtain-canvas]');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const w = cv.width;
      const h = cv.height;
      const splitX = Math.round(w * clamp(state.curtainRatio, 0.05, 0.95));

      // Draw AFTER on full canvas (right side visible)
      drawContainedPhoto(ctx, pair.after.img, 0, 0, w, h);
      if (pair.after.img && state.showOverlay) {
        drawPostureOverlay(ctx, pair.after, state.viewType, 'after', { x: 0, y: 0, w, h }, {
          showHandles: false,
          showSideMarginTags: false,
        });
      }

      // Clip left portion and draw BEFORE
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, h);
      ctx.clip();
      drawContainedPhoto(ctx, pair.before.img, 0, 0, w, h);
      if (pair.before.img && state.showOverlay) {
        drawPostureOverlay(ctx, pair.before, state.viewType, 'before', { x: 0, y: 0, w, h }, {
          showHandles: false,
          showSideMarginTags: false,
        });
      }
      ctx.restore();

      // Vertical brass divider & grip knob
      ctx.save();
      ctx.strokeStyle = '#E5C882';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, h);
      ctx.stroke();

      ctx.fillStyle = '#E5C882';
      ctx.beginPath();
      ctx.arc(splitX, h * 0.5, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0C1411';
      ctx.font = '800 22px -apple-system, BlinkMacSystemFont, "Hiragino Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⇄', splitX, h * 0.5 + 1);
      ctx.restore();
    }
  }

  function renderMetricsSection() {
    if (!rootContainer) return;
    const grid = rootContainer.querySelector('[data-ps-metrics]');
    if (!grid) return;

    const summary = computeComparisonSummary();
    grid.innerHTML = summary.items.map((item) => {
      const bStr = summary.hasBefore ? `${item.before.toFixed(1)}${item.unit}` : '--';
      const aStr = summary.hasAfter ? `${item.after.toFixed(1)}${item.unit}` : '--';
      const hasBoth = summary.hasBefore && summary.hasAfter;
      const sign = item.delta > 0 ? '+' : '';
      const deltaStr = hasBoth ? `${sign}${item.delta.toFixed(1)}${item.unit}` : '比較待ち';
      const improved = hasBoth && item.delta < -0.3;

      return `
        <div class="ps-metric-card">
          <div class="ps-metric-label">${escapeHtml(item.label)}</div>
          <div class="ps-metric-vals">${escapeHtml(bStr)} → ${escapeHtml(aStr)}</div>
          <span class="ps-metric-delta${improved ? ' is-improved' : ''}">
            ${hasBoth ? '変化 ' : ''}${escapeHtml(deltaStr)}
          </span>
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

    // Draw client posture snapshot on left canvas (prefer before, fallback to after)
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
          { showHandles: false, showSideMarginTags: false }
        );
      }
    }

    const posterWrap = rootContainer.querySelector('[data-ps-motion-poster]');
    if (posterWrap) {
      const posterUrl = getPosterUrl(rec.activeKey, sc);
      posterWrap.innerHTML = `<img src="${escapeHtml(posterUrl)}" alt="${escapeHtml(sc.name || '')}" />`;
      const imgEl = posterWrap.querySelector('img');
      if (imgEl) {
        imgEl.onerror = () => {
          posterWrap.innerHTML = `<div class="ps-poster-fallback">#${escapeHtml(sc.num || 1)}<br/>${escapeHtml(sc.name || '')}</div>`;
        };
      }
    }

    const reasonEl = rootContainer.querySelector('[data-ps-motion-reason]');
    const titleEl = rootContainer.querySelector('[data-ps-motion-title]');
    const lineEl = rootContainer.querySelector('[data-ps-motion-line]');
    const descEl = rootContainer.querySelector('[data-ps-motion-desc]');
    const selectEl = rootContainer.querySelector('[data-ps-motion-select]');

    if (reasonEl) reasonEl.textContent = rec.reason;
    if (titleEl) titleEl.textContent = `#${sc.num || 1} ${sc.shortTitle || sc.name || ''}`;
    if (lineEl) lineEl.textContent = (sc.pro && sc.pro.fasciaLine) ? `筋膜ライン：${sc.pro.fasciaLine}` : '';
    if (descEl) descEl.textContent = sc.catchText || '';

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

    // Update viewType pills
    rootContainer.querySelectorAll('[data-ps-view-type]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.psViewType === state.viewType);
    });

    // Update compareMode tabs & panels
    rootContainer.querySelectorAll('[data-ps-mode-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.psModeTab === state.compareMode);
    });
    rootContainer.querySelectorAll('[data-ps-panel]').forEach((panel) => {
      panel.classList.toggle('is-active', panel.dataset.psPanel === state.compareMode);
    });

    // Update active slot toggle (before / after)
    rootContainer.querySelectorAll('[data-ps-slot-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.psSlotTab === state.activeSlot);
    });

    // Update compare sub-mode & overlay toggle
    rootContainer.querySelectorAll('[data-ps-compare-sub]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.psCompareSub === state.compareSubMode);
    });
    const ovBtn = rootContainer.querySelector('[data-ps-toggle-overlay]');
    if (ovBtn) {
      ovBtn.textContent = state.showOverlay ? '姿勢線：表示中' : '姿勢線：非表示';
      ovBtn.classList.toggle('ps-btn-gold', state.showOverlay);
    }

    const curtainRange = rootContainer.querySelector('[data-ps-curtain-range]');
    if (curtainRange) {
      curtainRange.value = String(Math.round(state.curtainRatio * 100));
    }

    // Photo registration status indicators on upload buttons
    const pair = getCurrentSlots();
    const bLabel = rootContainer.querySelector('[data-ps-before-status]');
    const aLabel = rootContainer.querySelector('[data-ps-after-status]');
    if (bLabel) bLabel.textContent = pair.before.img ? '施術前（変更）' : '施術前の写真';
    if (aLabel) aLabel.textContent = pair.after.img ? '施術後（変更）' : '施術後の写真';

    renderMetricsSection();
    drawEditCanvas();
    drawCompareCanvases();
    renderMotionView();
  }

  /* --------------------------------------------------------------------------
     Pointer Events for Precision Landmark Dragging (>= 44px Hit Area)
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
    const hitRadiusPx = 28; // 56px diameter (> 44px mobile touch standard)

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
        state.curtainRatio = clamp((ev.clientX - rect.left) / Math.max(1, rect.width), 0.05, 0.95);
        const range = container.querySelector('[data-ps-curtain-range]');
        if (range) range.value = String(Math.round(state.curtainRatio * 100));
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
     Mount Entry Point
     -------------------------------------------------------------------------- */
  function mount(containerEl, bridge) {
    if (!containerEl) return null;
    injectStyles();

    if (typeof unsubBrand === 'function') { unsubBrand(); unsubBrand = null; }
    if (typeof unsubTier === 'function') { unsubTier(); unsubTier = null; }

    rootContainer = containerEl;
    bridgeRef = bridge && typeof bridge === 'object' ? bridge : {};

    // Sync active client if provided by bridge
    if (typeof bridgeRef.getActiveClient === 'function') {
      try {
        const active = bridgeRef.getActiveClient();
        if (active && active.name && !state.clientName) {
          state.clientId = active.id || '';
          state.clientName = active.name;
        }
      } catch (_) {}
    }

    containerEl.innerHTML = `
      <div class="ps-wrap">
        <div class="ps-privacy-bar">
          <span class="ps-privacy-dot" aria-hidden="true"></span>
          <span>お写真はこの端末内だけに保存されます（外部送信ゼロ）</span>
        </div>

        <div class="ps-layout">
        <section class="ps-card ps-card-setup">
          <div class="ps-row-between" style="margin-bottom:10px;">
            <h3 class="ps-heading">実写姿勢チェック ＆ 比較スタジオ</h3>
            <span class="ps-sub">横向き5点・正面6点</span>
          </div>

          <div class="ps-seg" role="tablist" aria-label="姿勢チェックの向き">
            <button type="button" class="ps-seg-btn is-active" data-ps-view-type="side">横向きチェック（5点）</button>
            <button type="button" class="ps-seg-btn" data-ps-view-type="front">正面チェック（6点）</button>
          </div>

          <div class="ps-upload-grid">
            <button type="button" class="ps-btn" data-ps-pick="before">
              <span class="ps-dot-before"></span>
              <span data-ps-before-status>施術前の写真</span>
            </button>
            <button type="button" class="ps-btn" data-ps-pick="after">
              <span class="ps-dot-after"></span>
              <span data-ps-after-status>施術後の写真</span>
            </button>
            <input type="file" accept="image/*" class="ps-file-hidden" data-ps-file="before" />
            <input type="file" accept="image/*" class="ps-file-hidden" data-ps-file="after" />
          </div>

          <button type="button" class="ps-btn ps-btn-gold ps-btn-full" style="margin-top:8px;" data-ps-sample-btn>
            ✨ サンプル姿勢で今すぐ体験（前後セット）
          </button>
        </section>

        <section class="ps-card ps-card-stage">
          <div class="ps-seg ps-seg-3" role="tablist" aria-label="比較ビュー切替" style="margin-bottom:10px;">
            <button type="button" class="ps-seg-btn is-active" data-ps-mode-tab="edit">点の位置調整</button>
            <button type="button" class="ps-seg-btn" data-ps-mode-tab="compare">前後比較</button>
            <button type="button" class="ps-seg-btn" data-ps-mode-tab="motion">3D筋膜連動</button>
          </div>

          <!-- View 1: Single Precision Editor -->
          <div class="ps-view-panel is-active" data-ps-panel="edit">
            <div class="ps-seg">
              <button type="button" class="ps-seg-btn is-active" data-ps-slot-tab="before">施術前を編集</button>
              <button type="button" class="ps-seg-btn" data-ps-slot-tab="after">施術後を編集</button>
            </div>

            <div class="ps-stage-shell">
              <div class="ps-stage-bar">
                <span data-ps-edit-bar-label>施術前（BEFORE）の点位置を調整</span>
                <span class="ps-stage-bar-sub">丸ピンをドラッグで2.2倍拡大</span>
              </div>
              <div class="ps-canvas-wrap">
                <canvas class="ps-canvas" width="${STAGE_W}" height="${STAGE_H}" data-ps-edit-canvas></canvas>
                <div class="ps-empty-prompt" data-ps-empty-prompt>
                  <div style="font-size:14px;font-weight:700;">写真を選ぶか、サンプル姿勢をお試しください</div>
                  <div style="font-size:12px;color:#B8B2A6;line-height:1.5;">
                    カメラ撮影・写真ライブラリ読込に対応。<br/>端末内で1080pxへ安全圧縮します。
                  </div>
                  <button type="button" class="ps-btn ps-btn-gold" data-ps-sample-inline>サンプル姿勢で体験する</button>
                </div>
              </div>
            </div>

            <div class="ps-row-between">
              <span class="ps-sub">各ピンを指で動かすと数値がリアルタイム変化します</span>
              <button type="button" class="ps-btn" data-ps-reset-points>点を初期位置へ</button>
            </div>
          </div>

          <!-- View 2: Before & After Comparison -->
          <div class="ps-view-panel" data-ps-panel="compare">
            <div class="ps-row-between">
              <div class="ps-seg" style="flex:1;min-width:190px;">
                <button type="button" class="ps-seg-btn is-active" data-ps-compare-sub="split">2画面並列</button>
                <button type="button" class="ps-seg-btn" data-ps-compare-sub="curtain">カーテン重ね</button>
              </div>
              <button type="button" class="ps-btn ps-btn-gold" data-ps-toggle-overlay>姿勢線：表示中</button>
            </div>

            <div data-ps-split-wrap>
              <div class="ps-split-grid">
                <div class="ps-split-col">
                  <div class="ps-split-head"><span class="ps-dot-before"></span><span>施術前</span></div>
                  <canvas class="ps-split-canvas" width="540" height="720" data-ps-split-before></canvas>
                </div>
                <div class="ps-split-col">
                  <div class="ps-split-head"><span class="ps-dot-after"></span><span>施術後</span></div>
                  <canvas class="ps-split-canvas" width="540" height="720" data-ps-split-after></canvas>
                </div>
              </div>
            </div>

            <div data-ps-curtain-wrap style="display:none;">
              <div class="ps-stage-shell">
                <div class="ps-stage-bar">
                  <span>◀ 施術前（左）</span>
                  <span>施術後（右） ▶</span>
                </div>
                <div class="ps-canvas-wrap">
                  <canvas class="ps-canvas" width="${STAGE_W}" height="${STAGE_H}" data-ps-curtain-canvas></canvas>
                </div>
                <div class="ps-curtain-controls">
                  <span class="ps-sub" style="white-space:nowrap;">施術前</span>
                  <input type="range" min="5" max="95" value="50" class="ps-range" data-ps-curtain-range aria-label="比較カーテン位置" />
                  <span class="ps-sub" style="white-space:nowrap;">施術後</span>
                </div>
              </div>
            </div>
          </div>

          <!-- View 3: Linked 3D Fascia Motion -->
          <div class="ps-view-panel" data-ps-panel="motion">
            <div class="ps-motion-pair">
              <div class="ps-split-col">
                <div class="ps-split-head"><span class="ps-dot-before"></span><span>お客様の姿勢目安</span></div>
                <canvas class="ps-split-canvas" width="540" height="720" data-ps-motion-canvas></canvas>
              </div>
              <div class="ps-split-col">
                <div class="ps-split-head"><span>連動3D筋膜モデル</span></div>
                <div class="ps-poster-box" data-ps-motion-poster></div>
              </div>
            </div>

            <div class="ps-motion-info">
              <div class="ps-sub" data-ps-motion-reason></div>
              <div class="ps-motion-title" data-ps-motion-title></div>
              <div class="ps-motion-line" data-ps-motion-line></div>
              <div class="ps-motion-desc" data-ps-motion-desc></div>

              <label style="margin-top:4px;">
                <span class="ps-field-label">別の3D動作へ切り替え（全30動作）</span>
                <select class="ps-select" data-ps-motion-select></select>
              </label>

              <div class="ps-upload-grid" style="margin-top:4px;">
                <button type="button" class="ps-btn ps-btn-primary" data-ps-play-motion>▶ この3D動作をフル再生</button>
                <button type="button" class="ps-btn" data-ps-send-qr>QR説明書へ送る</button>
              </div>
            </div>
          </div>

          <!-- Shared 3 Metrics Score Strip -->
          <div style="margin-top:10px;">
            <div class="ps-metrics-grid" data-ps-metrics></div>
          </div>
        </section>

        <!-- Export Sheet & Karte Persistence Card -->
        <section class="ps-card ps-card-export">
          <div class="ps-row-between" style="margin-bottom:8px;">
            <h3 class="ps-heading">LINE送付シート作成 ＆ カルテ保存</h3>
            <span class="ps-sub">自院ロゴ・テーマ自動反映</span>
          </div>

          <div class="ps-form-row">
            <label>
              <span class="ps-field-label">お客様のお名前（任意）</span>
              <input type="text" class="ps-input" data-ps-client-name maxlength="40" placeholder="例：山田 花子" value="${escapeHtml(state.clientName)}" />
            </label>
            <label>
              <span class="ps-field-label">担当からのひとことメモ（シート・カルテ共通）</span>
              <input type="text" class="ps-input" data-ps-memo maxlength="120" placeholder="空欄時は自院設定の定型文が入ります" value="${escapeHtml(state.memo)}" />
            </label>
          </div>

          <div class="ps-action-stack">
            <button type="button" class="ps-btn ps-btn-primary ps-btn-full" data-ps-export-sheet>
              ビフォーアフター＋3D解説シートを作成（LINE送付用PNG）
            </button>
            <button type="button" class="ps-btn ps-btn-gold ps-btn-full" data-ps-save-karte>
              お客様カルテへこの姿勢チェックを保存
            </button>
          </div>

          <div class="ps-toast" data-ps-toast role="status" aria-live="polite" style="margin-top:8px;"></div>

          <div class="ps-report-box" data-ps-report-box>
            <div class="ps-row-between">
              <strong style="font-size:13px;">LINE送付用シート（1080×1620 PNG）</strong>
              <button type="button" class="ps-btn" data-ps-close-report style="min-height:44px;">プレビューを閉じる</button>
            </div>
            <img class="ps-report-img" data-ps-report-img alt="姿勢チェック比較シート" />
            <button type="button" class="ps-btn ps-btn-primary ps-btn-full" data-ps-download-report>
              PNG画像をダウンロード保存
            </button>
          </div>

          <p class="ps-disclaimer" style="margin-top:10px;">
            ※姿勢のバランス目安を確認する視覚ガイドです（医療行為の代わりではありません）。
          </p>
        </section>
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
      });
    });

    containerEl.querySelectorAll('[data-ps-mode-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.compareMode = btn.dataset.psModeTab;
        renderAllViews();
      });
    });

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
        state.curtainRatio = clamp(Number(curtainRange.value) / 100, 0.05, 0.95);
        drawCompareCanvases();
      });
    }

    // Photo pickers (Before / After)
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
                  ? '✓ 施術前の写真を読み込みました。丸ピンをドラッグして合わせてください。'
                  : '✓ 施術後の写真を読み込みました。丸ピンをドラッグして合わせてください。'
              );
            })
            .catch((err) => {
              showToast(err && err.message ? err.message : '写真の読み込みに失敗しました。');
            });
        });
      }
    });

    // 1-tap sample posture buttons
    const handleSample = () => {
      loadSampleDemo(state.viewType);
    };
    const sampleBtn = containerEl.querySelector('[data-ps-sample-btn]');
    const sampleInline = containerEl.querySelector('[data-ps-sample-inline]');
    if (sampleBtn) sampleBtn.addEventListener('click', handleSample);
    if (sampleInline) sampleInline.addEventListener('click', handleSample);

    // Reset current slot points
    const resetPtsBtn = containerEl.querySelector('[data-ps-reset-points]');
    if (resetPtsBtn) {
      resetPtsBtn.addEventListener('click', () => {
        const pair = getCurrentSlots();
        const defaults = state.viewType === 'front' ? DEFAULT_FRONT_POINTS : DEFAULT_SIDE_POINTS;
        pair[state.activeSlot].points = clonePoints(defaults[state.activeSlot]);
        renderAllViews();
        showToast('点の位置を初期配置へ戻しました。');
      });
    }

    // 3D Motion manual switch & actions
    const motionSelect = containerEl.querySelector('[data-ps-motion-select]');
    if (motionSelect) {
      motionSelect.addEventListener('change', () => {
        state.selectedMotionKey = motionSelect.value;
        state.manualMotionOverride = true;
        renderMotionView();
      });
    }

    const playMotionBtn = containerEl.querySelector('[data-ps-play-motion]');
    if (playMotionBtn) {
      playMotionBtn.addEventListener('click', () => {
        const rec = getRecommendedMotions();
        if (typeof bridgeRef.selectScenarioAndShowDemo === 'function') {
          bridgeRef.selectScenarioAndShowDemo(rec.activeKey);
        } else {
          showToast(`3D動作「${rec.scenario.name}」を選択しました。`);
        }
      });
    }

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
      });
    }
    const memoInput = containerEl.querySelector('[data-ps-memo]');
    if (memoInput) {
      memoInput.addEventListener('input', () => {
        state.memo = memoInput.value;
      });
    }

    // Export report PNG & preview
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
          showToast('✓ LINE送付用シートを作成しました。下のボタンから保存できます。');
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
          showToast('✓ PNG画像の保存を開始しました');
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
