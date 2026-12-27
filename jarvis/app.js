/* ============================================================================
   Studio Desk — Unified Window-Switching Master Workspace Controller
   Dark Wood & Wrought Iron OS Shell (PC + Galaxy Mobile)
   ============================================================================ */

(() => {
  "use strict";

  const MASTER_KEY_STORAGE = "jarvis_master_key";
  const TABS_STORAGE = "studio_desk_tabs_v1";
  const IDLE_POLL_MS = 18000;
  const FAST_POLL_MS = 3500;

  const state = {
    apiBase: "",
    masterKey: "",
    isLocalLoopback: false,
    desk: null,
    openTabs: [],          // array of project IDs
    activeTab: "overview", // "overview" or project ID
    activePreviewByProject: {}, // projectId -> previewId
    mobilePreviewByProject: {}, // projectId -> boolean
    updatedTabFlag: {},    // projectId -> boolean (green highlight after edit/AI completion)
    detailsCache: {},      // projectId -> details response
    expandedQueueId: null,
    expandedMediaEditId: null,
    mediaFilter: "pending",
    inspectorTab: "edit",  // edit | instruct | history
    mobilePane: "stage",   // list | stage | inspector
    continueConvId: "",
    draftPromptByProject: {}, // projectId -> unsent AI prompt text
    filterQuery: "",
    knownJobStatuses: {},  // jobId -> status (to detect completion)
    pollTimer: null,
    toastTimer: null,
    verifyResultByProject: {},
  };

  // --------------------------------------------------------------------------
  // 1. Safe Helpers & Escaping
  // --------------------------------------------------------------------------
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    const s = String(url || "").trim();
    if (s.startsWith("https://") || s.startsWith("http://127.0.0.1") || s.startsWith("http://localhost") || s.startsWith("/apps/")) {
      return s;
    }
    return "#";
  }

  function formatShortTime(iso) {
    if (!iso) return "";
    const m = String(iso).match(/(\d{2}-\d{2})[T ](\d{2}:\d{2})/);
    if (m) return `${m[1].replace("-", "/")} ${m[2]}`;
    return String(iso).slice(0, 16);
  }

  function statusLedClass(status) {
    if (status === "running") return "led-pulse";
    if (status === "attention") return "led-danger";
    if (status === "review") return "led-brass";
    if (status === "paused") return "led-idle";
    return "led-ok";
  }

  function showToast(msg, durationMs = 3400) {
    const el = document.getElementById("toast-bar");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      el.hidden = true;
    }, durationMs);
  }

  // --------------------------------------------------------------------------
  // 2. Remote Gateway Auth & Encrypted Beacon Resolution (100% Seamless)
  // --------------------------------------------------------------------------
  function isLocalHost() {
    const h = (window.location.hostname || "").toLowerCase();
    return h === "localhost" || h === "127.0.0.1" || h === "[::1]" || h === "::1";
  }

  function isPublicGatewayHost() {
    const h = (window.location.hostname || "").toLowerCase();
    return h.endsWith("github.io");
  }

  function captureKeyFromHash() {
    const rawHash = window.location.hash || "";
    if (!rawHash) return;
    const params = new URLSearchParams(rawHash.replace(/^#/, ""));
    const hashKey = (params.get("key") || "").trim().toLowerCase();
    if (/^[0-9a-f]{64}$/.test(hashKey)) {
      try {
        window.localStorage.setItem(MASTER_KEY_STORAGE, hashKey);
      } catch (_e) {
        // Ignore storage errors
      }
      state.masterKey = hashKey;
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  function loadStoredKey() {
    if (state.masterKey) return state.masterKey;
    try {
      const stored = (window.localStorage.getItem(MASTER_KEY_STORAGE) || "").trim().toLowerCase();
      if (/^[0-9a-f]{64}$/.test(stored)) {
        state.masterKey = stored;
      }
    } catch (_e) {
      // Ignore
    }
    return state.masterKey;
  }

  function hexToBytes(hex) {
    const clean = (hex || "").trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(clean)) {
      throw new Error("専用アクセスキーは64文字の英数字（0〜9, a〜f）です。");
    }
    const bytes = new Uint8Array(32);
    for (let i = 0; i < 32; i += 1) {
      bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
  }

  function base64ToBytes(b64) {
    const bin = window.atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  async function decryptBeacon(beaconObj, keyHex) {
    if (!beaconObj || beaconObj.v !== 1 || !beaconObj.iv || !beaconObj.ct) {
      throw new Error("接続案内データの形式が正しくありません。");
    }
    const cryptoKey = await window.crypto.subtle.importKey(
      "raw",
      hexToBytes(keyHex),
      { name: "AES-GCM" },
      false,
      ["decrypt"]
    );
    const plain = await window.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: base64ToBytes(beaconObj.iv), tagLength: 128 },
      cryptoKey,
      base64ToBytes(beaconObj.ct)
    );
    return JSON.parse(new TextDecoder("utf-8").decode(plain));
  }

  async function resolveRemoteApiBase() {
    const res = await window.fetch(`./beacon.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) {
      throw new Error("自宅PCの接続案内ファイルを取得できませんでした。");
    }
    const obj = await res.json();
    const payload = await decryptBeacon(obj, state.masterKey);
    const base = String(payload.jarvis_url || "").replace(/\/+$/, "");
    if (!base.startsWith("https://")) {
      throw new Error("自宅PCの外出先トンネルが停止中です。");
    }
    return base;
  }

  async function apiFetch(path, options = {}) {
    if (!state.isLocalLoopback && isPublicGatewayHost() && !state.apiBase) {
      state.apiBase = await resolveRemoteApiBase();
    }

    const headers = Object.assign({ Accept: "application/json" }, options.headers || {});
    if (options.body && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    if (state.masterKey) {
      headers["X-Jarvis-Key"] = state.masterKey;
    }

    let resp;
    try {
      resp = await window.fetch(`${state.apiBase}${path}`, Object.assign({}, options, { headers }));
    } catch (netErr) {
      if (!state.isLocalLoopback && isPublicGatewayHost()) {
        state.apiBase = await resolveRemoteApiBase();
        resp = await window.fetch(`${state.apiBase}${path}`, Object.assign({}, options, { headers }));
      } else {
        throw netErr;
      }
    }

    if (resp.status === 401) {
      const err = new Error("アクセスキーの確認が必要です。");
      err.code = 401;
      throw err;
    }

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(data.detail || data.message || `通信エラー (${resp.status})`);
    }
    return data;
  }

  // --------------------------------------------------------------------------
  // 3. Tab & Layout Persistence
  // --------------------------------------------------------------------------
  function loadSavedTabs() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(TABS_STORAGE) || "{}");
      if (Array.isArray(raw.openTabs)) {
        state.openTabs = raw.openTabs.filter((x) => typeof x === "string");
      }
      if (typeof raw.activeTab === "string" && (raw.activeTab === "overview" || state.openTabs.includes(raw.activeTab))) {
        state.activeTab = raw.activeTab;
      }
    } catch (_e) {
      // Ignore
    }
  }

  function saveTabs() {
    try {
      window.localStorage.setItem(
        TABS_STORAGE,
        JSON.stringify({ openTabs: state.openTabs, activeTab: state.activeTab })
      );
    } catch (_e) {
      // Ignore
    }
  }

  function getProject(projectId) {
    const list = (state.desk && state.desk.projects) || [];
    return list.find((p) => p.id === projectId) || null;
  }

  function setMobilePane(pane) {
    state.mobilePane = pane;
    const shell = document.getElementById("desk-shell");
    if (shell) shell.dataset.mobPane = pane;
    document.querySelectorAll(".mob-nav-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mobPane === pane);
    });
  }

  // --------------------------------------------------------------------------
  // 4. Window-Tab Switching & Persistent Multi-Iframe Stage
  // --------------------------------------------------------------------------
  function openProjectTab(projectId, opts = {}) {
    const proj = getProject(projectId);
    if (!proj) return;
    if (!state.openTabs.includes(projectId)) {
      state.openTabs.push(projectId);
    }
    state.activeTab = projectId;
    state.updatedTabFlag[projectId] = false;
    state.expandedQueueId = null;
    state.expandedMediaEditId = null;
    state.continueConvId = "";
    saveTabs();

    if (opts.inspectorTab) {
      switchInspectorTab(opts.inspectorTab);
    }
    if (window.innerWidth < 1024) {
      setMobilePane(opts.mobilePane || "stage");
    }

    renderWindowTabs();
    renderLeftRail();
    renderCenterStage();
    renderInspector();
    loadProjectDetails(projectId);
  }

  function switchToOverview() {
    state.activeTab = "overview";
    saveTabs();
    if (window.innerWidth < 1024) {
      setMobilePane("stage");
    }
    renderWindowTabs();
    renderLeftRail();
    renderCenterStage();
    renderInspector();
  }

  function closeProjectTab(projectId) {
    const idx = state.openTabs.indexOf(projectId);
    if (idx === -1) return;
    state.openTabs.splice(idx, 1);

    // Unmount iframe pane cleanly
    const pane = document.querySelector(`.stage-pane[data-project-id="${CSS.escape(projectId)}"]`);
    if (pane) pane.remove();

    if (state.activeTab === projectId) {
      state.activeTab = state.openTabs[idx - 1] || state.openTabs[idx] || "overview";
    }
    saveTabs();
    renderWindowTabs();
    renderLeftRail();
    renderCenterStage();
    renderInspector();
    if (state.activeTab !== "overview") {
      loadProjectDetails(state.activeTab);
    }
  }

  function resolvePreviewUrl(preview, bustCache = false) {
    let url = String(preview.url || "");
    if (preview.kind === "sns_hybrid" && state.isLocalLoopback && preview.local_url) {
      url = String(preview.local_url);
    } else if (preview.relative_to_api) {
      const base = state.apiBase || "";
      url = `${base}${url}`;
      if (state.masterKey && base) {
        const sep = url.includes("?") ? "&" : "?";
        url = `${url}${sep}k=${encodeURIComponent(state.masterKey)}`;
      }
    }
    if (bustCache && url && url !== "#") {
      const sep = url.includes("?") ? "&" : "?";
      url = `${url}${sep}_r=${Date.now()}`;
    }
    return safeUrl(url);
  }

  function getActivePreview(proj) {
    const previews = proj.previews || [];
    if (!previews.length) return null;
    const chosenId = state.activePreviewByProject[proj.id];
    return previews.find((p) => p.id === chosenId) || previews[0];
  }

  function buildStagePaneContent(paneEl, proj, preview, bustCache = false) {
    paneEl.dataset.previewId = preview ? preview.id : "";
    const useIframe = Boolean(
      preview &&
      preview.embeddable &&
      !(preview.kind === "sns_hybrid" && !state.isLocalLoopback)
    );
    const isMob = Boolean(state.mobilePreviewByProject[proj.id]);
    paneEl.classList.toggle("is-mobile-preview", isMob && useIframe);

    if (!preview) {
      paneEl.innerHTML = `
        <div class="external-stage-card">
          <h2 class="external-stage-title">${esc(proj.title)}</h2>
          <p class="external-stage-desc">${esc(proj.summary)}</p>
          <div class="external-stage-summary">次の確認：${esc(proj.next_action)}</div>
        </div>
      `;
      return;
    }

    const fullUrl = resolvePreviewUrl(preview, bustCache);
    if (useIframe) {
      paneEl.innerHTML = `
        <div class="stage-frame-shell">
          <iframe
            class="stage-iframe"
            src="${esc(fullUrl)}"
            title="${esc(proj.title)} — ${esc(preview.label)}"
            loading="eager"
            allow="autoplay; fullscreen; clipboard-read; clipboard-write"
          ></iframe>
        </div>
      `;
      return;
    }

    // Remote SNS hybrid or X-Frame-Options protected site: clean dark-wood command card (zero double login wall!)
    const verifyInfo = state.verifyResultByProject[proj.id];
    const verifyHtml = verifyInfo
      ? `<div class="verify-result-box">${esc(verifyInfo)}</div>`
      : "";
    const hpLocalBtn = proj.id === "hp"
      ? `<button type="button" class="btn btn-iron js-hp-local-check">ローカル公開前チェック実行</button>`
      : "";
    const isRemoteSns = preview.kind === "sns_hybrid" && !state.isLocalLoopback;
    const desc = isRemoteSns
      ? "外出先スマホからは右の「かんたん編集」で予約投稿の文面・日時変更と動画承認がすぐ完結します。全画面SNS管理を使う場合のみ別窓で開いてください。"
      : (preview.note || "別ウィンドウで本番ページを確認できます。");

    paneEl.innerHTML = `
      <div class="external-stage-card">
        <div>
          <span class="project-cat">${esc(proj.category)}</span>
          <h2 class="external-stage-title">${esc(proj.title)} — ${esc(preview.label)}</h2>
        </div>
        <p class="external-stage-desc">${esc(desc)}</p>
        <div class="external-stage-summary">
          <strong>今の進捗：</strong>${esc(proj.summary)}<br />
          <strong>次の確認：</strong>${esc(proj.next_action)}
        </div>
        <div class="external-stage-actions">
          <a class="btn btn-brass" href="${esc(fullUrl)}" target="_blank" rel="noopener noreferrer">${isRemoteSns ? "SNS管理画面を別窓で開く" : "本番ページを別窓で開く"}</a>
          <button type="button" class="btn btn-iron js-stage-verify-inline">接続・表示を実確認</button>
          ${hpLocalBtn}
        </div>
        ${verifyHtml}
      </div>
    `;
  }

  function reloadActivePreview(bustCache = true) {
    if (state.activeTab === "overview") return;
    const proj = getProject(state.activeTab);
    if (!proj) return;
    const preview = getActivePreview(proj);
    const pane = document.querySelector(`.stage-pane[data-project-id="${CSS.escape(proj.id)}"]`);
    if (pane) {
      buildStagePaneContent(pane, proj, preview, bustCache);
      const reloadBtn = document.getElementById("stage-reload-btn");
      if (reloadBtn) reloadBtn.classList.remove("is-glow");
      showToast(`「${proj.title}」の最新版を読み込みました。`);
    }
  }

  // --------------------------------------------------------------------------
  // 5. Render Functions
  // --------------------------------------------------------------------------
  function renderWindowTabs() {
    const bar = document.getElementById("window-tabs");
    if (!bar) return;

    const overviewActive = state.activeTab === "overview";
    let html = `
      <button type="button" class="win-tab ${overviewActive ? "is-active" : ""}" data-tab-id="overview" role="tab" aria-selected="${overviewActive}">
        <span class="win-tab-label">全体一覧</span>
      </button>
    `;

    for (const pid of state.openTabs) {
      const proj = getProject(pid);
      if (!proj) continue;
      const isAct = state.activeTab === pid;
      const hasUpd = Boolean(state.updatedTabFlag[pid]);
      html += `
        <div class="win-tab ${isAct ? "is-active" : ""} ${hasUpd ? "has-update" : ""}" data-tab-id="${esc(pid)}" role="tab" aria-selected="${isAct}">
          <span class="led ${statusLedClass(proj.status)}"></span>
          <span class="win-tab-label">${esc(proj.title)}</span>
          <button type="button" class="win-tab-close" data-close-tab="${esc(pid)}" title="ウィンドウを閉じる" aria-label="${esc(proj.title)}を閉じる">×</button>
        </div>
      `;
    }
    bar.innerHTML = html;
  }

  function renderLeftRail() {
    const projects = (state.desk && state.desk.projects) || [];
    const q = state.filterQuery.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      if (!q) return true;
      return `${p.title} ${p.subtitle} ${p.category} ${p.summary}`.toLowerCase().includes(q);
    });

    const activeList = filtered.filter((p) => p.group === "active");
    const pausedList = filtered.filter((p) => p.group !== "active");

    const ovBtn = document.getElementById("rail-overview-btn");
    if (ovBtn) ovBtn.classList.toggle("is-active", state.activeTab === "overview");

    document.getElementById("rail-active-count").textContent = String(activeList.length);
    document.getElementById("rail-paused-count").textContent = String(pausedList.length);

    const renderItem = (p) => {
      const isAct = state.activeTab === p.id;
      const isOpen = state.openTabs.includes(p.id);
      let badgeHtml = "";
      if (p.badges.running_jobs > 0) {
        badgeHtml = `<span class="rail-badge is-warn">AI実行中</span>`;
      } else if (p.badges.failed_posts > 0 && p.id === "sns") {
        badgeHtml = `<span class="rail-badge is-danger">要確認 ${p.badges.failed_posts}</span>`;
      } else if (p.badges.updated_media > 0) {
        badgeHtml = `<span class="rail-badge is-brass">再確認 ${p.badges.updated_media}</span>`;
      } else if (p.badges.scheduled_5d > 0) {
        badgeHtml = `<span class="rail-badge">予約 ${p.badges.scheduled_5d}</span>`;
      } else if (p.badges.open_notes > 0) {
        badgeHtml = `<span class="rail-badge">メモ ${p.badges.open_notes}</span>`;
      }

      return `
        <button type="button" class="rail-item ${isAct ? "is-active" : ""} ${isOpen ? "is-open" : ""}" data-open-project="${esc(p.id)}">
          <span class="led ${statusLedClass(p.status)}"></span>
          <span class="rail-item-main">
            <span class="rail-item-title">${esc(p.title)}</span>
            <span class="rail-item-sub">${esc(p.status_label)}</span>
          </span>
          ${badgeHtml}
        </button>
      `;
    };

    document.getElementById("rail-active-list").innerHTML = activeList.map(renderItem).join("") || `<div class="empty-card">該当する案件がありません</div>`;
    document.getElementById("rail-paused-list").innerHTML = pausedList.map(renderItem).join("");

    const svc = state.desk && state.desk.services;
    const svcEl = document.getElementById("rail-service-status");
    if (svcEl && svc) {
      svcEl.textContent = svc.sns_studio_up
        ? `PC連動オンライン・同期 ${state.desk.clock_hm}`
        : `基本モード稼働中・同期 ${state.desk.clock_hm}`;
    }
  }

  function renderTopBarStatus() {
    if (!state.desk) return;
    const counts = state.desk.counts || {};
    document.getElementById("conn-clock").textContent = state.desk.clock_hm || "--:--";
    const led = document.getElementById("conn-led");
    led.className = "led led-ok";

    const pillBtn = document.getElementById("approvals-pill-btn");
    const pillLbl = document.getElementById("approvals-pill-label");
    if (counts.pending_approvals > 0) {
      pillBtn.hidden = false;
      pillLbl.textContent = `承認待ち ${counts.pending_approvals}`;
    } else {
      pillBtn.hidden = true;
    }
  }

  function renderOverview() {
    if (!state.desk) return;
    const counts = state.desk.counts || {};
    document.getElementById("kpi-active").textContent = String(counts.active_projects ?? 0);
    document.getElementById("kpi-approvals").textContent = String(counts.pending_approvals ?? 0);
    document.getElementById("kpi-review").textContent = String(counts.review_needed_media ?? 0);
    document.getElementById("kpi-scheduled").textContent = String(counts.scheduled_5day ?? 0);
    document.getElementById("kpi-approvals-cell").classList.toggle("has-alert", (counts.pending_approvals || 0) > 0);

    const updLbl = document.getElementById("overview-updated-label");
    if (updLbl) {
      updLbl.textContent = `最終同期 ${state.desk.date_jp || ""} ${state.desk.clock_hm || ""}`;
    }

    // Running AI jobs banner
    const runningJobs = (state.desk.recent_jobs || []).filter((j) => j.status === "queued" || j.status === "running");
    const runStrip = document.getElementById("overview-running-strip");
    if (runningJobs.length > 0) {
      const j = runningJobs[0];
      const matchProj = (state.desk.projects || []).find((p) => p.workdir_lane === j.lane_id);
      runStrip.hidden = false;
      runStrip.innerHTML = `
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="led led-pulse"></span>
          <span><strong>AIが作業中（${esc(j.lane_name || j.lane_id)}）：</strong>${esc(String(j.prompt || "").slice(0, 70))}</span>
        </div>
        ${matchProj ? `<button type="button" class="btn btn-sm btn-iron" data-open-project="${esc(matchProj.id)}" data-open-ins="instruct">進捗を開く</button>` : ""}
      `;
    } else {
      runStrip.hidden = true;
    }

    // Pending approvals (strictly hidden when 0)
    const approvals = state.desk.approvals || [];
    const appSec = document.getElementById("overview-approvals-section");
    const appList = document.getElementById("overview-approvals-list");
    if (approvals.length > 0) {
      appSec.hidden = false;
      appList.innerHTML = approvals.map((a) => `
        <article class="approval-card">
          <h3 class="approval-card-title">${esc(a.title || "確認待ち")}</h3>
          <p class="approval-card-summary">${esc(a.summary || a.detail || "")}</p>
          <div class="approval-actions">
            <button type="button" class="btn btn-sm btn-ok js-decide-approval" data-approval-id="${esc(a.id)}" data-decision="approve">承認して進める</button>
            <button type="button" class="btn btn-sm btn-ghost js-decide-approval" data-approval-id="${esc(a.id)}" data-decision="skip">見送る</button>
          </div>
        </article>
      `).join("");
    } else {
      appSec.hidden = true;
      appList.innerHTML = "";
    }

    // Active project cards grid
    const activeProjects = (state.desk.projects || []).filter((p) => p.group === "active");
    const grid = document.getElementById("overview-projects-grid");
    grid.innerHTML = activeProjects.map((p) => {
      const metrics = [];
      if (p.badges.scheduled_5d > 0) metrics.push(`<span class="metric-tag">5日先予約 ${p.badges.scheduled_5d}</span>`);
      if (p.badges.updated_media > 0) metrics.push(`<span class="metric-tag">修正済 ${p.badges.updated_media}</span>`);
      else if (p.badges.review_media > 0) metrics.push(`<span class="metric-tag">確認待ち ${p.badges.review_media}</span>`);
      if (p.badges.failed_posts > 0 && p.id === "sns") metrics.push(`<span class="metric-tag" style="color:#F7B7B2;">要対応 ${p.badges.failed_posts}</span>`);
      if (p.badges.open_notes > 0) metrics.push(`<span class="metric-tag">メモ ${p.badges.open_notes}</span>`);

      return `
        <button type="button" class="project-card" data-open-project="${esc(p.id)}">
          <div class="project-card-top">
            <span class="project-cat">${esc(p.category)}</span>
            <span class="status-badge st-${esc(p.status)}">
              <span class="led ${statusLedClass(p.status)}"></span>
              ${esc(p.status_label)}
            </span>
          </div>
          <h3 class="project-card-title">${esc(p.title)}</h3>
          <p class="project-card-summary">${esc(p.summary)}</p>
          <div class="project-card-next"><span class="clamp-2">${esc(p.next_action)}</span></div>
          <div class="project-card-foot">
            <div class="project-card-metrics">${metrics.join("")}</div>
            <span class="open-cta">ウィンドウを開く</span>
          </div>
        </button>
      `;
    }).join("");

    // Recent activity timeline
    const recent = (state.desk.recent_activity || []).slice(0, 6);
    const recSec = document.getElementById("overview-recent-section");
    const recList = document.getElementById("overview-recent-list");
    if (recent.length > 0) {
      recSec.hidden = false;
      recList.innerHTML = recent.map((a) => {
        const proj = getProject(a.project_id);
        return `
          <div class="recent-row">
            <div class="recent-row-main">
              <div class="recent-row-title">${esc(a.title)}</div>
              <div class="recent-row-meta">${esc(proj ? proj.title : a.project_id)} ・ ${esc(formatShortTime(a.created_at))}${a.detail ? ` ・ ${esc(a.detail)}` : ""}</div>
            </div>
            ${proj ? `<button type="button" class="btn btn-sm btn-ghost" data-open-project="${esc(proj.id)}">再確認</button>` : ""}
          </div>
        `;
      }).join("");
    } else {
      recSec.hidden = true;
    }
  }

  function renderCenterStage() {
    const ovView = document.getElementById("overview-view");
    const winView = document.getElementById("project-window-view");

    if (state.activeTab === "overview") {
      ovView.hidden = false;
      winView.hidden = true;
      renderOverview();
      return;
    }

    const proj = getProject(state.activeTab);
    if (!proj) {
      switchToOverview();
      return;
    }

    ovView.hidden = true;
    winView.hidden = false;

    const previews = proj.previews || [];
    const activePrev = getActivePreview(proj);

    // Preview switcher pills
    const switcher = document.getElementById("preview-switcher");
    switcher.innerHTML = previews.map((pr) => `
      <button type="button" class="preview-pill ${activePrev && pr.id === activePrev.id ? "is-active" : ""}" data-preview-id="${esc(pr.id)}">
        ${esc(pr.label)}
      </button>
    `).join("");

    // External link & viewport button
    const extLink = document.getElementById("stage-open-external");
    if (activePrev) {
      extLink.href = resolvePreviewUrl(activePrev, false);
      extLink.hidden = false;
    } else {
      extLink.hidden = true;
    }

    const isMob = Boolean(state.mobilePreviewByProject[proj.id]);
    const useIframe = Boolean(
      activePrev &&
      activePrev.embeddable &&
      !(activePrev.kind === "sns_hybrid" && !state.isLocalLoopback)
    );
    const vpBtn = document.getElementById("stage-viewport-btn");
    if (vpBtn) vpBtn.hidden = !useIframe;
    const vpLbl = document.getElementById("stage-viewport-label");
    if (vpLbl) vpLbl.textContent = isMob ? "PC幅に戻す" : "スマホ幅";

    // Persistent multi-pane DOM pool (0ms tab switch without resetting iframes!)
    const host = document.getElementById("stage-panes-host");
    host.querySelectorAll(".stage-pane").forEach((el) => {
      el.hidden = el.dataset.projectId !== proj.id;
    });

    let pane = host.querySelector(`.stage-pane[data-project-id="${CSS.escape(proj.id)}"]`);
    if (!pane) {
      pane = document.createElement("div");
      pane.className = "stage-pane";
      pane.dataset.projectId = proj.id;
      host.appendChild(pane);
      buildStagePaneContent(pane, proj, activePrev, false);
    } else {
      pane.hidden = false;
      const wantedId = activePrev ? activePrev.id : "";
      if (pane.dataset.previewId !== wantedId) {
        buildStagePaneContent(pane, proj, activePrev, false);
      } else {
        pane.classList.toggle("is-mobile-preview", isMob && Boolean(activePrev && activePrev.embeddable));
      }
    }
  }

  // --------------------------------------------------------------------------
  // 6. Right Inspector Rendering (Hybrid Quick Edit + AI Instruct + History)
  // --------------------------------------------------------------------------
  function switchInspectorTab(tab) {
    state.inspectorTab = tab;
    document.querySelectorAll(".ins-tab").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.insTab === tab);
    });
    document.getElementById("ins-pane-edit").hidden = tab !== "edit";
    document.getElementById("ins-pane-instruct").hidden = tab !== "instruct";
    document.getElementById("ins-pane-history").hidden = tab !== "history";
  }

  function renderInspector() {
    const proj = state.activeTab === "overview" ? null : getProject(state.activeTab);
    const catEl = document.getElementById("inspector-category");
    const titleEl = document.getElementById("inspector-title");
    const badgeEl = document.getElementById("inspector-status-badge");

    if (!proj) {
      catEl.textContent = "全体ビュー";
      titleEl.textContent = "案件を選んで作業開始";
      badgeEl.textContent = "待機中";
      badgeEl.className = "status-badge";
      document.getElementById("edit-empty-hint").hidden = false;
      document.getElementById("edit-project-content").hidden = true;
      document.getElementById("instruct-empty-hint").hidden = false;
      document.getElementById("instruct-project-content").hidden = true;
      renderHistoryTab(null);
      return;
    }

    catEl.textContent = proj.category;
    titleEl.textContent = proj.title;
    badgeEl.textContent = proj.status_label;
    badgeEl.className = `status-badge st-${proj.status}`;

    document.getElementById("edit-empty-hint").hidden = true;
    document.getElementById("edit-project-content").hidden = false;
    document.getElementById("instruct-empty-hint").hidden = true;
    document.getElementById("instruct-project-content").hidden = false;

    const details = state.detailsCache[proj.id];

    // Summary & Next Action
    document.getElementById("edit-summary-text").textContent = (details && details.handoff && details.handoff.summary_plain) || proj.summary;
    document.getElementById("edit-next-text").textContent = (details && details.handoff && details.handoff.next_plain) || proj.next_action;
    const handoffInput = document.getElementById("handoff-next-input");
    if (handoffInput && document.getElementById("handoff-edit-form").hidden) {
      handoffInput.value = (details && details.handoff && details.handoff.next_action) || proj.raw_next_action || proj.next_action;
    }

    renderMediaReviewList(proj, details);
    renderSnsQueueList(proj, details);
    renderNotesList(proj, details);
    renderInstructTab(proj, details);
    renderHistoryTab(proj, details);
  }

  function renderMediaReviewList(proj, details) {
    const sec = document.getElementById("media-review-section");
    const listEl = document.getElementById("media-review-list");
    if (!proj.media_scope) {
      sec.hidden = true;
      return;
    }
    if (!details) {
      sec.hidden = false;
      listEl.innerHTML = `<div class="sub-item-meta">動画一覧を読み込み中...</div>`;
      return;
    }
    const assets = details.media_assets || [];
    if (!assets.length) {
      sec.hidden = true;
      return;
    }
    sec.hidden = false;

    const filtered = state.mediaFilter === "pending"
      ? assets.filter((a) => a.mediaState !== "approved")
      : assets;

    if (!filtered.length) {
      listEl.innerHTML = `<div class="sub-item-meta">現在、確認待ちの動画はありません。</div>`;
      return;
    }

    const stateLabel = {
      updated: "修正完了・要再確認",
      review_needed: "確認待ち",
      editing: "自動再生成中",
      edit_requested: "修正依頼済",
      approved: "承認済み",
    };

    listEl.innerHTML = filtered.slice(0, 12).map((a) => {
      const isEditOpen = state.expandedMediaEditId === a.assetId;
      return `
        <div class="sub-item ${isEditOpen ? "is-expanded" : ""}">
          <div class="sub-item-head">
            <span class="sub-item-title">${esc(a.title)}</span>
            <span class="rail-badge ${a.mediaState === "updated" ? "is-brass" : a.mediaState === "review_needed" ? "is-warn" : ""}">${esc(stateLabel[a.mediaState] || a.mediaState)}</span>
          </div>
          <div class="sub-item-meta">
            v${esc(a.version)}${a.videoPatternLabel ? ` ・ ${esc(a.videoPatternLabel)}` : ""}${a.earliestScheduledAt ? ` ・ 予定 ${esc(formatShortTime(a.earliestScheduledAt))}` : ""}
          </div>
          ${a.editOrder ? `<div class="sub-item-body">修正メモ：${esc(a.editOrder)}</div>` : ""}
          <div class="sub-item-actions">
            ${a.mediaState !== "approved" ? `<button type="button" class="btn btn-sm btn-ok js-media-approve" data-asset-id="${esc(a.assetId)}">OK（承認）</button>` : ""}
            <button type="button" class="btn btn-sm btn-iron js-media-toggle-edit" data-asset-id="${esc(a.assetId)}">${isEditOpen ? "閉じる" : "修正依頼"}</button>
            ${a.externalPreviewUrl ? `<a class="btn btn-sm btn-ghost" href="${esc(safeUrl(a.externalPreviewUrl))}" target="_blank" rel="noopener noreferrer">試写</a>` : ""}
            <button type="button" class="btn btn-sm btn-danger js-media-discard" data-asset-id="${esc(a.assetId)}">不要・削除</button>
          </div>
          ${isEditOpen ? `
            <form class="inline-form js-media-edit-form" data-asset-id="${esc(a.assetId)}">
              <textarea class="text-area" name="editOrder" rows="3" placeholder="直す箇所を入力（例：2秒目のテロップ被りを上へ移動）" required>${esc(a.editOrder || "")}</textarea>
              <div class="inline-form-actions">
                <button type="submit" class="btn btn-sm btn-brass">修正依頼を送信（自動再生成）</button>
              </div>
            </form>
          ` : ""}
        </div>
      `;
    }).join("");
  }

  function renderSnsQueueList(proj, details) {
    const sec = document.getElementById("sns-queue-section");
    const listEl = document.getElementById("sns-queue-list");
    const toggleBtn = document.getElementById("sns-auto-toggle-btn");
    const items = (details && details.queue_items) || [];

    if (!proj.sns_account) {
      sec.hidden = true;
      return;
    }
    sec.hidden = false;

    const enabled = Boolean(details ? details.queue_enabled : true);
    toggleBtn.textContent = enabled ? "自動投稿 ON" : "自動投稿 停止中";
    toggleBtn.classList.toggle("is-on", enabled);
    toggleBtn.dataset.accountId = proj.sns_account;
    toggleBtn.dataset.enabled = enabled ? "1" : "0";

    if (!details) {
      listEl.innerHTML = `<div class="sub-item-meta">予約投稿を読み込み中...</div>`;
      return;
    }
    if (!items.length) {
      listEl.innerHTML = `<div class="sub-item-meta">現在、該当する予約投稿はありません。</div>`;
      return;
    }

    const stMap = {
      pending: "予約待ち",
      failed: "要確認",
      partial: "一部失敗",
      completed: "公開済",
      running: "投稿中",
    };

    listEl.innerHTML = items.slice(0, 14).map((it) => {
      const isExp = state.expandedQueueId === `${it.accountId}:${it.id}`;
      const badgeCls = it.status === "failed" || it.status === "partial" ? "is-danger" : it.paused ? "is-warn" : "";
      const badgeTxt = it.paused ? "一時停止" : (stMap[it.status] || it.status);

      return `
        <div class="sub-item ${isExp ? "is-expanded" : ""}">
          <div class="sub-item-head">
            <span class="sub-item-title">${esc(it.title || "無題の投稿")}</span>
            <span class="rail-badge ${badgeCls}">${esc(badgeTxt)}</span>
          </div>
          <div class="sub-item-meta">
            ${esc(it.scheduledDate || "日付未定")} ${esc(it.scheduledTime || "")} ・ ${esc((it.platforms || []).join(" / ") || it.accountId)}
          </div>
          ${it.error ? `<div class="sub-item-meta" style="color:#F7B7B2;">${esc(it.error)}</div>` : ""}
          <div class="sub-item-actions">
            <button type="button" class="btn btn-sm btn-iron js-queue-expand" data-queue-key="${esc(it.accountId)}:${esc(it.id)}">
              ${isExp ? "編集を閉じる" : "文面・日時を編集"}
            </button>
            ${it.status !== "completed" && it.status !== "running" ? `<button type="button" class="btn btn-sm btn-danger js-queue-delete" data-account-id="${esc(it.accountId)}" data-item-id="${esc(it.id)}">削除</button>` : ""}
          </div>
          ${isExp ? `
            <form class="inline-form js-queue-save-form" data-account-id="${esc(it.accountId)}" data-item-id="${esc(it.id)}" data-updated-at="${esc(it.updatedAt || "")}">
              <label class="field-label">タイトル</label>
              <input class="text-input" name="title" type="text" value="${esc(it.title)}" />
              <div class="two-col-inputs">
                <div>
                  <label class="field-label">投稿日</label>
                  <input class="text-input" name="scheduledDate" type="date" value="${esc(it.scheduledDate)}" />
                </div>
                <div>
                  <label class="field-label">投稿時刻</label>
                  <input class="text-input" name="scheduledTime" type="time" value="${esc(it.scheduledTime)}" />
                </div>
              </div>
              <label class="field-label">Instagram 本文</label>
              <textarea class="text-area" name="igCaption" rows="4">${esc(it.igCaption)}</textarea>
              <label class="field-label">Threads 本文</label>
              <textarea class="text-area" name="threadsText" rows="3">${esc(it.threadsText)}</textarea>
              <label class="field-label">X 本文</label>
              <textarea class="text-area" name="xText" rows="3">${esc(it.xText)}</textarea>
              <label class="field-label">固定コメント</label>
              <textarea class="text-area" name="pinnedComment" rows="2">${esc(it.pinnedComment)}</textarea>
              <div class="inline-form-actions">
                <button type="submit" class="btn btn-sm btn-brass">保存して即時反映</button>
              </div>
            </form>
          ` : ""}
        </div>
      `;
    }).join("");
  }

  function renderNotesList(proj, details) {
    const listEl = document.getElementById("project-notes-list");
    if (!details) {
      listEl.innerHTML = `<div class="sub-item-meta">メモを読み込み中...</div>`;
      return;
    }
    const notes = details.notes || [];
    if (!notes.length) {
      listEl.innerHTML = `<div class="sub-item-meta">まだ確認メモはありません。</div>`;
      return;
    }
    listEl.innerHTML = notes.map((n) => `
      <div class="note-row ${n.done ? "is-done" : ""}">
        <input type="checkbox" class="js-note-toggle" data-note-id="${esc(n.id)}" ${n.done ? "checked" : ""} aria-label="完了切替" />
        <span class="note-text">${esc(n.text)}</span>
        <button type="button" class="note-del-btn js-note-del" data-note-id="${esc(n.id)}" title="削除">×</button>
      </div>
    `).join("");
  }

  function renderInstructTab(proj, details) {
    document.getElementById("instruct-target-label").textContent = `「${proj.title}」へAI修正指示`;
    const ta = document.getElementById("instruct-prompt");
    if (ta && ta.dataset.boundProject !== proj.id) {
      ta.value = state.draftPromptByProject[proj.id] || "";
      ta.dataset.boundProject = proj.id;
    }

    const chipsEl = document.getElementById("instruct-chips");
    chipsEl.innerHTML = (proj.quick_chips || []).map((c) => `
      <button type="button" class="quick-chip js-quick-chip" data-chip-text="${esc(c)}">${esc(c)}</button>
    `).join("");

    document.getElementById("continue-thread-bar").hidden = !state.continueConvId;

    const jobs = (details && details.jobs) || [];
    const liveSec = document.getElementById("instruct-live-section");
    const listEl = document.getElementById("instruct-jobs-list");
    if (!jobs.length) {
      liveSec.hidden = true;
      return;
    }
    liveSec.hidden = false;
    listEl.innerHTML = jobs.slice(0, 6).map((j) => {
      const running = j.status === "queued" || j.status === "running";
      const done = j.status === "completed";
      const lines = (j.summary_lines || []).slice(0, 3).map((l) => `<div>・${esc(l)}</div>`).join("");
      return `
        <div class="sub-item ${running ? "is-expanded" : ""}">
          <div class="sub-item-head">
            <span class="sub-item-title">${esc(j.headline || j.prompt || "AI作業")}</span>
            <span class="rail-badge ${running ? "is-warn" : done ? "is-brass" : "is-danger"}">${esc(running ? "実行中" : done ? "完了" : j.status)}</span>
          </div>
          <div class="sub-item-meta">${esc(formatShortTime(j.finished_at || j.created_at))} ・ 指示：${esc(String(j.prompt || "").slice(0, 70))}</div>
          ${lines ? `<div class="sub-item-body">${lines}</div>` : ""}
          <div class="sub-item-actions">
            ${running ? `<button type="button" class="btn btn-sm btn-danger js-cancel-job" data-job-id="${esc(j.id)}">実行を停止</button>` : ""}
            ${done ? `<button type="button" class="btn btn-sm btn-brass js-recheck-preview">変更後の画面を再確認</button>` : ""}
            ${j.conversation_id ? `<button type="button" class="btn btn-sm btn-iron js-continue-job" data-conv-id="${esc(j.conversation_id)}">続きから追加修正</button>` : ""}
          </div>
        </div>
      `;
    }).join("");
  }

  function renderHistoryTab(proj, details) {
    // Pending approvals inside drawer
    const approvals = (state.desk && state.desk.approvals) || [];
    const appSec = document.getElementById("drawer-approvals-section");
    const appList = document.getElementById("drawer-approvals-list");
    if (approvals.length > 0) {
      appSec.hidden = false;
      appList.innerHTML = approvals.map((a) => `
        <div class="sub-item is-expanded">
          <div class="sub-item-title">${esc(a.title || "確認待ち")}</div>
          <div class="sub-item-body">${esc(a.summary || "")}</div>
          <div class="sub-item-actions">
            <button type="button" class="btn btn-sm btn-ok js-decide-approval" data-approval-id="${esc(a.id)}" data-decision="approve">承認して進める</button>
            <button type="button" class="btn btn-sm btn-ghost js-decide-approval" data-approval-id="${esc(a.id)}" data-decision="skip">見送る</button>
          </div>
        </div>
      `).join("");
    } else {
      appSec.hidden = true;
      appList.innerHTML = "";
    }

    const histEl = document.getElementById("project-history-list");
    const entries = proj
      ? ((details && details.activity) || [])
      : ((state.desk && state.desk.recent_activity) || []);

    if (!entries.length) {
      histEl.innerHTML = `<div class="sub-item-meta">編集や確認の履歴はまだありません。</div>`;
      return;
    }

    histEl.innerHTML = entries.slice(0, 15).map((e) => `
      <div class="sub-item">
        <div class="sub-item-head">
          <span class="sub-item-title">${esc(e.title)}</span>
          <span class="sub-item-meta">${esc(formatShortTime(e.created_at))}</span>
        </div>
        ${e.detail ? `<div class="sub-item-body">${esc(e.detail)}</div>` : ""}
        ${proj ? `<div class="sub-item-actions"><button type="button" class="btn btn-sm btn-ghost js-recheck-preview">画面を再確認</button></div>` : ""}
      </div>
    `).join("");
  }

  // --------------------------------------------------------------------------
  // 7. Data Loading & Auto-Refresh
  // --------------------------------------------------------------------------
  async function loadProjectDetails(projectId, silent = false) {
    if (!projectId || projectId === "overview") return;
    try {
      const data = await apiFetch(`/api/desk/project/${encodeURIComponent(projectId)}/details`);
      state.detailsCache[projectId] = data;
      if (state.activeTab === projectId) {
        renderInspector();
      }
    } catch (err) {
      if (!silent) showToast(`詳細の取得に失敗：${err.message}`);
    }
  }

  async function refreshDeskState(silent = false) {
    const refreshBtn = document.getElementById("refresh-all-btn");
    if (refreshBtn && !silent) refreshBtn.classList.add("is-spinning");

    try {
      const data = await apiFetch("/api/desk/state");

      // Detect newly completed AI jobs to notify & prompt instant re-check!
      const jobs = data.recent_jobs || [];
      for (const j of jobs) {
        const prev = state.knownJobStatuses[j.id];
        if ((prev === "queued" || prev === "running") && j.status === "completed") {
          const match = (data.projects || []).find((p) => p.workdir_lane === j.lane_id);
          if (match) {
            state.updatedTabFlag[match.id] = true;
            if (state.activeTab === match.id) {
              const reloadBtn = document.getElementById("stage-reload-btn");
              if (reloadBtn) reloadBtn.classList.add("is-glow");
              loadProjectDetails(match.id, true);
            }
          }
          showToast(`AI作業完了：${j.headline || j.lane_name}（「最新版を再確認」で確認できます）`, 6000);
        }
        state.knownJobStatuses[j.id] = j.status;
      }

      state.desk = data;
      // Prune openTabs against valid project IDs
      const validIds = new Set((data.projects || []).map((p) => p.id));
      state.openTabs = state.openTabs.filter((id) => validIds.has(id));
      if (state.activeTab !== "overview" && !validIds.has(state.activeTab)) {
        state.activeTab = "overview";
      }

      renderTopBarStatus();
      renderWindowTabs();
      renderLeftRail();
      renderCenterStage();
      renderInspector();

      if (state.activeTab !== "overview") {
        loadProjectDetails(state.activeTab, true);
      }

      // Adaptive polling: fast 3.5s while any AI job is active, gentle 18s when idle
      const nextMs = (data.counts && data.counts.running_jobs > 0) ? FAST_POLL_MS : IDLE_POLL_MS;
      clearTimeout(state.pollTimer);
      state.pollTimer = setTimeout(() => refreshDeskState(true), nextMs);
    } catch (err) {
      if (err.code === 401) {
        showPairingOverlay("アクセスキーを再確認してください。");
        return;
      }
      const led = document.getElementById("conn-led");
      if (led) led.className = "led led-danger";
      if (!silent) showToast(`接続エラー：${err.message}`);
      clearTimeout(state.pollTimer);
      state.pollTimer = setTimeout(() => refreshDeskState(true), IDLE_POLL_MS);
    } finally {
      if (refreshBtn) refreshBtn.classList.remove("is-spinning");
    }
  }

  function showPairingOverlay(errText = "") {
    document.getElementById("desk-shell").hidden = true;
    document.getElementById("pairing-overlay").hidden = false;
    const errEl = document.getElementById("pairing-error");
    if (errText) {
      errEl.textContent = errText;
      errEl.hidden = false;
    } else {
      errEl.hidden = true;
    }
  }

  function showDeskShell() {
    document.getElementById("pairing-overlay").hidden = true;
    document.getElementById("desk-shell").hidden = false;
    setMobilePane(state.activeTab === "overview" ? "stage" : state.mobilePane);
  }

  // --------------------------------------------------------------------------
  // 8. Event Wiring
  // --------------------------------------------------------------------------
  function bindEvents() {
    // Pairing form
    document.getElementById("pairing-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const input = document.getElementById("pairing-key-input");
      const btn = document.getElementById("pairing-submit-btn");
      const errEl = document.getElementById("pairing-error");
      const key = (input.value || "").trim().toLowerCase();
      errEl.hidden = true;
      btn.disabled = true;
      btn.textContent = "接続確認中...";
      try {
        hexToBytes(key);
        state.masterKey = key;
        state.apiBase = "";
        await apiFetch("/api/desk/state");
        try {
          window.localStorage.setItem(MASTER_KEY_STORAGE, key);
        } catch (_e) {
          // Ignore
        }
        showDeskShell();
        await refreshDeskState(true);
        showToast("自宅PCと接続しました。");
      } catch (err) {
        errEl.textContent = err.message || "接続に失敗しました。";
        errEl.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = "接続して作業台を開く";
      }
    });

    // Top bar buttons
    document.getElementById("toggle-sidebar-btn").addEventListener("click", () => {
      document.getElementById("desk-shell").classList.toggle("rail-collapsed");
    });
    document.getElementById("toggle-inspector-btn").addEventListener("click", () => {
      document.getElementById("desk-shell").classList.toggle("inspector-collapsed");
    });
    document.getElementById("brand-home-btn").addEventListener("click", switchToOverview);
    document.getElementById("rail-overview-btn").addEventListener("click", switchToOverview);
    document.getElementById("refresh-all-btn").addEventListener("click", () => {
      refreshDeskState(false);
      showToast("全案件の最新状態を取得しました。");
    });
    document.getElementById("approvals-pill-btn").addEventListener("click", () => {
      switchToOverview();
      const sec = document.getElementById("overview-approvals-section");
      if (sec) sec.scrollIntoView({ behavior: "smooth" });
    });

    // Window tabs click & close
    document.getElementById("window-tabs").addEventListener("click", (ev) => {
      const closeBtn = ev.target.closest("[data-close-tab]");
      if (closeBtn) {
        ev.stopPropagation();
        closeProjectTab(closeBtn.dataset.closeTab);
        return;
      }
      const tab = ev.target.closest("[data-tab-id]");
      if (!tab) return;
      const tid = tab.dataset.tabId;
      if (tid === "overview") switchToOverview();
      else openProjectTab(tid);
    });

    // Project search filter
    document.getElementById("project-filter-input").addEventListener("input", (ev) => {
      state.filterQuery = ev.target.value || "";
      renderLeftRail();
    });

    // Stage toolbar actions
    document.getElementById("preview-switcher").addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-preview-id]");
      if (!btn || state.activeTab === "overview") return;
      state.activePreviewByProject[state.activeTab] = btn.dataset.previewId;
      renderCenterStage();
    });
    document.getElementById("stage-reload-btn").addEventListener("click", () => reloadActivePreview(true));
    document.getElementById("stage-viewport-btn").addEventListener("click", () => {
      if (state.activeTab === "overview") return;
      state.mobilePreviewByProject[state.activeTab] = !state.mobilePreviewByProject[state.activeTab];
      renderCenterStage();
    });
    document.getElementById("stage-verify-btn").addEventListener("click", async () => {
      if (state.activeTab === "overview") return;
      const pid = state.activeTab;
      showToast("公開ページの動作を確認中...");
      try {
        const res = await apiFetch(`/api/desk/project/${encodeURIComponent(pid)}/verify-previews`, { method: "POST" });
        const summary = (res.checks || []).map((c) => `${c.label}: HTTP ${c.status} (${c.ms}ms)`).join(" ／ ");
        state.verifyResultByProject[pid] = summary || "確認完了";
        showToast(res.all_ok ? `すべて正常稼働中（${summary}）` : `一部エラー：${summary}`, 5000);
        if (state.activeTab === pid) {
          const pane = document.querySelector(`.stage-pane[data-project-id="${CSS.escape(pid)}"]`);
          const proj = getProject(pid);
          if (pane && proj) {
            const prev = getActivePreview(proj);
            if (prev && !prev.embeddable) buildStagePaneContent(pane, proj, prev, false);
          }
          loadProjectDetails(pid, true);
        }
      } catch (err) {
        showToast(`確認エラー：${err.message}`);
      }
    });

    // Delegated clicks inside Stage panes (for external site cards)
    document.getElementById("stage-panes-host").addEventListener("click", async (ev) => {
      if (ev.target.closest(".js-stage-verify-inline")) {
        document.getElementById("stage-verify-btn").click();
        return;
      }
      const hpBtn = ev.target.closest(".js-hp-local-check");
      if (hpBtn) {
        hpBtn.disabled = true;
        hpBtn.textContent = "検証実行中...";
        try {
          const res = await apiFetch("/api/actions/hp/local-check", { method: "POST" });
          showToast(res.message || "HPローカル検証が完了しました。", 5000);
        } catch (err) {
          showToast(`検証エラー：${err.message}`);
        } finally {
          hpBtn.disabled = false;
          hpBtn.textContent = "ローカル公開前チェック実行";
        }
      }
    });

    // Global delegated clicks for opening projects & deciding approvals
    document.getElementById("desk-body").addEventListener("click", async (ev) => {
      const openBtn = ev.target.closest("[data-open-project]");
      if (openBtn) {
        openProjectTab(openBtn.dataset.openProject, {
          inspectorTab: openBtn.dataset.openIns || undefined,
        });
        return;
      }

      const appBtn = ev.target.closest(".js-decide-approval");
      if (appBtn) {
        const aid = appBtn.dataset.approvalId;
        const dec = appBtn.dataset.decision;
        appBtn.disabled = true;
        try {
          const res = await apiFetch(`/api/approvals/${encodeURIComponent(aid)}/decide`, {
            method: "POST",
            body: JSON.stringify({ decision: dec }),
          });
          showToast(res.message || (dec === "approve" ? "承認しました。" : "見送りました。"));
          await refreshDeskState(true);
        } catch (err) {
          showToast(`承認エラー：${err.message}`);
          appBtn.disabled = false;
        }
      }
    });

    // Inspector tabs
    document.querySelectorAll(".ins-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchInspectorTab(btn.dataset.insTab));
    });

    // Mobile bottom nav
    document.getElementById("mobile-bottom-nav").addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-mob-pane]");
      if (!btn) return;
      setMobilePane(btn.dataset.mobPane);
    });

    // Handoff direct edit
    document.getElementById("toggle-handoff-edit-btn").addEventListener("click", () => {
      const form = document.getElementById("handoff-edit-form");
      form.hidden = !form.hidden;
    });
    document.getElementById("cancel-handoff-edit-btn").addEventListener("click", () => {
      document.getElementById("handoff-edit-form").hidden = true;
    });
    document.getElementById("handoff-edit-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (state.activeTab === "overview") return;
      const val = document.getElementById("handoff-next-input").value.trim();
      if (!val) return;
      try {
        await apiFetch(`/api/desk/project/${encodeURIComponent(state.activeTab)}/memo`, {
          method: "POST",
          body: JSON.stringify({ action: "update_handoff", next_action_text: val }),
        });
        document.getElementById("handoff-edit-form").hidden = true;
        showToast("次やることメモを保存しました。");
        await refreshDeskState(true);
      } catch (err) {
        showToast(`保存エラー：${err.message}`);
      }
    });

    // Notes add
    document.getElementById("note-add-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (state.activeTab === "overview") return;
      const input = document.getElementById("note-add-input");
      const txt = input.value.trim();
      if (!txt) return;
      input.value = "";
      try {
        await apiFetch(`/api/desk/project/${encodeURIComponent(state.activeTab)}/memo`, {
          method: "POST",
          body: JSON.stringify({ action: "add_note", note_text: txt }),
        });
        await loadProjectDetails(state.activeTab, true);
        showToast("メモを追加しました。");
      } catch (err) {
        showToast(`追加エラー：${err.message}`);
      }
    });

    // Media filter pills
    document.querySelectorAll("[data-media-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mediaFilter = btn.dataset.mediaFilter;
        document.querySelectorAll("[data-media-filter]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.mediaFilter === state.mediaFilter);
        });
        renderInspector();
      });
    });

    // SNS auto-post ON/OFF toggle
    document.getElementById("sns-auto-toggle-btn").addEventListener("click", async (ev) => {
      const btn = ev.currentTarget;
      const acct = btn.dataset.accountId;
      const nextEnabled = btn.dataset.enabled !== "1";
      btn.disabled = true;
      try {
        const res = await apiFetch(`/api/desk/sns/queue/${encodeURIComponent(acct)}/toggle`, {
          method: "POST",
          body: JSON.stringify({ enabled: nextEnabled }),
        });
        showToast(res.message || "自動投稿を切り替えました。");
        await loadProjectDetails(state.activeTab, true);
      } catch (err) {
        showToast(`切替エラー：${err.message}`);
      } finally {
        btn.disabled = false;
      }
    });

    // Delegated inspector body actions (notes, media review, queue inline save, AI chips/jobs)
    const insBody = document.getElementById("inspector-body");
    insBody.addEventListener("click", async (ev) => {
      const pid = state.activeTab;

      // Recheck preview
      if (ev.target.closest(".js-recheck-preview")) {
        reloadActivePreview(true);
        if (window.innerWidth < 1024) setMobilePane("stage");
        return;
      }

      // Note delete
      const delNote = ev.target.closest(".js-note-del");
      if (delNote && pid !== "overview") {
        delNote.disabled = true;
        try {
          await apiFetch(`/api/desk/project/${encodeURIComponent(pid)}/memo`, {
            method: "POST",
            body: JSON.stringify({ action: "delete_note", note_id: delNote.dataset.noteId }),
          });
          await loadProjectDetails(pid, true);
        } catch (err) {
          showToast(`メモ削除エラー：${err.message}`);
          delNote.disabled = false;
        }
        return;
      }

      // Media approve
      const approveBtn = ev.target.closest(".js-media-approve");
      if (approveBtn) {
        approveBtn.disabled = true;
        try {
          const res = await apiFetch(`/api/desk/sns/media/${encodeURIComponent(approveBtn.dataset.assetId)}/review`, {
            method: "POST",
            body: JSON.stringify({ action: "approve", project_id: pid }),
          });
          showToast(res.message || "OKとして承認しました。");
          await refreshDeskState(true);
        } catch (err) {
          showToast(`承認エラー：${err.message}`);
          approveBtn.disabled = false;
        }
        return;
      }

      // Media toggle edit form
      const mToggle = ev.target.closest(".js-media-toggle-edit");
      if (mToggle) {
        const aid = mToggle.dataset.assetId;
        state.expandedMediaEditId = state.expandedMediaEditId === aid ? null : aid;
        renderInspector();
        return;
      }

      // Media discard (2-tap confirm, 5s arm window)
      const mDiscard = ev.target.closest(".js-media-discard");
      if (mDiscard) {
        const armedUntil = Number(mDiscard.dataset.armedUntil || 0);
        if (armedUntil <= Date.now()) {
          mDiscard.dataset.armedUntil = String(Date.now() + 5000);
          mDiscard.classList.add("is-armed");
          mDiscard.textContent = "本当に削除？もう一度押す";
          window.setTimeout(() => {
            if (mDiscard.isConnected && !mDiscard.disabled && Number(mDiscard.dataset.armedUntil || 0) <= Date.now()) {
              mDiscard.dataset.armedUntil = "";
              mDiscard.classList.remove("is-armed");
              mDiscard.textContent = "不要・削除";
            }
          }, 5100);
          return;
        }
        mDiscard.dataset.armedUntil = "";
        mDiscard.classList.remove("is-armed");
        mDiscard.disabled = true;
        mDiscard.textContent = "削除中…";
        try {
          const res = await apiFetch(`/api/desk/sns/media/${encodeURIComponent(mDiscard.dataset.assetId)}/review`, {
            method: "POST",
            body: JSON.stringify({ action: "discard", project_id: pid }),
          });
          showToast(res.message || "不要な作品を一覧から削除しました。");
          await refreshDeskState(true);
        } catch (err) {
          showToast(`削除エラー：${err.message}`);
          mDiscard.disabled = false;
          mDiscard.textContent = "不要・削除";
        }
        return;
      }

      // Queue delete (2-tap confirm, 5s arm window)
      const qDel = ev.target.closest(".js-queue-delete");
      if (qDel) {
        const armedUntil = Number(qDel.dataset.armedUntil || 0);
        if (armedUntil <= Date.now()) {
          qDel.dataset.armedUntil = String(Date.now() + 5000);
          qDel.classList.add("is-armed");
          qDel.textContent = "本当に削除？もう一度押す";
          window.setTimeout(() => {
            if (qDel.isConnected && !qDel.disabled && Number(qDel.dataset.armedUntil || 0) <= Date.now()) {
              qDel.dataset.armedUntil = "";
              qDel.classList.remove("is-armed");
              qDel.textContent = "削除";
            }
          }, 5100);
          return;
        }
        qDel.dataset.armedUntil = "";
        qDel.classList.remove("is-armed");
        qDel.disabled = true;
        qDel.textContent = "削除中…";
        try {
          const res = await apiFetch(
            `/api/desk/sns/queue/${encodeURIComponent(qDel.dataset.accountId)}/${encodeURIComponent(qDel.dataset.itemId)}`,
            { method: "DELETE" }
          );
          showToast(res.message || "予約を削除しました。");
          await refreshDeskState(true);
        } catch (err) {
          showToast(`削除エラー：${err.message}`);
          qDel.disabled = false;
          qDel.textContent = "削除";
        }
        return;
      }

      // Queue expand
      const qExp = ev.target.closest(".js-queue-expand");
      if (qExp) {
        const qk = qExp.dataset.queueKey;
        state.expandedQueueId = state.expandedQueueId === qk ? null : qk;
        renderInspector();
        return;
      }

      // Quick AI chip
      const chip = ev.target.closest(".js-quick-chip");
      if (chip) {
        const ta = document.getElementById("instruct-prompt");
        ta.value = chip.dataset.chipText || "";
        if (pid !== "overview") state.draftPromptByProject[pid] = ta.value;
        ta.focus();
        return;
      }

      // Cancel running AI job
      const cancelBtn = ev.target.closest(".js-cancel-job");
      if (cancelBtn) {
        cancelBtn.disabled = true;
        try {
          await apiFetch(`/api/desk/jobs/${encodeURIComponent(cancelBtn.dataset.jobId)}/cancel`, { method: "POST" });
          showToast("AI実行を停止しました。");
          await refreshDeskState(true);
        } catch (err) {
          showToast(`停止エラー：${err.message}`);
          cancelBtn.disabled = false;
        }
        return;
      }

      // Continue AI conversation thread
      const contBtn = ev.target.closest(".js-continue-job");
      if (contBtn) {
        state.continueConvId = contBtn.dataset.convId || "";
        document.getElementById("continue-thread-bar").hidden = !state.continueConvId;
        document.getElementById("instruct-prompt").focus();
        showToast("前回の続きから追加修正できます。");
      }
    });

    // Note checkbox toggle
    insBody.addEventListener("change", async (ev) => {
      const cb = ev.target.closest(".js-note-toggle");
      if (!cb || state.activeTab === "overview") return;
      try {
        await apiFetch(`/api/desk/project/${encodeURIComponent(state.activeTab)}/memo`, {
          method: "POST",
          body: JSON.stringify({ action: "toggle_note", note_id: cb.dataset.noteId }),
        });
        await loadProjectDetails(state.activeTab, true);
      } catch (err) {
        cb.checked = !cb.checked;
        showToast(`更新エラー：${err.message}`);
      }
    });

    // Delegated submits (Queue inline save + Media edit request)
    insBody.addEventListener("submit", async (ev) => {
      const qForm = ev.target.closest(".js-queue-save-form");
      if (qForm) {
        ev.preventDefault();
        const acct = qForm.dataset.accountId;
        const itemId = qForm.dataset.itemId;
        const fd = new FormData(qForm);
        const payload = {
          title: fd.get("title"),
          scheduledDate: fd.get("scheduledDate"),
          scheduledTime: fd.get("scheduledTime"),
          igCaption: fd.get("igCaption"),
          threadsText: fd.get("threadsText"),
          xText: fd.get("xText"),
          pinnedComment: fd.get("pinnedComment"),
        };
        if (qForm.dataset.updatedAt) payload.expectedUpdatedAt = qForm.dataset.updatedAt;
        const btn = qForm.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;
        try {
          const res = await apiFetch(`/api/desk/sns/queue/${encodeURIComponent(acct)}/${encodeURIComponent(itemId)}/update`, {
            method: "POST",
            body: JSON.stringify(payload),
          });
          state.expandedQueueId = null;
          showToast(res.message || "保存して即時反映しました。");
          const reloadBtn = document.getElementById("stage-reload-btn");
          if (reloadBtn) reloadBtn.classList.add("is-glow");
          await refreshDeskState(true);
        } catch (err) {
          showToast(`保存エラー：${err.message}`);
        } finally {
          if (btn) btn.disabled = false;
        }
        return;
      }

      const mForm = ev.target.closest(".js-media-edit-form");
      if (mForm) {
        ev.preventDefault();
        const aid = mForm.dataset.assetId;
        const order = (new FormData(mForm).get("editOrder") || "").toString().trim();
        if (!order) return;
        const btn = mForm.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;
        try {
          const res = await apiFetch(`/api/desk/sns/media/${encodeURIComponent(aid)}/review`, {
            method: "POST",
            body: JSON.stringify({ action: "request_edit", editOrder: order, autoRebuild: true, project_id: state.activeTab }),
          });
          state.expandedMediaEditId = null;
          showToast(res.message || "修正依頼を送信しました。");
          await refreshDeskState(true);
        } catch (err) {
          showToast(`送信エラー：${err.message}`);
        } finally {
          if (btn) btn.disabled = false;
        }
      }
    });

    // AI Instruct form submit + Ctrl/Cmd+Enter
    document.getElementById("clear-continue-btn").addEventListener("click", () => {
      state.continueConvId = "";
      document.getElementById("continue-thread-bar").hidden = true;
    });
    document.getElementById("instruct-reload-preview-btn").addEventListener("click", () => reloadActivePreview(true));

    const instructPrompt = document.getElementById("instruct-prompt");
    instructPrompt.addEventListener("input", () => {
      if (state.activeTab !== "overview") {
        state.draftPromptByProject[state.activeTab] = instructPrompt.value;
      }
    });
    instructPrompt.addEventListener("keydown", (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
        ev.preventDefault();
        document.getElementById("instruct-form").requestSubmit();
      }
    });

    document.getElementById("instruct-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (state.activeTab === "overview") return;
      const prompt = instructPrompt.value.trim();
      if (!prompt) return;
      const modeInput = document.querySelector('input[name="instruct-mode"]:checked');
      const mode = modeInput ? modeInput.value : "edit";
      const submitBtn = document.getElementById("instruct-submit-btn");
      submitBtn.disabled = true;
      submitBtn.textContent = "AIへ送信中...";

      try {
        const res = await apiFetch(`/api/desk/project/${encodeURIComponent(state.activeTab)}/instruct`, {
          method: "POST",
          body: JSON.stringify({
            prompt,
            mode,
            continue_conversation_id: state.continueConvId,
          }),
        });
        instructPrompt.value = "";
        state.draftPromptByProject[state.activeTab] = "";
        state.continueConvId = "";
        document.getElementById("continue-thread-bar").hidden = true;
        showToast(res.message || "AIが作業を開始しました。", 5000);
        await refreshDeskState(true);
      } catch (err) {
        showToast(`指示エラー：${err.message}`);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "AIに指示を送る";
      }
    });

    // Keyboard window switcher (Alt+1..9)
    window.addEventListener("keydown", (ev) => {
      if (!ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.key === "1") {
        ev.preventDefault();
        switchToOverview();
      } else if (/^[2-9]$/.test(ev.key)) {
        const idx = parseInt(ev.key, 10) - 2;
        if (state.openTabs[idx]) {
          ev.preventDefault();
          openProjectTab(state.openTabs[idx]);
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // 9. Boot Sequence (Zero Splash Screen, Instant Desk Mount)
  // --------------------------------------------------------------------------
  async function init() {
    state.isLocalLoopback = isLocalHost();
    captureKeyFromHash();
    loadStoredKey();
    loadSavedTabs();
    bindEvents();

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }

    if (!state.isLocalLoopback && isPublicGatewayHost() && !state.masterKey) {
      showPairingOverlay();
      return;
    }

    showDeskShell();
    await refreshDeskState(false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
