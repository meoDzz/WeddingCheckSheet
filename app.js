/* ============================================================
   CHECKLIST ĐÁM CƯỚI — APPLICATION LOGIC
   Pure Vanilla JS (hoạt động cả khi mở trực tiếp & GitHub Pages)
   ============================================================ */

(function () {
  "use strict";

  const CONFIG = window.WEDDING_CONFIG || {
    password: "1234",
    googleSheetUrl: "",
    storageKey: "wedding_checklist_data_v1",
    authStorageKey: "wedding_checklist_auth_v1",
    authSessionKey: "wedding_checklist_auth_session_v1",
    cloudUrlStorageKey: "wedding_checklist_gsheet_url_v1",
    cloudVersionStorageKey: "wedding_checklist_gsheet_ver_v1",
    assignees: ["VỢ", "CHỒNG", "CẢ 2", "BỐ MẸ VỢ", "BỐ MẸ CHỒNG"]
  };

  // ==================== STATE ====================
  let state = loadState();
  let collapsedCategories = new Set();
  let filters = {
    search: "",
    category: "all",
    status: "all",
    assignee: "all",
    payment: "all"
  };
  let undoSnapshot = null;
  let toastTimer = null;

  // Cloud sync (Google Sheet) runtime state
  let cloudVersion = loadCloudVersion();
  let cloudSaveTimer = null;
  let cloudSyncInFlight = false;
  let cloudDirty = false;
  let cloudPollInterval = null;

  // ==================== DOM REFS ====================
  const el = {
    lockScreen: document.getElementById("lock-screen"),
    lockTitle: document.getElementById("lock-title"),
    lockForm: document.getElementById("lock-form"),
    passwordInput: document.getElementById("password-input"),
    togglePasswordBtn: document.getElementById("toggle-password-btn"),
    rememberCheckbox: document.getElementById("remember-checkbox"),
    lockError: document.getElementById("lock-error"),
    appShell: document.getElementById("app-shell"),

    editableTitle: document.getElementById("editable-title"),
    editableSubtitle: document.getElementById("editable-subtitle"),
    weddingDateInput: document.getElementById("wedding-date-input"),
    countdownBadge: document.getElementById("countdown-badge"),
    cloudSyncPill: document.getElementById("cloud-sync-pill"),
    cloudSyncText: document.getElementById("cloud-sync-text"),
    syncNowBtn: document.getElementById("sync-now-btn"),
    openSyncBtn: document.getElementById("open-sync-btn"),
    printBtn: document.getElementById("print-btn"),
    lockBtn: document.getElementById("lock-btn"),

    currentFundsInput: document.getElementById("current-funds-input"),
    expectedGiftsInput: document.getElementById("expected-gifts-input"),
    cashInHandSub: document.getElementById("cash-in-hand-sub"),
    totalResourcesSub: document.getElementById("total-resources-sub"),
    budgetStatusBox: document.getElementById("budget-status-box"),
    budgetAlertBadge: document.getElementById("budget-alert-badge"),
    balanceBeforeGifts: document.getElementById("balance-before-gifts"),
    balanceAfterGifts: document.getElementById("balance-after-gifts"),
    budgetUsageFill: document.getElementById("budget-usage-fill"),
    budgetUsageLabel: document.getElementById("budget-usage-label"),

    kpiPercent: document.getElementById("kpi-percent"),
    kpiProgressBarWrap: document.getElementById("kpi-progress-bar-wrap"),
    kpiProgressFill: document.getElementById("kpi-progress-fill"),
    kpiDoneCount: document.getElementById("kpi-done-count"),
    kpiDoingCount: document.getElementById("kpi-doing-count"),
    kpiTodoCount: document.getElementById("kpi-todo-count"),
    kpiEstimatedTag: document.getElementById("kpi-estimated-tag"),
    kpiEffectiveCost: document.getElementById("kpi-effective-cost"),
    kpiActualSub: document.getElementById("kpi-actual-sub"),
    kpiDepositCountTag: document.getElementById("kpi-deposit-count-tag"),
    kpiTotalOut: document.getElementById("kpi-total-out"),
    kpiDepositSum: document.getElementById("kpi-deposit-sum"),
    kpiPaidSum: document.getElementById("kpi-paid-sum"),
    kpiRemaining: document.getElementById("kpi-remaining"),
    kpiUnpaidCountBadge: document.getElementById("kpi-unpaid-count-badge"),
    kpiPaidFill: document.getElementById("kpi-paid-fill"),
    tabChecklistCount: document.getElementById("tab-checklist-count"),

    tabButtons: document.querySelectorAll(".tab-btn"),
    tabPanels: document.querySelectorAll(".tab-panel"),

    searchInput: document.getElementById("search-input"),
    filterCategory: document.getElementById("filter-category"),
    filterStatus: document.getElementById("filter-status"),
    filterAssignee: document.getElementById("filter-assignee"),
    filterPayment: document.getElementById("filter-payment"),
    toggleCollapseAllBtn: document.getElementById("toggle-collapse-all-btn"),
    addCategoryBtn: document.getElementById("add-category-btn"),
    filterStatusBar: document.getElementById("filter-status-bar"),
    filterStatusText: document.getElementById("filter-status-text"),
    clearFiltersBtn: document.getElementById("clear-filters-btn"),

    tbody: document.getElementById("checklist-tbody"),
    tfoot: document.getElementById("checklist-tfoot"),
    saveIndicator: document.getElementById("save-indicator"),

    moodboardLinks: document.getElementById("moodboard-links"),
    paletteList: document.getElementById("palette-list"),
    addSwatchBtn: document.getElementById("add-swatch-btn"),
    moodboardNotes: document.getElementById("moodboard-notes"),

    photoNotesLinks: document.getElementById("photoNotes-links"),
    photoNotesTbody: document.getElementById("photo-notes-tbody"),
    addPhotoNoteBtn: document.getElementById("add-photo-note-btn"),
    photoGeneralNotes: document.getElementById("photo-general-notes"),

    weddingVideoLinks: document.getElementById("weddingVideo-links"),
    songsTbody: document.getElementById("songs-tbody"),
    addSongBtn: document.getElementById("add-song-btn"),
    videoGeneralNotes: document.getElementById("video-general-notes"),

    modalCategory: document.getElementById("modal-category"),
    categoryForm: document.getElementById("category-form"),
    newCategoryName: document.getElementById("new-category-name"),
    newCategoryFirstItem: document.getElementById("new-category-first-item"),

    modalLink: document.getElementById("modal-link"),
    linkForm: document.getElementById("link-form"),
    linkSectionInput: document.getElementById("link-section-input"),
    linkTitleInput: document.getElementById("link-title-input"),
    linkUrlInput: document.getElementById("link-url-input"),
    linkNoteInput: document.getElementById("link-note-input"),

    modalSync: document.getElementById("modal-sync"),
    gsheetUrlInput: document.getElementById("gsheet-url-input"),
    gsheetConnectBtn: document.getElementById("gsheet-connect-btn"),
    gsheetPullBtn: document.getElementById("gsheet-pull-btn"),
    gsheetPushBtn: document.getElementById("gsheet-push-btn"),
    gsheetDisconnectBtn: document.getElementById("gsheet-disconnect-btn"),
    gsheetStatusMsg: document.getElementById("gsheet-status-msg"),
    exportJsonBtn: document.getElementById("export-json-btn"),
    importJsonInput: document.getElementById("import-json-input"),
    exportCsvBtn: document.getElementById("export-csv-btn"),
    exportDataJsBtn: document.getElementById("export-datajs-btn"),
    resetDataBtn: document.getElementById("reset-data-btn"),

    toast: document.getElementById("toast"),
    toastMessage: document.getElementById("toast-message"),
    toastUndoBtn: document.getElementById("toast-undo-btn")
  };

  // ==================== UTILITIES ====================
  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function makeId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function getAuthToken() {
    // Simple signature tied to configured password so changing password invalidates old unlocks
    const pw = String(CONFIG.password || "").trim();
    return `unlocked:${pw.length}:${encodeURIComponent(pw)}`;
  }

  function normalizeItem(item) {
    return Object.assign(
      {
        id: makeId("i"),
        name: "",
        status: "",
        assignee: "",
        estimated: 0,
        actual: 0,
        deposit: 0,
        paid: 0,
        deadline: "",
        contact: ""
      },
      item,
      {
        estimated: Number(item?.estimated) || 0,
        actual: Number(item?.actual) || 0,
        deposit: Number(item?.deposit) || 0,
        paid: Number(item?.paid) || 0
      }
    );
  }

  function normalizeState(parsed, fallback) {
    const categories = Array.isArray(parsed.categories)
      ? parsed.categories.map((cat) => ({
          id: cat.id || makeId("cat"),
          name: cat.name || "",
          items: Array.isArray(cat.items) ? cat.items.map(normalizeItem) : []
        }))
      : fallback.categories;

    // Tự động nâng cấp từ bản v1 sang v2: bổ sung mục "Tiệc cưới & Đặt bàn nhà hàng" nếu chưa có
    const prevVersion = Number(parsed.schemaVersion) || 1;
    if (prevVersion < 2 && !categories.some((c) => c.id === "cat-20")) {
      const banquetCat = fallback.categories.find((c) => c.id === "cat-20");
      if (banquetCat) {
        const insertIdx = categories.findIndex((c) => c.id === "cat-18");
        if (insertIdx >= 0) categories.splice(insertIdx, 0, deepClone(banquetCat));
        else categories.push(deepClone(banquetCat));
      }
    }

    return {
      schemaVersion: 2,
      meta: Object.assign({}, fallback.meta, parsed.meta || {}),
      budget: Object.assign(
        { currentFunds: 0, expectedGifts: 0 },
        fallback.budget || {},
        parsed.budget || {}
      ),
      categories,
      resources: {
        moodboard: Object.assign({}, fallback.resources.moodboard, parsed.resources?.moodboard || {}),
        photoNotes: Object.assign({}, fallback.resources.photoNotes, parsed.resources?.photoNotes || {}),
        weddingVideo: Object.assign({}, fallback.resources.weddingVideo, parsed.resources?.weddingVideo || {})
      }
    };
  }

  function loadState() {
    const fallback = deepClone(window.DEFAULT_WEDDING_DATA);
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return normalizeState(fallback, fallback);
      const parsed = JSON.parse(raw);
      return normalizeState(parsed, fallback);
    } catch (err) {
      console.warn("Không đọc được dữ liệu lưu cục bộ, dùng dữ liệu mẫu:", err);
      return normalizeState(fallback, fallback);
    }
  }

  function getCloudUrl() {
    try {
      const override = localStorage.getItem(CONFIG.cloudUrlStorageKey || "wedding_checklist_gsheet_url_v1");
      if (override !== null) return override.trim();
    } catch (_) {}
    return String(CONFIG.googleSheetUrl || "").trim();
  }

  function setCloudUrlOverride(url) {
    try {
      const key = CONFIG.cloudUrlStorageKey || "wedding_checklist_gsheet_url_v1";
      const trimmed = String(url || "").trim();
      if (trimmed) localStorage.setItem(key, trimmed);
      else localStorage.setItem(key, "");
    } catch (_) {}
  }

  function loadCloudVersion() {
    try {
      return Number(localStorage.getItem(CONFIG.cloudVersionStorageKey || "wedding_checklist_gsheet_ver_v1")) || 0;
    } catch (_) {
      return 0;
    }
  }

  function saveCloudVersion(v) {
    cloudVersion = Number(v) || 0;
    try {
      localStorage.setItem(CONFIG.cloudVersionStorageKey || "wedding_checklist_gsheet_ver_v1", String(cloudVersion));
    } catch (_) {}
  }

  function formatTimeHHMM(dateObj) {
    const d = dateObj || new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  }

  function setCloudPill(mode, text) {
    if (!el.cloudSyncPill || !el.cloudSyncText) return;
    el.cloudSyncPill.classList.remove("is-local", "is-synced", "is-syncing", "is-error");
    el.cloudSyncPill.classList.add(mode);
    el.cloudSyncText.textContent = text;
    if (el.syncNowBtn) {
      el.syncNowBtn.hidden = !getCloudUrl();
    }
  }

  function setGsheetModalStatus(msg, type = "") {
    if (!el.gsheetStatusMsg) return;
    el.gsheetStatusMsg.classList.remove("is-ok", "is-err");
    if (type === "ok") el.gsheetStatusMsg.classList.add("is-ok");
    if (type === "err") el.gsheetStatusMsg.classList.add("is-err");
    el.gsheetStatusMsg.textContent = msg;
  }

  function saveState(options = {}) {
    const syncToCloud = options.syncToCloud !== false;
    try {
      localStorage.setItem(CONFIG.storageKey, JSON.stringify(state));
      const hhmm = formatTimeHHMM(new Date());
      if (el.saveIndicator) {
        el.saveIndicator.textContent = getCloudUrl()
          ? `Đã lưu tạm lúc ${hhmm} • Đang chờ đồng bộ Sheet...`
          : `Đã tự động lưu trên máy lúc ${hhmm}`;
      }
    } catch (err) {
      if (el.saveIndicator) {
        el.saveIndicator.textContent = "Không thể lưu vào trình duyệt";
      }
    }

    if (syncToCloud && getCloudUrl()) {
      cloudDirty = true;
      scheduleCloudSave();
    }
  }

  function scheduleCloudSave() {
    if (!getCloudUrl()) return;
    clearTimeout(cloudSaveTimer);
    setCloudPill("is-syncing", "Đang lưu Google Sheet...");
    cloudSaveTimer = setTimeout(() => {
      pushToGoogleSheet(false);
    }, 1100);
  }

  async function pullFromGoogleSheet(options = {}) {
    const url = getCloudUrl();
    if (!url) {
      setCloudPill("is-local", "Lưu trên máy");
      return { ok: false, reason: "no-url" };
    }
    if (cloudSyncInFlight) return { ok: false, reason: "busy" };

    const silent = Boolean(options.silent);
    const forceReplace = Boolean(options.forceReplace);

    cloudSyncInFlight = true;
    if (!silent) setCloudPill("is-syncing", "Đang tải từ Sheet...");

    try {
      const sep = url.includes("?") ? "&" : "?";
      const resp = await fetch(`${url}${sep}action=get&_t=${Date.now()}`, {
        method: "GET",
        redirect: "follow"
      });
      const json = await resp.json();
      if (!json || !json.ok) {
        throw new Error(json?.error || "Phản hồi Google Sheet không hợp lệ");
      }

      const serverVer = Number(json.version) || 0;
      const hhmm = formatTimeHHMM(new Date());

      if (json.hasData && json.data && (forceReplace || serverVer > cloudVersion || cloudVersion === 0)) {
        const fallback = deepClone(window.DEFAULT_WEDDING_DATA);
        state = normalizeState(json.data, fallback);
        saveCloudVersion(serverVer);
        saveState({ syncToCloud: false });
        renderAll();
        setCloudPill("is-synced", `Google Sheet • ${hhmm}`);
        if (el.saveIndicator) el.saveIndicator.textContent = `Đã đồng bộ Google Sheet lúc ${hhmm}`;
        if (!silent) showToast("Đã tải dữ liệu mới nhất từ Google Sheet!");
      } else if (!json.hasData) {
        // Sheet mới trống: tự đẩy dữ liệu hiện có lên làm bản v1
        setCloudPill("is-synced", `Sheet mới • ${hhmm}`);
        cloudSyncInFlight = false;
        return await pushToGoogleSheet(true, { silent });
      } else {
        setCloudPill("is-synced", `Google Sheet • ${hhmm}`);
        if (el.saveIndicator) el.saveIndicator.textContent = `Đã đồng bộ Google Sheet lúc ${hhmm}`;
        if (!silent) showToast("Dữ liệu trên máy đã là bản mới nhất!");
      }

      return { ok: true, version: serverVer };
    } catch (err) {
      console.warn("Lỗi tải từ Google Sheet:", err);
      setCloudPill("is-error", "Lỗi đồng bộ Sheet");
      if (!silent) showToast("Không kết nối được Google Sheet. Kiểm tra lại link Web App!");
      return { ok: false, error: err };
    } finally {
      cloudSyncInFlight = false;
    }
  }

  async function pushToGoogleSheet(force = false, options = {}) {
    const url = getCloudUrl();
    if (!url) return { ok: false, reason: "no-url" };
    if (cloudSyncInFlight) {
      cloudDirty = true;
      return { ok: false, reason: "busy" };
    }

    const silent = Boolean(options.silent);
    cloudSyncInFlight = true;
    cloudDirty = false;
    setCloudPill("is-syncing", "Đang lưu Google Sheet...");

    try {
      // Dùng text/plain để tránh CORS preflight OPTIONS của Google Apps Script
      const resp = await fetch(url, {
        method: "POST",
        redirect: "follow",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify({
          action: "save",
          baseVersion: cloudVersion,
          force: Boolean(force),
          data: state
        })
      });
      const json = await resp.json();

      if (json && json.conflict) {
        cloudSyncInFlight = false;
        const loadServer = confirm(
          "Máy kia vừa lưu một bản cập nhật mới hơn trên Google Sheet!\n\n" +
          "• Bấm OK để TẢI bản mới nhất từ Google Sheet (khuyên dùng).\n" +
          "• Bấm Cancel để GHI ĐÈ Google Sheet bằng dữ liệu trên máy này."
        );
        if (loadServer) {
          const fallback = deepClone(window.DEFAULT_WEDDING_DATA);
          state = normalizeState(json.data, fallback);
          saveCloudVersion(json.serverVersion);
          saveState({ syncToCloud: false });
          renderAll();
          setCloudPill("is-synced", `Google Sheet • ${formatTimeHHMM()}`);
          showToast("Đã tải bản mới nhất từ máy kia!");
          return { ok: true };
        }
        return await pushToGoogleSheet(true, options);
      }

      if (!json || !json.ok) {
        throw new Error(json?.error || "Không lưu được lên Google Sheet");
      }

      saveCloudVersion(json.version);
      const hhmm = formatTimeHHMM(new Date());
      setCloudPill("is-synced", `Google Sheet • ${hhmm}`);
      if (el.saveIndicator) el.saveIndicator.textContent = `Đã lưu Google Sheet lúc ${hhmm}`;
      if (!silent && options.notifySuccess) showToast("Đã đẩy dữ liệu lên Google Sheet!");
      return { ok: true, version: json.version };
    } catch (err) {
      console.warn("Lỗi lưu lên Google Sheet:", err);
      setCloudPill("is-error", "Lỗi lưu Google Sheet");
      if (!silent) showToast("Chưa lưu được lên Google Sheet (đã lưu tạm trên máy).");
      return { ok: false, error: err };
    } finally {
      cloudSyncInFlight = false;
      if (cloudDirty) {
        scheduleCloudSave();
      }
    }
  }

  function startCloudAutoRefresh() {
    if (cloudPollInterval) clearInterval(cloudPollInterval);
    cloudPollInterval = setInterval(() => {
      if (document.hidden || el.appShell.hidden) return;
      if (!getCloudUrl() || cloudSyncInFlight || cloudDirty) return;
      // Không kéo dữ liệu khi người dùng đang gõ trong ô input/textarea
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable) {
        return;
      }
      pullFromGoogleSheet({ silent: true });
    }, 30000);
  }

  function parseMoney(raw) {
    if (typeof raw === "number") return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : 0;
    const str = String(raw || "").trim().toLowerCase();
    if (!str) return 0;

    // Hỗ trợ nhập nhanh: 2.5tr, 2,5tr, 15m, 500k
    const trMatch = str.match(/^(\d+(?:[.,]\d+)?)\s*(tr|triệu|trieu|m)$/);
    if (trMatch) {
      const num = parseFloat(trMatch[1].replace(",", "."));
      return Number.isFinite(num) ? Math.max(0, Math.round(num * 1000000)) : 0;
    }

    const kMatch = str.match(/^(\d+(?:[.,]\d+)?)\s*k$/);
    if (kMatch) {
      const num = parseFloat(kMatch[1].replace(",", "."));
      return Number.isFinite(num) ? Math.max(0, Math.round(num * 1000)) : 0;
    }

    const digits = str.replace(/[^\d]/g, "");
    return digits ? parseInt(digits, 10) : 0;
  }

  function formatNumber(n) {
    const val = Math.round(Number(n) || 0);
    return val.toLocaleString("vi-VN");
  }

  function formatVnd(n) {
    return `${formatNumber(n)} ₫`;
  }

  function calcItemBaseCost(item) {
    const est = Number(item.estimated) || 0;
    const act = Number(item.actual) || 0;
    return act > 0 ? act : est;
  }

  function calcItemRemaining(item) {
    const base = calcItemBaseCost(item);
    const deposit = Number(item.deposit) || 0;
    const paid = Number(item.paid) || 0;
    return Math.max(0, base - deposit - paid);
  }

  function getDeadlineState(deadline, status) {
    if (!deadline || status === "done") return "";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${deadline}T00:00:00`);
    if (Number.isNaN(target.getTime())) return "";
    const diffDays = Math.ceil((target - today) / 86400000);
    if (diffDays < 0) return "is-overdue";
    if (diffDays <= 7) return "is-soon";
    return "";
  }

  function getAssigneeClass(assignee) {
    switch (assignee) {
      case "VỢ": return "asg-vo";
      case "CHỒNG": return "asg-chong";
      case "CẢ 2": return "asg-ca2";
      case "BỐ MẸ VỢ": return "asg-bmv";
      case "BỐ MẸ CHỒNG": return "asg-bmc";
      default: return "asg-empty";
    }
  }

  function getStatusClass(status) {
    if (status === "done") return "status-done";
    if (status === "doing") return "status-doing";
    return "status-todo";
  }

  function getStatusLabel(status) {
    if (status === "done") return "Hoàn thành";
    if (status === "doing") return "Đang làm";
    return "Chưa làm";
  }

  function autoResizeTextarea(ta) {
    if (!ta) return;
    ta.style.height = "auto";
    if (ta.scrollHeight > 0) {
      ta.style.height = `${ta.scrollHeight}px`;
    }
  }

  function autoResizeAllTextareas(root = document) {
    if (!root) return;
    root.querySelectorAll("textarea.cell-textarea").forEach(autoResizeTextarea);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeUrl(url) {
    const trimmed = String(url || "").trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }

  function showToast(message, allowUndo = false) {
    el.toastMessage.textContent = message;
    el.toastUndoBtn.hidden = !allowUndo;
    el.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
      undoSnapshot = null;
    }, allowUndo ? 6000 : 3000);
  }

  function normalizeSearch(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  // ==================== AUTH / LOCK SCREEN ====================
  function isUnlocked() {
    const token = getAuthToken();
    try {
      if (sessionStorage.getItem(CONFIG.authSessionKey) === token) return true;
      if (localStorage.getItem(CONFIG.authStorageKey) === token) return true;
    } catch (_) {
      // Ignore storage errors
    }
    return false;
  }

  function unlockApp(remember) {
    const token = getAuthToken();
    try {
      sessionStorage.setItem(CONFIG.authSessionKey, token);
      if (remember) {
        localStorage.setItem(CONFIG.authStorageKey, token);
      } else {
        localStorage.removeItem(CONFIG.authStorageKey);
      }
    } catch (_) {
      // Ignore storage errors
    }
    el.lockScreen.hidden = true;
    el.appShell.hidden = false;
    el.lockError.hidden = true;
    el.passwordInput.value = "";
    renderAll();
    if (getCloudUrl()) {
      pullFromGoogleSheet({ silent: true });
      startCloudAutoRefresh();
    } else {
      setCloudPill("is-local", "Lưu trên máy");
    }
  }

  function lockApp() {
    try {
      sessionStorage.removeItem(CONFIG.authSessionKey);
      localStorage.removeItem(CONFIG.authStorageKey);
    } catch (_) {
      // Ignore
    }
    el.appShell.hidden = true;
    el.lockScreen.hidden = false;
    el.lockError.hidden = true;
    el.passwordInput.value = "";
    setTimeout(() => el.passwordInput.focus(), 50);
  }

  function initAuth() {
    el.lockTitle.textContent = state.meta.title || "Checklist Đám Cưới";

    el.togglePasswordBtn.addEventListener("click", () => {
      const isHidden = el.passwordInput.type === "password";
      el.passwordInput.type = isHidden ? "text" : "password";
      el.passwordInput.focus();
    });

    el.lockForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const entered = el.passwordInput.value.trim();
      const expected = String(CONFIG.password || "").trim();

      if (entered === expected) {
        unlockApp(el.rememberCheckbox.checked);
      } else {
        el.lockError.textContent = "Mật khẩu chưa đúng, vui lòng thử lại nhé!";
        el.lockError.hidden = false;
        const card = el.lockScreen.querySelector(".lock-card");
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
        el.passwordInput.select();
      }
    });

    el.lockBtn.addEventListener("click", lockApp);

    if (isUnlocked()) {
      el.lockScreen.hidden = true;
      el.appShell.hidden = false;
      renderAll();
      if (getCloudUrl()) {
        pullFromGoogleSheet({ silent: true });
        startCloudAutoRefresh();
      } else {
        setCloudPill("is-local", "Lưu trên máy");
      }
    } else {
      el.lockScreen.hidden = false;
      el.appShell.hidden = true;
    }
  }

  // ==================== HEADER & COUNTDOWN ====================
  function renderHeader() {
    el.editableTitle.textContent = state.meta.title || "Checklist Đám Cưới";
    el.editableSubtitle.textContent = state.meta.subtitle || "Kế hoạch chuẩn bị ngày chung đôi";
    el.weddingDateInput.value = state.meta.weddingDate || "";
    document.title = state.meta.title || "Checklist Đám Cưới";
    el.lockTitle.textContent = state.meta.title || "Checklist Đám Cưới";
    updateCountdown();
  }

  function updateCountdown() {
    const val = state.meta.weddingDate;
    if (!val) {
      el.countdownBadge.hidden = true;
      return;
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${val}T00:00:00`);
    if (Number.isNaN(target.getTime())) {
      el.countdownBadge.hidden = true;
      return;
    }
    const diff = Math.ceil((target - today) / 86400000);
    el.countdownBadge.hidden = false;
    if (diff > 0) {
      el.countdownBadge.textContent = `Còn ${diff} ngày`;
    } else if (diff === 0) {
      el.countdownBadge.textContent = "Hôm nay là ngày cưới! ♥";
    } else {
      el.countdownBadge.textContent = `Đã cưới ${Math.abs(diff)} ngày ♥`;
    }
  }

  // ==================== KPI, BUDGET & TOTALS CALCULATION ====================
  function computeOverallStats() {
    let totalItems = 0;
    let doneCount = 0;
    let doingCount = 0;
    let todoCount = 0;
    let totalEstimated = 0;
    let totalActual = 0;
    let totalEffectiveCost = 0;
    let totalDeposit = 0;
    let totalPaid = 0;
    let totalRemaining = 0;
    let depositCount = 0;
    let unpaidCount = 0;

    for (const cat of state.categories) {
      for (const item of cat.items) {
        totalItems++;
        if (item.status === "done") doneCount++;
        else if (item.status === "doing") doingCount++;
        else todoCount++;

        const est = Number(item.estimated) || 0;
        const act = Number(item.actual) || 0;
        const dep = Number(item.deposit) || 0;
        const paid = Number(item.paid) || 0;
        const rem = calcItemRemaining(item);

        if (dep > 0) depositCount++;
        if (rem > 0) unpaidCount++;

        totalEstimated += est;
        totalActual += act;
        totalEffectiveCost += calcItemBaseCost(item);
        totalDeposit += dep;
        totalPaid += paid;
        totalRemaining += rem;
      }
    }

    return {
      totalItems,
      doneCount,
      doingCount,
      todoCount,
      percent: totalItems ? Math.round((doneCount / totalItems) * 100) : 0,
      totalEstimated,
      totalActual,
      totalEffectiveCost,
      totalDeposit,
      totalPaid,
      totalOut: totalDeposit + totalPaid,
      totalRemaining,
      depositCount,
      unpaidCount
    };
  }

  function renderBudgetInputs() {
    const cur = Number(state.budget?.currentFunds) || 0;
    const gifts = Number(state.budget?.expectedGifts) || 0;
    if (document.activeElement !== el.currentFundsInput) {
      el.currentFundsInput.value = cur ? formatNumber(cur) : "";
    }
    if (document.activeElement !== el.expectedGiftsInput) {
      el.expectedGiftsInput.value = gifts ? formatNumber(gifts) : "";
    }
  }

  function updateBudgetPanel(stats) {
    const currentFunds = Number(state.budget?.currentFunds) || 0;
    const expectedGifts = Number(state.budget?.expectedGifts) || 0;
    const totalCost = stats.totalEffectiveCost;
    const totalOut = stats.totalOut;
    const totalResources = currentFunds + expectedGifts;

    const cashInHand = currentFunds - totalOut;
    el.cashInHandSub.classList.toggle("is-over", currentFunds > 0 && cashInHand < 0);
    if (currentFunds === 0 && totalOut === 0) {
      el.cashInHandSub.textContent = "Tiền mặt còn lại (Ban đầu − Đã cọc − Đã TT): 0 ₫";
    } else if (cashInHand >= 0) {
      el.cashInHandSub.textContent = `Tiền mặt còn lại (Ban đầu − Đã cọc − Đã TT): ${formatVnd(cashInHand)}`;
    } else {
      el.cashInHandSub.textContent = `Đã chi vượt vốn ban đầu: -${formatVnd(Math.abs(cashInHand))}`;
    }

    if (expectedGifts > 0 && totalCost > 0) {
      const coverPct = Math.round((expectedGifts / totalCost) * 100);
      el.totalResourcesSub.textContent = `Ước tính thu hồi ${coverPct}% tổng chi (không cộng vào vốn ban đầu)`;
    } else if (expectedGifts > 0) {
      el.totalResourcesSub.textContent = `Vốn ban đầu + Tiền mừng dự tính: ${formatVnd(totalResources)}`;
    } else {
      el.totalResourcesSub.textContent = "Chỉ tính tham khảo sau cưới (không cộng vào vốn ban đầu)";
    }

    // Cân đối vốn ban đầu (trước cưới) & tham khảo sau cưới (nếu cộng tiền mừng)
    const beforeGifts = currentFunds - totalCost;
    const afterGifts = totalResources - totalCost;

    const setBalanceEl = (node, val, hasBasis) => {
      node.classList.remove("is-positive", "is-negative");
      if (!hasBasis && val === 0) {
        node.textContent = "0 ₫";
        return;
      }
      if (val >= 0) {
        node.textContent = `Dư ${formatVnd(val)}`;
        if (val > 0) node.classList.add("is-positive");
      } else {
        node.textContent = `Thiếu ${formatVnd(Math.abs(val))}`;
        node.classList.add("is-negative");
      }
    };

    setBalanceEl(el.balanceBeforeGifts, beforeGifts, currentFunds > 0 || totalCost > 0);
    setBalanceEl(el.balanceAfterGifts, afterGifts, totalResources > 0 || totalCost > 0);

    // Thanh mức sử dụng so với Vốn ban đầu + cảnh báo quá tay
    el.budgetStatusBox.classList.remove("is-safe", "is-warn", "is-danger");
    el.budgetAlertBadge.classList.remove("badge-neutral", "badge-safe", "badge-warn", "badge-danger");
    el.budgetUsageFill.classList.remove("progress-fill-safe", "progress-fill-warn", "progress-fill-danger");

    if (currentFunds <= 0) {
      el.budgetAlertBadge.classList.add("badge-neutral");
      el.budgetAlertBadge.textContent = totalCost > 0 ? "Nhập vốn ban đầu để kiểm soát" : "Chưa nhập vốn ban đầu";
      el.budgetUsageFill.style.width = "0%";
      el.budgetUsageLabel.textContent = "Chưa có vốn ban đầu";
      return;
    }

    const pct = Math.round((totalCost / currentFunds) * 100);
    el.budgetUsageFill.style.width = `${Math.min(100, pct)}%`;
    el.budgetUsageLabel.textContent = `${pct}% vốn ban đầu`;

    if (totalCost > currentFunds) {
      el.budgetStatusBox.classList.add("is-danger");
      el.budgetAlertBadge.classList.add("badge-danger");
      el.budgetAlertBadge.textContent = `Quá tay +${formatVnd(totalCost - currentFunds)}`;
      el.budgetUsageFill.classList.add("progress-fill-danger");
    } else if (pct >= 85) {
      el.budgetStatusBox.classList.add("is-warn");
      el.budgetAlertBadge.classList.add("badge-warn");
      el.budgetAlertBadge.textContent = `Sắp chạm vốn ban đầu (${pct}%)`;
      el.budgetUsageFill.classList.add("progress-fill-warn");
    } else {
      el.budgetStatusBox.classList.add("is-safe");
      el.budgetAlertBadge.classList.add("badge-safe");
      el.budgetAlertBadge.textContent = totalCost > 0 ? `An toàn • Đã dùng ${pct}%` : "Trong hạn mức";
      el.budgetUsageFill.classList.add("progress-fill-safe");
    }
  }

  function updateKPIs() {
    const stats = computeOverallStats();
    updateBudgetPanel(stats);

    el.kpiPercent.textContent = `${stats.percent}%`;
    el.kpiProgressFill.style.width = `${stats.percent}%`;
    el.kpiProgressBarWrap.setAttribute("aria-valuenow", String(stats.percent));
    el.kpiDoneCount.textContent = String(stats.doneCount);
    el.kpiDoingCount.textContent = String(stats.doingCount);
    el.kpiTodoCount.textContent = String(stats.todoCount);
    el.tabChecklistCount.textContent = String(stats.totalItems);

    el.kpiEffectiveCost.textContent = formatVnd(stats.totalEffectiveCost);
    el.kpiEstimatedTag.textContent = `Dự kiến: ${formatVnd(stats.totalEstimated)}`;
    el.kpiActualSub.classList.remove("is-over", "is-saved");
    if (stats.totalActual === 0 && stats.totalEstimated === 0) {
      el.kpiActualSub.textContent = "Thực chi: 0 ₫ • Chưa nhập chi phí";
    } else if (stats.totalActual === 0) {
      el.kpiActualSub.textContent = "Đang tính theo Dự kiến chi (chưa có Thực chi)";
    } else {
      const diff = stats.totalActual - stats.totalEstimated;
      if (diff > 0) {
        el.kpiActualSub.textContent = `Thực chi: ${formatVnd(stats.totalActual)} (vượt +${formatVnd(diff)})`;
        el.kpiActualSub.classList.add("is-over");
      } else if (diff < 0) {
        el.kpiActualSub.textContent = `Thực chi: ${formatVnd(stats.totalActual)} (giảm ${formatVnd(Math.abs(diff))})`;
        el.kpiActualSub.classList.add("is-saved");
      } else {
        el.kpiActualSub.textContent = `Thực chi: ${formatVnd(stats.totalActual)} (khớp dự kiến)`;
        el.kpiActualSub.classList.add("is-saved");
      }
    }

    el.kpiTotalOut.textContent = formatVnd(stats.totalOut);
    el.kpiDepositCountTag.textContent = `${stats.depositCount} mục đã cọc`;
    el.kpiDepositSum.textContent = formatVnd(stats.totalDeposit);
    el.kpiPaidSum.textContent = formatVnd(stats.totalPaid);

    el.kpiRemaining.textContent = formatVnd(stats.totalRemaining);
    el.kpiUnpaidCountBadge.textContent = stats.unpaidCount > 0
      ? `${stats.unpaidCount} mục còn trả`
      : "Đã tất toán hết";
    const totalPayable = stats.totalOut + stats.totalRemaining;
    const paidPct = totalPayable > 0 ? Math.min(100, Math.round((stats.totalOut / totalPayable) * 100)) : 0;
    el.kpiPaidFill.style.width = `${paidPct}%`;
  }

  function computeCategoryTotals(cat) {
    let done = 0;
    let est = 0;
    let act = 0;
    let dep = 0;
    let paid = 0;
    let rem = 0;
    for (const item of cat.items) {
      if (item.status === "done") done++;
      est += Number(item.estimated) || 0;
      act += Number(item.actual) || 0;
      dep += Number(item.deposit) || 0;
      paid += Number(item.paid) || 0;
      rem += calcItemRemaining(item);
    }
    return { done, total: cat.items.length, est, act, dep, paid, rem };
  }

  // ==================== FILTERING ====================
  function populateFilterDropdowns() {
    const prevCat = el.filterCategory.value || "all";
    el.filterCategory.innerHTML = `<option value="all">Tất cả hạng mục lớn (${state.categories.length})</option>`;
    state.categories.forEach((cat, idx) => {
      const opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = `${idx + 1}. ${cat.name}`;
      el.filterCategory.appendChild(opt);
    });
    if ([...el.filterCategory.options].some((o) => o.value === prevCat)) {
      el.filterCategory.value = prevCat;
    } else {
      filters.category = "all";
      el.filterCategory.value = "all";
    }

    if (el.filterAssignee.options.length <= 2) {
      CONFIG.assignees.forEach((asg) => {
        const opt = document.createElement("option");
        opt.value = asg;
        opt.textContent = asg;
        el.filterAssignee.appendChild(opt);
      });
    }
  }

  function hasActiveFilter() {
    return (
      filters.search.trim() !== "" ||
      filters.category !== "all" ||
      filters.status !== "all" ||
      filters.assignee !== "all" ||
      filters.payment !== "all"
    );
  }

  function itemMatchesFilter(item, cat) {
    if (filters.category !== "all" && cat.id !== filters.category) return false;

    if (filters.status !== "all") {
      const st = item.status || "todo";
      if (st !== filters.status) return false;
    }

    if (filters.assignee !== "all") {
      if (filters.assignee === "unassigned") {
        if (item.assignee) return false;
      } else if (item.assignee !== filters.assignee) {
        return false;
      }
    }

    if (filters.payment !== "all") {
      const base = calcItemBaseCost(item);
      const dep = Number(item.deposit) || 0;
      const paid = Number(item.paid) || 0;
      const rem = calcItemRemaining(item);
      if (filters.payment === "remaining" && rem <= 0) return false;
      if (filters.payment === "deposited" && dep <= 0) return false;
      if (filters.payment === "settled" && !(base > 0 && dep + paid >= base)) return false;
    }

    const q = normalizeSearch(filters.search.trim());
    if (q) {
      const haystack = normalizeSearch(`${cat.name} ${item.name} ${item.contact} ${item.assignee}`);
      if (!haystack.includes(q)) return false;
    }

    return true;
  }

  // ==================== RENDER CHECKLIST TABLE ====================
  function renderChecklistTable() {
    const filtering = hasActiveFilter();
    let html = "";
    let visibleItemCount = 0;
    let visibleCatCount = 0;
    let fEst = 0;
    let fAct = 0;
    let fDep = 0;
    let fPaid = 0;
    let fRem = 0;

    state.categories.forEach((cat, catIdx) => {
      if (filters.category !== "all" && cat.id !== filters.category) return;

      const matchingItems = filtering
        ? cat.items.filter((item) => itemMatchesFilter(item, cat))
        : cat.items;

      if (filtering && matchingItems.length === 0) return;

      visibleCatCount++;
      const catTotals = computeCategoryTotals(cat);
      const isCollapsed = !filtering && collapsedCategories.has(cat.id);
      const allDone = catTotals.total > 0 && catTotals.done === catTotals.total;
      const numLabel = String(catIdx + 1).padStart(2, "0");

      html += `
        <tr class="cat-row ${isCollapsed ? "is-collapsed" : ""}" data-cat-id="${escapeHtml(cat.id)}">
          <td colspan="4" class="cat-header-cell">
            <div class="cat-header-inner">
              <button type="button" class="cat-collapse-btn" data-action="toggle-cat" data-cat-id="${escapeHtml(cat.id)}" title="${isCollapsed ? "Mở nhóm" : "Thu gọn nhóm"}" aria-label="Thu gọn hoặc mở nhóm">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              <span class="cat-num-badge">${numLabel}</span>
              <input type="text" class="cat-name-input" data-field="cat-name" data-cat-id="${escapeHtml(cat.id)}" value="${escapeHtml(cat.name)}" aria-label="Tên hạng mục lớn">
              <span class="cat-progress-pill ${allDone ? "all-done" : ""}" data-cat-progress="${escapeHtml(cat.id)}">${catTotals.done}/${catTotals.total} xong</span>
              <button type="button" class="cat-add-item-btn no-print" data-action="add-item" data-cat-id="${escapeHtml(cat.id)}">+ Thêm mục</button>
            </div>
          </td>
          <td class="cat-subtotal ${catTotals.est === 0 ? "is-zero" : ""}" data-cat-est="${escapeHtml(cat.id)}">${catTotals.est ? formatNumber(catTotals.est) : "—"}</td>
          <td class="cat-subtotal ${catTotals.act === 0 ? "is-zero" : ""}" data-cat-act="${escapeHtml(cat.id)}">${catTotals.act ? formatNumber(catTotals.act) : "—"}</td>
          <td class="cat-subtotal subtotal-deposit ${catTotals.dep === 0 ? "is-zero" : ""}" data-cat-dep="${escapeHtml(cat.id)}">${catTotals.dep ? formatNumber(catTotals.dep) : "—"}</td>
          <td class="cat-subtotal ${catTotals.paid === 0 ? "is-zero" : ""}" data-cat-paid="${escapeHtml(cat.id)}">${catTotals.paid ? formatNumber(catTotals.paid) : "—"}</td>
          <td class="cat-subtotal subtotal-remaining ${catTotals.rem === 0 ? "is-zero" : ""}" data-cat-rem="${escapeHtml(cat.id)}">${catTotals.rem ? formatNumber(catTotals.rem) : "—"}</td>
          <td colspan="2"></td>
          <td class="col-actions no-print">
            <button type="button" class="icon-delete-btn" data-action="delete-cat" data-cat-id="${escapeHtml(cat.id)}" title="Xóa nhóm hạng mục này" aria-label="Xóa nhóm">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </td>
        </tr>
      `;

      if (!isCollapsed) {
        matchingItems.forEach((item, subIdx) => {
          visibleItemCount++;
          const est = Number(item.estimated) || 0;
          const act = Number(item.actual) || 0;
          const dep = Number(item.deposit) || 0;
          const paid = Number(item.paid) || 0;
          const rem = calcItemRemaining(item);

          fEst += est;
          fAct += act;
          fDep += dep;
          fPaid += paid;
          fRem += rem;

          const baseCost = calcItemBaseCost(item);
          let remClass = "is-empty";
          let remDisplay = "—";
          if (rem > 0) {
            remClass = "has-balance";
            remDisplay = formatNumber(rem);
          } else if (baseCost > 0 && dep + paid >= baseCost) {
            remClass = "is-settled";
            remDisplay = "0";
          }

          const deadlineCls = getDeadlineState(item.deadline, item.status);
          const asgOptions = [
            `<option value="" ${!item.assignee ? "selected" : ""}>— Chọn —</option>`,
            ...CONFIG.assignees.map(
              (a) => `<option value="${escapeHtml(a)}" ${item.assignee === a ? "selected" : ""}>${escapeHtml(a)}</option>`
            )
          ].join("");

          html += `
            <tr class="item-row ${item.status === "done" ? "is-done" : ""}" data-cat-id="${escapeHtml(cat.id)}" data-item-id="${escapeHtml(item.id)}">
              <td class="col-check">
                <div class="cell-check-wrap">
                  <input type="checkbox" class="row-checkbox" data-field="done-check" ${item.status === "done" ? "checked" : ""} aria-label="Đánh dấu hoàn thành">
                  <span class="row-sub-index">${catIdx + 1}.${subIdx + 1}</span>
                </div>
              </td>
              <td>
                <textarea rows="1" class="cell-input cell-textarea item-name-input" data-field="name" placeholder="Nhập tên hạng mục...">${escapeHtml(item.name)}</textarea>
              </td>
              <td>
                <select class="cell-select status-select ${getStatusClass(item.status)}" data-field="status" aria-label="Tình trạng">
                  <option value="" ${!item.status ? "selected" : ""}>Chưa làm</option>
                  <option value="doing" ${item.status === "doing" ? "selected" : ""}>Đang làm</option>
                  <option value="done" ${item.status === "done" ? "selected" : ""}>Hoàn thành</option>
                </select>
              </td>
              <td>
                <select class="cell-select assignee-select ${getAssigneeClass(item.assignee)}" data-field="assignee" aria-label="Người thực hiện">
                  ${asgOptions}
                </select>
              </td>
              <td>
                <input type="text" inputmode="numeric" class="cell-input money-input" data-field="estimated" value="${est ? formatNumber(est) : ""}" placeholder="0" aria-label="Dự kiến chi">
              </td>
              <td>
                <input type="text" inputmode="numeric" class="cell-input money-input" data-field="actual" value="${act ? formatNumber(act) : ""}" placeholder="0" aria-label="Thực chi">
              </td>
              <td>
                <input type="text" inputmode="numeric" class="cell-input money-input deposit-input ${dep > 0 ? "has-value" : ""}" data-field="deposit" value="${dep ? formatNumber(dep) : ""}" placeholder="0" aria-label="Đặt cọc">
              </td>
              <td>
                <input type="text" inputmode="numeric" class="cell-input money-input" data-field="paid" value="${paid ? formatNumber(paid) : ""}" placeholder="0" aria-label="Đã thanh toán thêm">
              </td>
              <td class="remaining-cell ${remClass}" data-role="remaining">${remDisplay}</td>
              <td>
                <input type="date" class="cell-input deadline-input ${deadlineCls}" data-field="deadline" value="${escapeHtml(item.deadline || "")}" aria-label="Deadline">
              </td>
              <td>
                <textarea rows="1" class="cell-input cell-textarea" data-field="contact" placeholder="SĐT, shop, ghi chú...">${escapeHtml(item.contact || "")}</textarea>
              </td>
              <td class="col-actions no-print">
                <button type="button" class="icon-delete-btn" data-action="delete-item" title="Xóa dòng này" aria-label="Xóa dòng">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </td>
            </tr>
          `;
        });
      }
    });

    if (visibleCatCount === 0) {
      html = `
        <tr class="empty-state-row">
          <td colspan="12">
            Không tìm thấy hạng mục nào khớp với bộ lọc hiện tại.
          </td>
        </tr>
      `;
    }

    el.tbody.innerHTML = html;
    autoResizeAllTextareas(el.tbody);

    // Filter banner
    if (filtering) {
      el.filterStatusBar.hidden = false;
      el.filterStatusText.textContent = `Đang hiển thị ${visibleItemCount} hạng mục khớp bộ lọc`;
    } else {
      el.filterStatusBar.hidden = true;
    }

    renderTableFooter(filtering ? { est: fEst, act: fAct, dep: fDep, paid: fPaid, rem: fRem } : null);
    updateCollapseAllButtonLabel();
  }

  function renderTableFooter(filteredTotals) {
    const overall = computeOverallStats();
    let html = "";

    if (filteredTotals) {
      html += `
        <tr>
          <td colspan="4" class="tfoot-label">TỔNG PHẦN ĐANG LỌC</td>
          <td class="tfoot-money">${formatVnd(filteredTotals.est)}</td>
          <td class="tfoot-money">${formatVnd(filteredTotals.act)}</td>
          <td class="tfoot-money tfoot-deposit">${formatVnd(filteredTotals.dep)}</td>
          <td class="tfoot-money">${formatVnd(filteredTotals.paid)}</td>
          <td class="tfoot-money tfoot-remaining">${formatVnd(filteredTotals.rem)}</td>
          <td colspan="3"></td>
        </tr>
      `;
    }

    html += `
      <tr>
        <td colspan="4" class="tfoot-label">TỔNG CHI PHÍ TOÀN BỘ (${overall.totalItems} mục)</td>
        <td class="tfoot-money">${formatVnd(overall.totalEstimated)}</td>
        <td class="tfoot-money">${formatVnd(overall.totalActual)}</td>
        <td class="tfoot-money tfoot-deposit">${formatVnd(overall.totalDeposit)}</td>
        <td class="tfoot-money">${formatVnd(overall.totalPaid)}</td>
        <td class="tfoot-money tfoot-remaining">${formatVnd(overall.totalRemaining)}</td>
        <td colspan="3"></td>
      </tr>
    `;

    el.tfoot.innerHTML = html;
  }

  function updateCategoryRowSummaryInPlace(cat) {
    const t = computeCategoryTotals(cat);
    const progEl = el.tbody.querySelector(`[data-cat-progress="${CSS.escape(cat.id)}"]`);
    if (progEl) {
      progEl.textContent = `${t.done}/${t.total} xong`;
      progEl.classList.toggle("all-done", t.total > 0 && t.done === t.total);
    }
    const setSub = (attr, val) => {
      const cell = el.tbody.querySelector(`[${attr}="${CSS.escape(cat.id)}"]`);
      if (!cell) return;
      cell.textContent = val ? formatNumber(val) : "—";
      cell.classList.toggle("is-zero", val === 0);
    };
    setSub("data-cat-est", t.est);
    setSub("data-cat-act", t.act);
    setSub("data-cat-dep", t.dep);
    setSub("data-cat-paid", t.paid);
    setSub("data-cat-rem", t.rem);
  }

  function updateRowRemainingInPlace(tr, item) {
    const cell = tr.querySelector('[data-role="remaining"]');
    if (!cell) return;
    const dep = Number(item.deposit) || 0;
    const paid = Number(item.paid) || 0;
    const rem = calcItemRemaining(item);
    const baseCost = calcItemBaseCost(item);

    cell.classList.remove("has-balance", "is-settled", "is-empty");
    if (rem > 0) {
      cell.classList.add("has-balance");
      cell.textContent = formatNumber(rem);
    } else if (baseCost > 0 && dep + paid >= baseCost) {
      cell.classList.add("is-settled");
      cell.textContent = "0";
    } else {
      cell.classList.add("is-empty");
      cell.textContent = "—";
    }
  }

  function updateCollapseAllButtonLabel() {
    const allCollapsed = state.categories.length > 0 && collapsedCategories.size >= state.categories.length;
    el.toggleCollapseAllBtn.textContent = allCollapsed ? "Mở rộng tất cả" : "Thu gọn tất cả";
  }

  // ==================== TABLE EVENT HANDLERS ====================
  function findCatAndItem(catId, itemId) {
    const cat = state.categories.find((c) => c.id === catId);
    if (!cat) return { cat: null, item: null };
    const item = itemId ? cat.items.find((i) => i.id === itemId) : null;
    return { cat, item };
  }

  function refreshTotalsAfterEdit(cat) {
    updateCategoryRowSummaryInPlace(cat);
    updateKPIs();
    if (hasActiveFilter()) {
      // Recompute filtered totals without losing input focus
      let fEst = 0, fAct = 0, fDep = 0, fPaid = 0, fRem = 0;
      state.categories.forEach((c) => {
        c.items.forEach((it) => {
          if (itemMatchesFilter(it, c)) {
            fEst += Number(it.estimated) || 0;
            fAct += Number(it.actual) || 0;
            fDep += Number(it.deposit) || 0;
            fPaid += Number(it.paid) || 0;
            fRem += calcItemRemaining(it);
          }
        });
      });
      renderTableFooter({ est: fEst, act: fAct, dep: fDep, paid: fPaid, rem: fRem });
    } else {
      renderTableFooter(null);
    }
    saveState();
  }

  function bindTableEvents() {
    // Click actions (collapse, add item, delete item, delete category)
    el.tbody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;

      if (action === "toggle-cat") {
        const catId = btn.dataset.catId;
        if (collapsedCategories.has(catId)) collapsedCategories.delete(catId);
        else collapsedCategories.add(catId);
        renderChecklistTable();
        return;
      }

      if (action === "add-item") {
        const catId = btn.dataset.catId;
        const { cat } = findCatAndItem(catId);
        if (!cat) return;
        const newItem = {
          id: makeId("i"),
          name: "",
          status: "",
          assignee: "",
          estimated: 0,
          actual: 0,
          deposit: 0,
          paid: 0,
          deadline: "",
          contact: ""
        };
        cat.items.push(newItem);
        collapsedCategories.delete(catId);
        saveState();
        updateKPIs();
        renderChecklistTable();

        const newInput = el.tbody.querySelector(`tr[data-item-id="${CSS.escape(newItem.id)}"] .item-name-input`);
        if (newInput) {
          newInput.focus();
          newInput.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
        return;
      }

      if (action === "delete-item") {
        const tr = btn.closest("tr.item-row");
        if (!tr) return;
        const { cat, item } = findCatAndItem(tr.dataset.catId, tr.dataset.itemId);
        if (!cat || !item) return;

        undoSnapshot = deepClone(state);
        cat.items = cat.items.filter((i) => i.id !== item.id);
        saveState();
        updateKPIs();
        renderChecklistTable();
        showToast(`Đã xóa "${item.name || "mục trống"}"`, true);
        return;
      }

      if (action === "delete-cat") {
        const catId = btn.dataset.catId;
        const { cat } = findCatAndItem(catId);
        if (!cat) return;
        if (cat.items.length > 0 && !confirm(`Xóa toàn bộ nhóm "${cat.name}" (${cat.items.length} mục nhỏ)?`)) {
          return;
        }
        undoSnapshot = deepClone(state);
        state.categories = state.categories.filter((c) => c.id !== catId);
        collapsedCategories.delete(catId);
        saveState();
        populateFilterDropdowns();
        updateKPIs();
        renderChecklistTable();
        showToast(`Đã xóa nhóm "${cat.name}"`, true);
      }
    });

    // Money input focus: show clean raw number for fast editing
    el.tbody.addEventListener("focusin", (e) => {
      const target = e.target;
      if (!target.classList.contains("money-input")) return;
      const tr = target.closest("tr.item-row");
      if (!tr) return;
      const { item } = findCatAndItem(tr.dataset.catId, tr.dataset.itemId);
      if (!item) return;
      const val = Number(item[target.dataset.field]) || 0;
      target.value = val ? String(val) : "";
      target.select();
    });

    // Money input: Enter blurs to format cleanly like a spreadsheet
    el.tbody.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.classList.contains("money-input")) {
        e.target.blur();
      }
    });

    // Money input blur: format cleanly with dots
    el.tbody.addEventListener("focusout", (e) => {
      const target = e.target;
      if (!target.classList.contains("money-input")) return;
      const tr = target.closest("tr.item-row");
      if (!tr) return;
      const { cat, item } = findCatAndItem(tr.dataset.catId, tr.dataset.itemId);
      if (!cat || !item) return;
      const parsed = parseMoney(target.value);
      item[target.dataset.field] = parsed;
      target.value = parsed ? formatNumber(parsed) : "";
      if (target.dataset.field === "deposit") {
        target.classList.toggle("has-value", parsed > 0);
      }
      updateRowRemainingInPlace(tr, item);
      refreshTotalsAfterEdit(cat);
    });

    // Text & money live typing
    el.tbody.addEventListener("input", (e) => {
      const target = e.target;
      const field = target.dataset.field;
      if (!field) return;

      if (field === "cat-name") {
        const { cat } = findCatAndItem(target.dataset.catId);
        if (!cat) return;
        cat.name = target.value;
        populateFilterDropdowns();
        saveState();
        return;
      }

      const tr = target.closest("tr.item-row");
      if (!tr) return;
      const { cat, item } = findCatAndItem(tr.dataset.catId, tr.dataset.itemId);
      if (!cat || !item) return;

      if (field === "name" || field === "contact") {
        item[field] = target.value;
        if (target.tagName === "TEXTAREA") autoResizeTextarea(target);
        saveState();
      } else if (field === "estimated" || field === "actual" || field === "deposit" || field === "paid") {
        item[field] = parseMoney(target.value);
        if (field === "deposit") {
          target.classList.toggle("has-value", item[field] > 0);
        }
        updateRowRemainingInPlace(tr, item);
        refreshTotalsAfterEdit(cat);
      }
    });

    // Checkbox, selects, date change
    el.tbody.addEventListener("change", (e) => {
      const target = e.target;
      const field = target.dataset.field;
      if (!field) return;
      const tr = target.closest("tr.item-row");
      if (!tr) return;
      const { cat, item } = findCatAndItem(tr.dataset.catId, tr.dataset.itemId);
      if (!cat || !item) return;

      if (field === "done-check") {
        item.status = target.checked ? "done" : "";
        const statusSel = tr.querySelector('[data-field="status"]');
        if (statusSel) {
          statusSel.value = item.status;
          statusSel.className = `cell-select status-select ${getStatusClass(item.status)}`;
        }
        tr.classList.toggle("is-done", item.status === "done");
        const dateInput = tr.querySelector('[data-field="deadline"]');
        if (dateInput) {
          dateInput.className = `cell-input deadline-input ${getDeadlineState(item.deadline, item.status)}`;
        }
        refreshTotalsAfterEdit(cat);
        if (filters.status !== "all") renderChecklistTable();
        return;
      }

      if (field === "status") {
        item.status = target.value;
        target.className = `cell-select status-select ${getStatusClass(item.status)}`;
        const cb = tr.querySelector('[data-field="done-check"]');
        if (cb) cb.checked = item.status === "done";
        tr.classList.toggle("is-done", item.status === "done");
        const dateInput = tr.querySelector('[data-field="deadline"]');
        if (dateInput) {
          dateInput.className = `cell-input deadline-input ${getDeadlineState(item.deadline, item.status)}`;
        }
        refreshTotalsAfterEdit(cat);
        if (filters.status !== "all") renderChecklistTable();
        return;
      }

      if (field === "assignee") {
        item.assignee = target.value;
        target.className = `cell-select assignee-select ${getAssigneeClass(item.assignee)}`;
        saveState();
        if (filters.assignee !== "all") renderChecklistTable();
        return;
      }

      if (field === "deadline") {
        item.deadline = target.value;
        target.className = `cell-input deadline-input ${getDeadlineState(item.deadline, item.status)}`;
        saveState();
      }
    });
  }

  // ==================== RESOURCE TABS ====================
  function renderLinks(sectionKey, containerEl) {
    const links = state.resources[sectionKey].links || [];
    if (links.length === 0) {
      containerEl.innerHTML = `<p class="panel-desc" style="margin:0;">Chưa có đường dẫn nào. Nhấn <strong>+ Thêm link</strong> để lưu link Canva, Drive hoặc Pinterest.</p>`;
      return;
    }

    containerEl.innerHTML = links
      .map(
        (lnk) => `
        <div class="link-card" data-link-id="${escapeHtml(lnk.id)}" data-section="${escapeHtml(sectionKey)}">
          <div class="link-card-main">
            <a class="link-card-title" href="${escapeHtml(sanitizeUrl(lnk.url))}" target="_blank" rel="noopener noreferrer">
              <span>${escapeHtml(lnk.title)}</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
            <p class="link-card-url">${escapeHtml(lnk.url)}</p>
            ${lnk.note ? `<p class="link-card-note">${escapeHtml(lnk.note)}</p>` : ""}
          </div>
          <button type="button" class="icon-delete-btn" data-delete-link="${escapeHtml(lnk.id)}" data-section="${escapeHtml(sectionKey)}" title="Xóa link" aria-label="Xóa link" style="opacity:0.7;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      `
      )
      .join("");
  }

  function renderMoodboardTab() {
    renderLinks("moodboard", el.moodboardLinks);
    const palette = state.resources.moodboard.palette || [];
    el.paletteList.innerHTML = palette
      .map(
        (hex, idx) => `
        <div class="swatch-item">
          <input type="color" class="swatch-picker" data-swatch-idx="${idx}" value="${escapeHtml(hex)}" aria-label="Chọn màu ${idx + 1}">
          <span class="swatch-hex">${escapeHtml(hex)}</span>
          <button type="button" class="swatch-remove" data-remove-swatch="${idx}" title="Xóa màu" aria-label="Xóa màu">✕</button>
        </div>
      `
      )
      .join("");
    el.moodboardNotes.value = state.resources.moodboard.notes || "";
  }

  function renderPhotoNotesTab() {
    renderLinks("photoNotes", el.photoNotesLinks);
    const items = state.resources.photoNotes.items || [];
    if (items.length === 0) {
      el.photoNotesTbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--ink-muted);padding:18px;">Chưa có ghi chú ảnh nào. Nhấn <strong>+ Thêm mã ảnh</strong> để bắt đầu.</td></tr>`;
    } else {
      el.photoNotesTbody.innerHTML = items
        .map(
          (row) => `
          <tr data-photo-id="${escapeHtml(row.id)}">
            <td style="text-align:center;">
              <input type="checkbox" class="row-checkbox" data-photo-field="done" ${row.done ? "checked" : ""}>
            </td>
            <td><input type="text" class="cell-input" data-photo-field="code" value="${escapeHtml(row.code)}" placeholder="Mã file ảnh..."></td>
            <td><input type="text" class="cell-input" data-photo-field="usage" value="${escapeHtml(row.usage)}" placeholder="Ảnh phóng / Để bàn / Album..."></td>
            <td><textarea rows="1" class="cell-input cell-textarea" data-photo-field="note" placeholder="Yêu cầu chỉnh sửa gửi studio...">${escapeHtml(row.note)}</textarea></td>
            <td style="text-align:center;">
              <button type="button" class="icon-delete-btn" data-delete-photo="${escapeHtml(row.id)}" title="Xóa" style="opacity:0.7;">✕</button>
            </td>
          </tr>
        `
        )
        .join("");
    }
    el.photoGeneralNotes.value = state.resources.photoNotes.notes || "";
    autoResizeAllTextareas(el.photoNotesTbody);
  }

  function renderWeddingVideoTab() {
    renderLinks("weddingVideo", el.weddingVideoLinks);
    const songs = state.resources.weddingVideo.songs || [];
    if (songs.length === 0) {
      el.songsTbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--ink-muted);padding:18px;">Chưa có bài hát nào. Nhấn <strong>+ Thêm bài hát</strong>.</td></tr>`;
    } else {
      el.songsTbody.innerHTML = songs
        .map(
          (row) => `
          <tr data-song-id="${escapeHtml(row.id)}">
            <td><input type="text" class="cell-input" data-song-field="moment" value="${escapeHtml(row.moment)}" placeholder="Khoảnh khắc..."></td>
            <td><input type="text" class="cell-input" data-song-field="song" value="${escapeHtml(row.song)}" placeholder="Tên bài hát - Ca sĩ..."></td>
            <td>
              <div class="song-url-wrap">
                <input type="text" class="cell-input" data-song-field="url" value="${escapeHtml(row.url)}" placeholder="https://youtube.com/...">
                ${row.url ? `<a class="song-open-link" href="${escapeHtml(sanitizeUrl(row.url))}" target="_blank" rel="noopener noreferrer" title="Mở nhạc">Mở</a>` : ""}
              </div>
            </td>
            <td style="text-align:center;">
              <button type="button" class="icon-delete-btn" data-delete-song="${escapeHtml(row.id)}" title="Xóa" style="opacity:0.7;">✕</button>
            </td>
          </tr>
        `
        )
        .join("");
    }
    el.videoGeneralNotes.value = state.resources.weddingVideo.notes || "";
  }

  function bindResourceEvents() {
    // Delete any resource link
    document.addEventListener("click", (e) => {
      const delLinkBtn = e.target.closest("[data-delete-link]");
      if (delLinkBtn) {
        const section = delLinkBtn.dataset.section;
        const id = delLinkBtn.dataset.deleteLink;
        state.resources[section].links = (state.resources[section].links || []).filter((l) => l.id !== id);
        saveState();
        renderAllResources();
        showToast("Đã xóa đường dẫn");
        return;
      }

      const addLinkBtn = e.target.closest(".add-resource-link-btn");
      if (addLinkBtn) {
        el.linkSectionInput.value = addLinkBtn.dataset.section;
        el.linkTitleInput.value = "";
        el.linkUrlInput.value = "";
        el.linkNoteInput.value = "";
        openModal(el.modalLink);
        setTimeout(() => el.linkTitleInput.focus(), 50);
      }
    });

    // Save link modal
    el.linkForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const section = el.linkSectionInput.value;
      const title = el.linkTitleInput.value.trim();
      const url = el.linkUrlInput.value.trim();
      const note = el.linkNoteInput.value.trim();
      if (!section || !title || !url) return;

      state.resources[section].links.push({
        id: makeId("lnk"),
        title,
        url,
        note
      });
      saveState();
      renderAllResources();
      closeModal(el.modalLink);
      showToast("Đã thêm đường dẫn mới");
    });

    // Palette swatch edit / add / remove
    el.paletteList.addEventListener("input", (e) => {
      if (e.target.classList.contains("swatch-picker")) {
        const idx = Number(e.target.dataset.swatchIdx);
        state.resources.moodboard.palette[idx] = e.target.value;
        const hexSpan = e.target.parentElement.querySelector(".swatch-hex");
        if (hexSpan) hexSpan.textContent = e.target.value;
        saveState();
      }
    });

    el.paletteList.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-remove-swatch]");
      if (!rm) return;
      const idx = Number(rm.dataset.removeSwatch);
      state.resources.moodboard.palette.splice(idx, 1);
      saveState();
      renderMoodboardTab();
    });

    el.addSwatchBtn.addEventListener("click", () => {
      state.resources.moodboard.palette.push("#E2C6B8");
      saveState();
      renderMoodboardTab();
    });

    el.moodboardNotes.addEventListener("input", () => {
      state.resources.moodboard.notes = el.moodboardNotes.value;
      saveState();
    });

    // Photo notes table
    el.addPhotoNoteBtn.addEventListener("click", () => {
      state.resources.photoNotes.items.push({
        id: makeId("pn"),
        code: "",
        usage: "",
        note: "",
        done: false
      });
      saveState();
      renderPhotoNotesTab();
      const lastInput = el.photoNotesTbody.querySelector("tr:last-child input[data-photo-field='code']");
      if (lastInput) lastInput.focus();
    });

    el.photoNotesTbody.addEventListener("input", (e) => {
      const field = e.target.dataset.photoField;
      if (!field || field === "done") return;
      const tr = e.target.closest("tr[data-photo-id]");
      if (!tr) return;
      const row = state.resources.photoNotes.items.find((r) => r.id === tr.dataset.photoId);
      if (!row) return;
      row[field] = e.target.value;
      if (e.target.tagName === "TEXTAREA") autoResizeTextarea(e.target);
      saveState();
    });

    el.photoNotesTbody.addEventListener("change", (e) => {
      if (e.target.dataset.photoField !== "done") return;
      const tr = e.target.closest("tr[data-photo-id]");
      if (!tr) return;
      const row = state.resources.photoNotes.items.find((r) => r.id === tr.dataset.photoId);
      if (!row) return;
      row.done = e.target.checked;
      saveState();
    });

    el.photoNotesTbody.addEventListener("click", (e) => {
      const del = e.target.closest("[data-delete-photo]");
      if (!del) return;
      state.resources.photoNotes.items = state.resources.photoNotes.items.filter((r) => r.id !== del.dataset.deletePhoto);
      saveState();
      renderPhotoNotesTab();
    });

    el.photoGeneralNotes.addEventListener("input", () => {
      state.resources.photoNotes.notes = el.photoGeneralNotes.value;
      saveState();
    });

    // Songs table
    el.addSongBtn.addEventListener("click", () => {
      state.resources.weddingVideo.songs.push({
        id: makeId("sg"),
        moment: "",
        song: "",
        url: ""
      });
      saveState();
      renderWeddingVideoTab();
      const lastInput = el.songsTbody.querySelector("tr:last-child input[data-song-field='moment']");
      if (lastInput) lastInput.focus();
    });

    el.songsTbody.addEventListener("input", (e) => {
      const field = e.target.dataset.songField;
      if (!field) return;
      const tr = e.target.closest("tr[data-song-id]");
      if (!tr) return;
      const row = state.resources.weddingVideo.songs.find((r) => r.id === tr.dataset.songId);
      if (!row) return;
      row[field] = e.target.value;
      saveState();
    });

    el.songsTbody.addEventListener("focusout", (e) => {
      if (e.target.dataset.songField === "url") {
        renderWeddingVideoTab();
      }
    });

    el.songsTbody.addEventListener("click", (e) => {
      const del = e.target.closest("[data-delete-song]");
      if (!del) return;
      state.resources.weddingVideo.songs = state.resources.weddingVideo.songs.filter((r) => r.id !== del.dataset.deleteSong);
      saveState();
      renderWeddingVideoTab();
    });

    el.videoGeneralNotes.addEventListener("input", () => {
      state.resources.weddingVideo.notes = el.videoGeneralNotes.value;
      saveState();
    });
  }

  function renderAllResources() {
    renderMoodboardTab();
    renderPhotoNotesTab();
    renderWeddingVideoTab();
  }

  // ==================== EXPORT / IMPORT / SYNC ====================
  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function dateStamp() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function csvEscape(val) {
    const str = String(val ?? "");
    if (/[",\r\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  }

  function openSyncModal() {
    const url = getCloudUrl();
    el.gsheetUrlInput.value = url;
    if (url) {
      setGsheetModalStatus(`Đang kết nối Google Sheet (phiên bản đồng bộ v${cloudVersion})`, "ok");
    } else {
      setGsheetModalStatus("Chưa kết nối Google Sheet — dữ liệu hiện chỉ lưu trên trình duyệt này.");
    }
    openModal(el.modalSync);
  }

  function bindSyncEvents() {
    el.openSyncBtn.addEventListener("click", openSyncModal);
    el.cloudSyncPill.addEventListener("click", openSyncModal);
    el.syncNowBtn.addEventListener("click", () => pullFromGoogleSheet({ silent: false }));

    el.gsheetConnectBtn.addEventListener("click", async () => {
      const url = el.gsheetUrlInput.value.trim();
      if (!url || !/^https:\/\/script\.google\.com\//i.test(url)) {
        setGsheetModalStatus("Link chưa đúng định dạng Google Apps Script (phải bắt đầu bằng https://script.google.com/...).", "err");
        return;
      }
      setCloudUrlOverride(url);
      saveCloudVersion(0);
      setGsheetModalStatus("Đang kiểm tra kết nối Google Sheet...");
      const res = await pullFromGoogleSheet({ silent: false, forceReplace: true });
      if (res.ok) {
        setGsheetModalStatus("Kết nối & đồng bộ Google Sheet thành công!", "ok");
        startCloudAutoRefresh();
      } else {
        setGsheetModalStatus("Không kết nối được. Hãy kiểm tra quyền Web App là 'Bất kỳ ai (Anyone)'.", "err");
      }
    });

    el.gsheetPullBtn.addEventListener("click", async () => {
      if (!getCloudUrl()) {
        setGsheetModalStatus("Hãy nhập link Google Apps Script và bấm Lưu & Kết nối trước.", "err");
        return;
      }
      setGsheetModalStatus("Đang tải từ Google Sheet...");
      const res = await pullFromGoogleSheet({ silent: false, forceReplace: true });
      setGsheetModalStatus(
        res.ok ? `Đã tải bản mới nhất (v${cloudVersion}) từ Google Sheet.` : "Tải thất bại, kiểm tra lại kết nối.",
        res.ok ? "ok" : "err"
      );
    });

    el.gsheetPushBtn.addEventListener("click", async () => {
      if (!getCloudUrl()) {
        setGsheetModalStatus("Hãy nhập link Google Apps Script và bấm Lưu & Kết nối trước.", "err");
        return;
      }
      setGsheetModalStatus("Đang đẩy dữ liệu máy này lên Google Sheet...");
      const res = await pushToGoogleSheet(true, { silent: false, notifySuccess: true });
      setGsheetModalStatus(
        res.ok ? `Đã lưu bản v${cloudVersion} lên Google Sheet!` : "Đẩy dữ liệu thất bại, kiểm tra lại link.",
        res.ok ? "ok" : "err"
      );
    });

    el.gsheetDisconnectBtn.addEventListener("click", () => {
      setCloudUrlOverride("");
      saveCloudVersion(0);
      el.gsheetUrlInput.value = "";
      setCloudPill("is-local", "Lưu trên máy");
      setGsheetModalStatus("Đã ngắt kết nối Google Sheet. Dữ liệu vẫn được giữ trên máy này.");
      showToast("Đã ngắt kết nối Google Sheet");
    });

    // Tự đồng bộ khi quay lại tab trình duyệt
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !el.appShell.hidden && getCloudUrl() && !cloudDirty) {
        pullFromGoogleSheet({ silent: true });
      }
    });

    el.exportJsonBtn.addEventListener("click", () => {
      const json = JSON.stringify(state, null, 2);
      downloadFile(`checklist-dam-cuoi-${dateStamp()}.json`, json, "application/json;charset=utf-8");
      showToast("Đã tải file sao lưu (.json)");
    });

    el.importJsonInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !Array.isArray(parsed.categories)) {
            throw new Error("Cấu trúc file không hợp lệ");
          }
          const fallback = deepClone(window.DEFAULT_WEDDING_DATA);
          state = normalizeState(parsed, fallback);
          saveState();
          renderAll();
          closeModal(el.modalSync);
          showToast("Đã khôi phục dữ liệu thành công!");
        } catch (err) {
          alert("File không hợp lệ. Vui lòng chọn đúng file .json đã xuất từ trang này.");
        } finally {
          el.importJsonInput.value = "";
        }
      };
      reader.readAsText(file);
    });

    el.exportCsvBtn.addEventListener("click", () => {
      const headers = [
        "STT",
        "Hạng mục lớn",
        "Hạng mục nhỏ",
        "Tình trạng",
        "Người thực hiện",
        "Dự kiến chi",
        "Thực chi",
        "Đặt cọc",
        "Đã thanh toán thêm",
        "Còn phải trả",
        "Deadline",
        "Liên hệ / Ghi chú"
      ];
      const rows = [headers.map(csvEscape).join(",")];
      const totals = computeOverallStats();

      state.categories.forEach((cat, idx) => {
        cat.items.forEach((item, subIdx) => {
          const row = [
            `${idx + 1}.${subIdx + 1}`,
            cat.name,
            item.name,
            getStatusLabel(item.status),
            item.assignee || "",
            Number(item.estimated) || 0,
            Number(item.actual) || 0,
            Number(item.deposit) || 0,
            Number(item.paid) || 0,
            calcItemRemaining(item),
            item.deadline || "",
            item.contact || ""
          ];
          rows.push(row.map(csvEscape).join(","));
        });
      });

      rows.push(
        [
          "",
          "TỔNG CỘNG",
          "",
          "",
          "",
          totals.totalEstimated,
          totals.totalActual,
          totals.totalDeposit,
          totals.totalPaid,
          totals.totalRemaining,
          "",
          ""
        ]
          .map(csvEscape)
          .join(",")
      );

      // Thêm dòng tổng kết ngân sách vào cuối file Excel
      const curFunds = Number(state.budget?.currentFunds) || 0;
      const expGifts = Number(state.budget?.expectedGifts) || 0;
      rows.push("");
      rows.push(["", "TIỀN ĐANG CÓ (VỐN BAN ĐẦU TRƯỚC CƯỚI)", "", "", "", curFunds].map(csvEscape).join(","));
      rows.push(["", "TIỀN MẶT HIỆN CÒN (VỐN BAN ĐẦU - ĐÃ CỌC - ĐÃ TT)", "", "", "", curFunds - totals.totalOut].map(csvEscape).join(","));
      rows.push(["", "CÂN ĐỐI VỐN BAN ĐẦU (BAN ĐẦU - TỔNG CHI)", "", "", "", curFunds - totals.totalEffectiveCost].map(csvEscape).join(","));
      rows.push(["", "TIỀN MỪNG DỰ TÍNH (THU TRONG TIỆC)", "", "", "", expGifts].map(csvEscape).join(","));
      rows.push(["", "THAM KHẢO SAU CƯỚI (BAN ĐẦU + TIỀN MỪNG - TỔNG CHI)", "", "", "", curFunds + expGifts - totals.totalEffectiveCost].map(csvEscape).join(","));

      // UTF-8 BOM so Microsoft Excel displays Vietnamese accents properly
      const csvContent = "\uFEFF" + rows.join("\r\n");
      downloadFile(`checklist-dam-cuoi-${dateStamp()}.csv`, csvContent, "text/csv;charset=utf-8");
      showToast("Đã xuất bảng Excel (.csv)");
    });

    el.exportDataJsBtn.addEventListener("click", () => {
      const exportConfig = Object.assign({}, CONFIG, {
        googleSheetUrl: getCloudUrl()
      });
      const content =
`/**
 * Dữ liệu Checklist Đám Cưới (xuất ngày ${dateStamp()})
 * Thay thế file data.js trong repository GitHub để lưu làm dữ liệu mặc định.
 */

window.WEDDING_CONFIG = ${JSON.stringify(exportConfig, null, 2)};

window.DEFAULT_WEDDING_DATA = ${JSON.stringify(state, null, 2)};
`;
      downloadFile("data.js", content, "application/javascript;charset=utf-8");
      showToast("Đã tải file data.js mới — sẵn sàng đẩy lên GitHub!");
    });

    el.resetDataBtn.addEventListener("click", () => {
      if (!confirm("Bạn có chắc muốn xóa toàn bộ chỉnh sửa trên máy này và khôi phục về danh sách mẫu ban đầu không?")) {
        return;
      }
      localStorage.removeItem(CONFIG.storageKey);
      state = deepClone(window.DEFAULT_WEDDING_DATA);
      collapsedCategories.clear();
      renderAll();
      closeModal(el.modalSync);
      showToast("Đã khôi phục dữ liệu mẫu ban đầu");
    });
  }

  // ==================== MODALS, TABS, HEADER CONTROLS ====================
  function openModal(modalEl) {
    modalEl.hidden = false;
  }

  function closeModal(modalEl) {
    modalEl.hidden = true;
  }

  function bindGlobalEvents() {
    // Editable title & subtitle
    el.editableTitle.addEventListener("blur", () => {
      const text = el.editableTitle.textContent.trim() || "Checklist Đám Cưới";
      state.meta.title = text;
      el.editableTitle.textContent = text;
      document.title = text;
      el.lockTitle.textContent = text;
      saveState();
    });

    el.editableTitle.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        el.editableTitle.blur();
      }
    });

    el.editableSubtitle.addEventListener("blur", () => {
      state.meta.subtitle = el.editableSubtitle.textContent.trim();
      saveState();
    });

    el.editableSubtitle.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        el.editableSubtitle.blur();
      }
    });

    el.weddingDateInput.addEventListener("change", () => {
      state.meta.weddingDate = el.weddingDateInput.value;
      updateCountdown();
      saveState();
    });

    // Budget planner inputs (Tiền đang có & Tiền mừng dự tính)
    const bindBudgetMoneyInput = (inputEl, key) => {
      inputEl.addEventListener("focus", () => {
        const val = Number(state.budget?.[key]) || 0;
        inputEl.value = val ? String(val) : "";
        inputEl.select();
      });
      inputEl.addEventListener("input", () => {
        if (!state.budget) state.budget = { currentFunds: 0, expectedGifts: 0 };
        state.budget[key] = parseMoney(inputEl.value);
        updateBudgetPanel(computeOverallStats());
        saveState();
      });
      inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter") inputEl.blur();
      });
      inputEl.addEventListener("blur", () => {
        const parsed = parseMoney(inputEl.value);
        if (!state.budget) state.budget = { currentFunds: 0, expectedGifts: 0 };
        state.budget[key] = parsed;
        inputEl.value = parsed ? formatNumber(parsed) : "";
        updateBudgetPanel(computeOverallStats());
        saveState();
      });
    };

    bindBudgetMoneyInput(el.currentFundsInput, "currentFunds");
    bindBudgetMoneyInput(el.expectedGiftsInput, "expectedGifts");

    el.printBtn.addEventListener("click", () => window.print());

    // Tabs
    el.tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.tab;
        el.tabButtons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });
        el.tabPanels.forEach((panel) => {
          const isMatch = panel.id === `tab-${target}`;
          panel.hidden = !isMatch;
          panel.classList.toggle("active", isMatch);
          if (isMatch) autoResizeAllTextareas(panel);
        });
      });
    });

    // Tự co giãn lại chiều cao các ô nhiều dòng khi đổi kích thước cửa sổ hoặc font tải xong
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => autoResizeAllTextareas(document), 120);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => autoResizeAllTextareas(document));
    }

    // Filters
    el.searchInput.addEventListener("input", () => {
      filters.search = el.searchInput.value;
      renderChecklistTable();
    });

    el.filterCategory.addEventListener("change", () => {
      filters.category = el.filterCategory.value;
      renderChecklistTable();
    });

    el.filterStatus.addEventListener("change", () => {
      filters.status = el.filterStatus.value;
      renderChecklistTable();
    });

    el.filterAssignee.addEventListener("change", () => {
      filters.assignee = el.filterAssignee.value;
      renderChecklistTable();
    });

    el.filterPayment.addEventListener("change", () => {
      filters.payment = el.filterPayment.value;
      renderChecklistTable();
    });

    el.clearFiltersBtn.addEventListener("click", () => {
      filters = { search: "", category: "all", status: "all", assignee: "all", payment: "all" };
      el.searchInput.value = "";
      el.filterCategory.value = "all";
      el.filterStatus.value = "all";
      el.filterAssignee.value = "all";
      el.filterPayment.value = "all";
      renderChecklistTable();
    });

    // Collapse / Expand all
    el.toggleCollapseAllBtn.addEventListener("click", () => {
      if (collapsedCategories.size >= state.categories.length) {
        collapsedCategories.clear();
      } else {
        state.categories.forEach((c) => collapsedCategories.add(c.id));
      }
      renderChecklistTable();
    });

    // Add Category Modal
    el.addCategoryBtn.addEventListener("click", () => {
      el.newCategoryName.value = "";
      el.newCategoryFirstItem.value = "";
      openModal(el.modalCategory);
      setTimeout(() => el.newCategoryName.focus(), 50);
    });

    el.categoryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = el.newCategoryName.value.trim();
      const firstItemName = el.newCategoryFirstItem.value.trim();
      if (!name) return;

      const newCat = {
        id: makeId("cat"),
        name,
        items: firstItemName
          ? [
              {
                id: makeId("i"),
                name: firstItemName,
                status: "",
                assignee: "",
                estimated: 0,
                actual: 0,
                deposit: 0,
                paid: 0,
                deadline: "",
                contact: ""
              }
            ]
          : []
      };

      state.categories.push(newCat);
      saveState();
      populateFilterDropdowns();
      updateKPIs();
      renderChecklistTable();
      closeModal(el.modalCategory);
      showToast(`Đã thêm nhóm "${name}"`);

      const catRow = el.tbody.querySelector(`tr.cat-row[data-cat-id="${CSS.escape(newCat.id)}"]`);
      if (catRow) catRow.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    // Close modals by button, backdrop, or Escape
    document.addEventListener("click", (e) => {
      const closeBtn = e.target.closest("[data-close-modal]");
      if (closeBtn) {
        const targetModal = document.getElementById(closeBtn.dataset.closeModal);
        if (targetModal) closeModal(targetModal);
        return;
      }
      if (e.target.classList.contains("modal-backdrop")) {
        closeModal(e.target);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop:not([hidden])").forEach(closeModal);
      }
    });

    // Undo toast
    el.toastUndoBtn.addEventListener("click", () => {
      if (!undoSnapshot) return;
      state = undoSnapshot;
      undoSnapshot = null;
      el.toast.hidden = true;
      saveState();
      renderAll();
      showToast("Đã hoàn tác thao tác vừa rồi");
    });
  }

  // ==================== MASTER RENDER & BOOT ====================
  function renderAll() {
    renderHeader();
    renderBudgetInputs();
    populateFilterDropdowns();
    updateKPIs();
    renderChecklistTable();
    renderAllResources();
  }

  bindTableEvents();
  bindResourceEvents();
  bindSyncEvents();
  bindGlobalEvents();
  initAuth();
})();
