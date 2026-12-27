import { HABITS } from './data.js?v=20261228k';
const BLOG_ORDER = [
  'sleep-side-curl',
  'izakaya-end-seat',
  'dining-tv-left',
  'desk-round',
  'arms-fold',
  'phone-neck',
  'leg-cross-r',
  'stand-hip-l',
  'running-strike',
  'golf-swing-rot',
  'bag-shoulder-r',
  'childcare-hip-l',
  'sofa-slouch',
  'drive-long',
];
const BLOG_SET = new Set(BLOG_ORDER);
let muscleNames = new Map();
let currentFilter = 'blog';
let currentQuery = '';
let speakingId = null;
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function sidePrefix(hb, mid) {
  const ms = hb.muscleSides?.[mid];
  if (ms === 'L') return '左：';
  if (ms === 'R') return '右：';
  if (ms === 'both' && hb.muscleSides && Object.values(hb.muscleSides).some((v) => v === 'L' || v === 'R')) {
    return '両側：';
  }
  return '';
}
function muscleLabel(hb, mid) {
  const ja = muscleNames.get(mid) || mid;
  return `${sidePrefix(hb, mid)}${ja}`;
}
function buildNarration(hb) {
  if (hb.narration) return hb.narration;
  return [hb.label, hb.oneLine, hb.whyRebounds, hb.point].filter(Boolean).join('。');
}
function stopSpeak() {
  speakingId = null;
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  } catch (_) {}
  syncSpeakButtons();
}
function syncSpeakButtons() {
  document.querySelectorAll('.rv-btn.is-speak').forEach((btn) => {
    const on = btn.dataset.speakId === speakingId;
    btn.classList.toggle('is-playing', on);
    btn.textContent = on ? '⏹ 音声を止める' : '🔊 ナレーション試聴';
  });
}
function toggleSpeak(hb) {
  if (!('speechSynthesis' in window)) return;
  if (speakingId === hb.id) {
    stopSpeak();
    return;
  }
  stopSpeak();
  const text = buildNarration(hb);
  if (!text) return;
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = 'ja-JP';
  utt.rate = 1.0;
  const voices = window.speechSynthesis.getVoices?.() || [];
  const jp =
    voices.find((v) => /ja/i.test(v.lang) && /Nanami|Google|Kyoko|Haruka/i.test(v.name)) ||
    voices.find((v) => /ja/i.test(v.lang));
  if (jp) utt.voice = jp;
  speakingId = hb.id;
  utt.onend = () => {
    if (speakingId === hb.id) stopSpeak();
  };
  utt.onerror = () => {
    if (speakingId === hb.id) stopSpeak();
  };
  window.speechSynthesis.speak(utt);
  syncSpeakButtons();
}
function getFilteredHabits() {
  let list = [];
  if (currentFilter === 'blog') {
    for (const id of BLOG_ORDER) {
      const found = HABITS.find((h) => h.id === id);
      if (found) list.push(found);
    }
  } else {
    const blogFirst = BLOG_ORDER.map((id) => HABITS.find((h) => h.id === id)).filter(Boolean);
    const rest = HABITS.filter((h) => !BLOG_SET.has(h.id));
    list = [...blogFirst, ...rest];
  }
  const q = currentQuery.trim().toLowerCase();
  if (!q) return list;
  return list.filter((h) => {
    const hay = [
      h.id,
      h.label,
      h.oneLine,
      h.narration,
      h.symptom,
      h.feel,
      ...(h.shortenCore || []),
      ...(h.lengthenAntagonist || []),
      ...(h.shortenCore || []).map((m) => muscleNames.get(m) || ''),
      ...(h.lengthenAntagonist || []).map((m) => muscleNames.get(m) || ''),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}
function renderCard(hb, idx) {
  const redCore = hb.shortenCore || [];
  const redLink = (hb.shortenLinked || []).filter((id) => !redCore.includes(id));
  const blueCore = hb.lengthenAntagonist || [];
  const blueLink = (hb.lengthenLinked || []).filter((id) => !blueCore.includes(id));
  const redPills = [
    ...redCore.map((m) => `<span class="rv-pill is-core">${esc(muscleLabel(hb, m))}</span>`),
    ...redLink.map((m) => `<span class="rv-pill">${esc(muscleLabel(hb, m))}</span>`),
  ].join('');
  const bluePills = [
    ...blueCore.map((m) => `<span class="rv-pill is-core">${esc(muscleLabel(hb, m))}</span>`),
    ...blueLink.map((m) => `<span class="rv-pill">${esc(muscleLabel(hb, m))}</span>`),
  ].join('');
  const mediaHtml = hb.motionId
    ? `<div class="rv-media-box"><img src="/assets/images/v2/motion/${esc(hb.motionId)}_blog.webp?v=3416" alt="${esc(hb.label)}の2D解剖アニメ" width="720" height="540" loading="lazy" decoding="async"></div>`
    : '';
  const tps = hb.selfCare?.triggerPoints || [];
  const stepsHtml = tps.length
    ? `<div><span class="rv-script-label">3Dセルフケア順番（全${tps.length}ステップ）</span><ol class="rv-steps-ol">${tps
        .map((tp) => `<li>${esc(tp.step || tp.label || '')}</li>`)
        .join('')}</ol></div>`
    : '';
  const blogBtn = hb.blogSlug
    ? `<a class="rv-btn is-blog" href="https://rootonchiro.com/column/${esc(hb.blogSlug)}/" target="_blank" rel="noopener noreferrer">📖 対応ブログ記事 ↗</a>`
    : '';
  const narrText = buildNarration(hb);
  const isBlogSynced = BLOG_SET.has(hb.id);
  return `
    <article class="rv-card" data-habit-id="${esc(hb.id)}">
      <div class="rv-card-head">
        <span class="rv-num">#${String(idx + 1).padStart(2, '0')}</span>
        <span class="rv-id-chip">${esc(hb.id)}</span>
        ${isBlogSynced ? '<span class="rv-sync-badge">ブログ完全同期済</span>' : (hb.narration ? '<span class="rv-sync-badge">臨床・音声監査済</span>' : '')}
      </div>
      <h2 class="rv-title">${esc(hb.label)}</h2>
      ${mediaHtml}
      <div class="rv-roles">
        <div class="rv-role-box is-red">
          <div class="rv-role-head">🔴 緊張して固まる側（原因筋）</div>
          <div class="rv-pill-list">${redPills || '<span class="rv-pill">未設定</span>'}</div>
        </div>
        <div class="rv-role-box is-blue">
          <div class="rv-role-head">🔵 引かれて凝る・張る側（症状筋）</div>
          <div class="rv-pill-list">${bluePills || '<span class="rv-pill">未設定</span>'}</div>
        </div>
      </div>
      <details class="rv-script-box" ${idx === 0 ? 'open' : ''}>
        <summary>🗣️ ナレーション台本・解説・セルフケア全文を確認</summary>
        <div class="rv-script-content">
          <div>
            <span class="rv-script-label">音声ナレーション台本</span>
            <p>${esc(narrText)}</p>
          </div>
          ${hb.whyRebounds ? `<div><span class="rv-script-label">なぜ揉むだけでは戻るのか</span><p>${esc(hb.whyRebounds)}</p></div>` : ''}
          ${hb.quickCheck ? `<div><span class="rv-script-label">10秒セルフチェック</span><p>${esc(hb.quickCheck)}</p></div>` : ''}
          ${stepsHtml}
        </div>
      </details>
      <div class="rv-actions-3">
        <div class="rv-actions">
          <a class="rv-btn is-primary" href="./?habit=${encodeURIComponent(hb.id)}" target="_blank" rel="noopener noreferrer">🦴 3Dアニメ実機確認 ↗</a>
          <button type="button" class="rv-btn is-speak" data-speak-id="${esc(hb.id)}">🔊 ナレーション試聴</button>
        </div>
        ${blogBtn}
      </div>
    </article>`;
}
function renderList() {
  const grid = document.getElementById('rv-grid');
  const stats = document.getElementById('rv-stats');
  const items = getFilteredHabits();
  stats.textContent = `表示中：${items.length}件（ブログ完全連動 14動作 ／ 3D全登録 ${HABITS.length}動作・全件臨床＆音声解説対応）`;
  grid.innerHTML = items.map((h, i) => renderCard(h, i)).join('');
  grid.querySelectorAll('.rv-btn.is-speak').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hb = HABITS.find((x) => x.id === btn.dataset.speakId);
      if (hb) toggleSpeak(hb);
    });
  });
  syncSpeakButtons();
}
async function init() {
  try {
    const res = await fetch('./models/atlas_metadata.json?v=20261228k');
    if (res.ok) {
      const meta = await res.json();
      for (const m of meta.muscles || []) {
        if (m.id && m.nameJa) muscleNames.set(m.id, m.nameJa);
      }
    }
  } catch (_) {}
  document.querySelectorAll('.rv-tab[data-filter]').forEach((tab) => {
    tab.addEventListener('click', () => {
      currentFilter = tab.dataset.filter || 'blog';
      document.querySelectorAll('.rv-tab[data-filter]').forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderList();
    });
  });
  const toggleAllBtn = document.getElementById('rv-toggle-all');
  if (toggleAllBtn) {
    let allOpen = false;
    toggleAllBtn.addEventListener('click', () => {
      allOpen = !allOpen;
      document.querySelectorAll('.rv-script-box').forEach((el) => {
        el.open = allOpen;
      });
      toggleAllBtn.textContent = allOpen ? '📕 台本をすべて閉じる' : '📖 台本をすべて開く';
    });
  }
  const search = document.getElementById('rv-search');
  if (search) {
    search.addEventListener('input', (e) => {
      currentQuery = e.target.value || '';
      renderList();
    });
  }
  renderList();
}
init();