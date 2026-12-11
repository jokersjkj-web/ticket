import { api, getToken, setToken } from "./api.js?v=20261211b";
import { PixelRpgGame } from "./pixel-rpg.js?v=20261209d";
import { CatBakeryGame } from "./cat-bakery.js?v=20261211b";

const PRESET_UNITS = ["个", "平米", "卷", "件", "箱", "套", "米", "公斤"];

const state = {
    user: null,
    activeTab: "home",
    summary: null,
    invoices: [],
    activeUsageInvoice: null,
    filterTimer: null,
    pendingImageFile: null,
    removeExistingImage: false,
    editingHasExistingImage: false,
    editorPreviewUrl: "",
    viewerObjectUrl: "",
    rpgGame: null,
    rpgLoaded: false,
    bakeryGame: null,
    bakeryLoaded: false
};

const els = {
    authView: document.getElementById("auth-view"),
    appView: document.getElementById("app-view"),
    loginForm: document.getElementById("login-form"),
    registerForm: document.getElementById("register-form"),
    pageHome: document.getElementById("page-home"),
    pageTools: document.getElementById("page-tools"),
    pageProfile: document.getElementById("page-profile"),
    toolsHub: document.getElementById("tools-hub"),
    rpgStage: document.getElementById("rpg-stage"),
    rpgCardProgress: document.getElementById("rpg-card-progress"),
    bakeryStage: document.getElementById("bakery-stage"),
    bakeryCardProgress: document.getElementById("bakery-card-progress"),
    profileAvatar: document.getElementById("profile-avatar"),
    profileDisplayName: document.getElementById("profile-display-name"),
    profileUsername: document.getElementById("profile-username"),
    profileCreatedAt: document.getElementById("profile-created-at"),
    profileBioPreview: document.getElementById("profile-bio-preview"),
    profileStatCount: document.getElementById("profile-stat-count"),
    profileStatRemaining: document.getElementById("profile-stat-remaining"),
    profileForm: document.getElementById("profile-form"),
    passwordForm: document.getElementById("password-form"),
    btnSaveProfile: document.getElementById("btn-save-profile"),
    btnChangePassword: document.getElementById("btn-change-password"),
    invoiceList: document.getElementById("invoice-list"),
    filterKeyword: document.getElementById("filter-keyword"),
    filterStatus: document.getElementById("filter-status"),
    invoiceModal: document.getElementById("invoice-modal"),
    invoiceModalTitle: document.getElementById("invoice-modal-title"),
    invoiceForm: document.getElementById("invoice-form"),
    unitSelect: document.getElementById("invoice-unit-select"),
    unitCustomWrap: document.getElementById("invoice-unit-custom-wrap"),
    unitCustomInput: document.getElementById("invoice-unit-custom"),
    usageModal: document.getElementById("usage-modal"),
    usageForm: document.getElementById("usage-form"),
    usageInvoiceTitle: document.getElementById("usage-invoice-title"),
    usageTotal: document.getElementById("usage-total"),
    usageUsed: document.getElementById("usage-used"),
    usageRemaining: document.getElementById("usage-remaining"),
    usageProgressBar: document.getElementById("usage-progress-bar"),
    usageLogList: document.getElementById("usage-log-list"),
    btnSubmitUse: document.getElementById("btn-submit-use"),
    btnFillHalf: document.getElementById("btn-fill-half"),
    btnFillAll: document.getElementById("btn-fill-all"),
    btnResetUsage: document.getElementById("btn-reset-usage"),
    btnSaveInvoice: document.getElementById("btn-save-invoice"),
    imageInput: document.getElementById("invoice-image-input"),
    imageEmpty: document.getElementById("invoice-image-empty"),
    imagePreviewWrap: document.getElementById("invoice-image-preview-wrap"),
    imagePreview: document.getElementById("invoice-image-preview"),
    imageName: document.getElementById("invoice-image-name"),
    imageViewerModal: document.getElementById("image-viewer-modal"),
    imageViewerTitle: document.getElementById("image-viewer-title"),
    imageViewerImg: document.getElementById("image-viewer-img"),
    imageViewerDownload: document.getElementById("image-viewer-download")
};

function fmtQty(val) {
    const num = Number(val || 0);
    return num.toLocaleString("zh-CN", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function escapeHtml(str) {
    return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function toast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const node = document.createElement("div");
    node.className = `toast ${type}`;
    node.textContent = message;
    container.appendChild(node);
    setTimeout(() => node.remove(), 2600);
}

function statusBadge(status) {
    if (status === "USED") return `<span class="pill pill-used">已用完</span>`;
    if (status === "PARTIAL") return `<span class="pill pill-partial">部分使用</span>`;
    return `<span class="pill pill-unused">未使用</span>`;
}

function showAuthView() {
    state.user = null;
    state.rpgLoaded = false;
    state.bakeryLoaded = false;
    state.rpgGame?.pause();
    els.rpgStage.classList.add("hidden");
    els.bakeryStage.classList.add("hidden");
    els.toolsHub.classList.remove("hidden");
    els.appView.classList.add("hidden");
    els.authView.classList.remove("hidden");
}

function showAppView(user) {
    state.user = user;
    renderProfile(user);
    els.authView.classList.add("hidden");
    els.appView.classList.remove("hidden");
    switchTab(state.activeTab || "home");
    ensureRpgLoaded();
    ensureBakeryLoaded();
}

function ensureBakeryLoaded() {
    if (!state.bakeryGame) {
        state.bakeryGame = new CatBakeryGame(els.bakeryStage, {
            onToast: (msg, type) => toast(msg, type),
            onSummaryChange: info => {
                if (els.bakeryCardProgress) {
                    els.bakeryCardProgress.textContent = `第 ${info.day} 天 · 💰 ${info.coins} · 升级 ${info.upgrades}/${info.totalUpgrades}`;
                }
            }
        });
    }
    if (!state.bakeryLoaded) {
        state.bakeryLoaded = true;
        state.bakeryGame.loadFromCloud();
    }
}

function ensureRpgLoaded() {
    if (!state.rpgGame) {
        state.rpgGame = new PixelRpgGame(els.rpgStage, {
            onBossKey: () => {
                els.rpgStage.classList.add("hidden");
                els.toolsHub.classList.remove("hidden");
                switchTab("home");
            },
            onToast: (msg, type) => toast(msg, type),
            onSummaryChange: info => {
                if (els.rpgCardProgress) {
                    els.rpgCardProgress.textContent = `${info.actLabel} · 结局 ${info.endings}/${info.totalEndings}`;
                }
            }
        });
    }
    if (!state.rpgLoaded) {
        state.rpgLoaded = true;
        state.rpgGame.loadFromCloud();
    }
}

function switchTab(tab) {
    state.activeTab = tab;
    if (tab !== "tools") {
        state.rpgGame?.pause();
        state.bakeryGame?.pause();
    }
    document.querySelectorAll("[data-nav]").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.nav === tab);
    });
    els.pageHome.classList.toggle("hidden", tab !== "home");
    els.pageTools.classList.toggle("hidden", tab !== "tools");
    els.pageProfile.classList.toggle("hidden", tab !== "profile");
}

function renderProfile(user) {
    if (!user) return;
    const displayName = user.nickname || user.username || "用户";
    els.profileAvatar.textContent = displayName.trim().slice(0, 1).toUpperCase();
    els.profileDisplayName.textContent = displayName;
    els.profileUsername.textContent = user.username || "-";
    els.profileCreatedAt.textContent = user.createdAt ? `注册于 ${user.createdAt}` : "";
    els.profileBioPreview.textContent = user.bio || "暂未填写个人简介";

    els.profileForm.elements.nickname.value = user.nickname || "";
    els.profileForm.elements.phone.value = user.phone || "";
    els.profileForm.elements.email.value = user.email || "";
    els.profileForm.elements.bio.value = user.bio || "";
}

function openModal(el) {
    el.classList.remove("hidden");
}

function closeModal(el) {
    el.classList.add("hidden");
    if (el === els.invoiceModal) {
        clearEditorPreviewUrl();
    } else if (el === els.imageViewerModal && state.viewerObjectUrl) {
        URL.revokeObjectURL(state.viewerObjectUrl);
        state.viewerObjectUrl = "";
        els.imageViewerImg.src = "";
    }
}

function clearEditorPreviewUrl() {
    if (state.editorPreviewUrl) {
        URL.revokeObjectURL(state.editorPreviewUrl);
        state.editorPreviewUrl = "";
    }
}

function showEditorImagePreview(url, label) {
    els.imagePreview.src = url;
    els.imageName.textContent = label;
    els.imageEmpty.classList.add("hidden");
    els.imagePreviewWrap.classList.remove("hidden");
}

function resetEditorImageUI() {
    clearEditorPreviewUrl();
    els.imageInput.value = "";
    els.imagePreview.src = "";
    els.imageName.textContent = "";
    els.imagePreviewWrap.classList.add("hidden");
    els.imageEmpty.classList.remove("hidden");
}

async function compressImageIfNeeded(file) {
    if (file.type === "image/gif" || file.size <= 600 * 1024) {
        return file;
    }
    const bitmapUrl = URL.createObjectURL(file);
    try {
        const img = await new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = reject;
            image.src = bitmapUrl;
        });
        const maxSide = 1600;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
            const ratio = Math.min(maxSide / width, maxSide / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.82));
        if (!blob || blob.size >= file.size) {
            return file;
        }
        const baseName = file.name.replace(/\.[^.]+$/, "");
        return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
    } catch {
        return file;
    } finally {
        URL.revokeObjectURL(bitmapUrl);
    }
}

function renderSummary(summary) {
    state.summary = summary;
    const total = Number(summary.totalQuantity || 0);
    const used = Number(summary.usedQuantity || 0);
    const rate = total > 0 ? Math.round((used / total) * 100) : 0;

    document.getElementById("stat-total-qty").textContent = fmtQty(summary.totalQuantity);
    document.getElementById("stat-total-count").textContent = `共 ${summary.totalCount} 条发票记录`;
    document.getElementById("stat-remaining-qty").textContent = fmtQty(summary.remainingQuantity);
    document.getElementById("stat-used-qty").textContent = fmtQty(summary.usedQuantity);
    document.getElementById("stat-usage-rate").textContent = `已出比例 ${rate}%`;
    document.getElementById("stat-unused-count").textContent = summary.unusedCount;
    document.getElementById("stat-partial-count").textContent = summary.partialCount;
    document.getElementById("stat-used-count").textContent = summary.usedCount;

    els.profileStatCount.textContent = summary.totalCount;
    els.profileStatRemaining.textContent = fmtQty(summary.remainingQuantity);
}

function renderInvoices(items) {
    state.invoices = items;
    if (!items.length) {
        els.invoiceList.innerHTML = `
            <div class="empty-state">
                <p>暂无符合条件的发票记录</p>
                <button type="button" class="btn btn-primary" id="btn-empty-create">+ 录入第一条记录</button>
            </div>
        `;
        document.getElementById("btn-empty-create")?.addEventListener("click", () => openInvoiceEditor(null));
        return;
    }

    els.invoiceList.innerHTML = items.map(inv => {
        const total = Number(inv.totalQuantity || 0);
        const used = Number(inv.usedQuantity || 0);
        const remaining = Number(inv.remainingQuantity || 0);
        const unit = escapeHtml(inv.unit || "个");
        const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
        const barClass = inv.usageStatus === "PARTIAL" ? "progress-fill partial" : "progress-fill";
        const quickBtnLabel = inv.usageStatus === "USED" ? "重置未用" : "一键出完";

        return `
            <article class="invoice-card" data-id="${inv.id}">
                <div>
                    <div class="invoice-head">
                        <span class="invoice-title">${escapeHtml(inv.productName)}</span>
                        ${statusBadge(inv.usageStatus)}
                        ${inv.specification ? `<span class="tag">规格：${escapeHtml(inv.specification)}</span>` : ""}
                        <span class="tag">单位：${unit}</span>
                    </div>
                    <div class="invoice-meta">
                        <span>发票号码：${escapeHtml(inv.invoiceNo)}</span>
                        ${inv.createdAt ? `<span>录入时间：${escapeHtml(inv.createdAt)}</span>` : ""}
                    </div>
                    ${inv.remark ? `<div class="invoice-remark">备注：${escapeHtml(inv.remark)}</div>` : ""}
                    <div class="quota-row">
                        <span>已出 ${fmtQty(used)} ${unit} / 总数 ${fmtQty(total)} ${unit} (${pct}%)</span>
                        <span class="quota-remaining">剩余 ${fmtQty(remaining)} ${unit}</span>
                    </div>
                    <div class="progress-track">
                        <div class="${barClass}" style="width: ${pct}%"></div>
                    </div>
                </div>
                <div class="invoice-side">
                    <div class="amount-box">
                        <div class="amount-total">${fmtQty(remaining)} <span class="amount-unit">${unit}</span></div>
                        <div class="amount-sub">剩余 / 共 ${fmtQty(total)} ${unit}</div>
                    </div>
                    <div class="card-actions">
                        ${inv.hasImage ? `<button type="button" class="btn btn-xs btn-ghost" data-action="view-image">查看票图</button>` : ""}
                        <button type="button" class="btn btn-xs btn-secondary" data-action="use">出库/明细</button>
                        <button type="button" class="btn btn-xs btn-ghost" data-action="toggle-all">${quickBtnLabel}</button>
                        <button type="button" class="btn btn-xs btn-ghost" data-action="edit">编辑</button>
                        <button type="button" class="btn btn-xs btn-danger-ghost" data-action="delete">删除</button>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

async function loadInvoices() {
    const data = await api.listInvoices({
        keyword: els.filterKeyword.value.trim(),
        usageStatus: els.filterStatus.value
    });
    renderSummary(data.summary);
    renderInvoices(data.items);
}

function syncUnitCustomField() {
    const isCustom = els.unitSelect.value === "__custom__";
    els.unitCustomWrap.classList.toggle("hidden", !isCustom);
    els.unitCustomInput.required = isCustom;
    if (!isCustom) {
        els.unitCustomInput.value = "";
    }
}

function setEditorUnit(unit) {
    const val = (unit || "个").trim();
    if (PRESET_UNITS.includes(val)) {
        els.unitSelect.value = val;
        els.unitCustomInput.value = "";
    } else {
        els.unitSelect.value = "__custom__";
        els.unitCustomInput.value = val;
    }
    syncUnitCustomField();
}

async function openInvoiceEditor(invoice) {
    els.invoiceForm.reset();
    state.pendingImageFile = null;
    state.removeExistingImage = false;
    state.editingHasExistingImage = Boolean(invoice && invoice.hasImage);
    resetEditorImageUI();

    if (invoice) {
        els.invoiceModalTitle.textContent = "编辑发票记录";
        els.invoiceForm.elements.id.value = invoice.id;
        els.invoiceForm.elements.invoiceNo.value = invoice.invoiceNo;
        els.invoiceForm.elements.productName.value = invoice.productName;
        els.invoiceForm.elements.specification.value = invoice.specification || "";
        els.invoiceForm.elements.totalQuantity.value = Number(invoice.totalQuantity);
        els.invoiceForm.elements.remark.value = invoice.remark || "";
        setEditorUnit(invoice.unit);
        openModal(els.invoiceModal);

        if (invoice.hasImage) {
            try {
                const blob = await api.fetchInvoiceImageBlob(invoice.id);
                clearEditorPreviewUrl();
                state.editorPreviewUrl = URL.createObjectURL(blob);
                showEditorImagePreview(state.editorPreviewUrl, "已上传的发票图片");
            } catch {
                // ignore preview load failure
            }
        }
    } else {
        els.invoiceModalTitle.textContent = "录入发票";
        els.invoiceForm.elements.id.value = "";
        setEditorUnit("个");
        openModal(els.invoiceModal);
    }
}

async function openImageViewer(invoice) {
    try {
        const blob = await api.fetchInvoiceImageBlob(invoice.id);
        if (state.viewerObjectUrl) {
            URL.revokeObjectURL(state.viewerObjectUrl);
        }
        state.viewerObjectUrl = URL.createObjectURL(blob);
        els.imageViewerTitle.textContent = `${invoice.productName}（${invoice.invoiceNo}）`;
        els.imageViewerImg.src = state.viewerObjectUrl;
        els.imageViewerDownload.href = state.viewerObjectUrl;
        els.imageViewerDownload.download = `${invoice.invoiceNo || "invoice"}.jpg`;
        openModal(els.imageViewerModal);
    } catch (err) {
        toast(err.message, "error");
    }
}

function renderUsageModalHeader(invoice) {
    state.activeUsageInvoice = invoice;
    const total = Number(invoice.totalQuantity || 0);
    const used = Number(invoice.usedQuantity || 0);
    const remaining = Number(invoice.remainingQuantity || 0);
    const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;

    const unit = invoice.unit || "个";
    const specText = invoice.specification ? ` · ${invoice.specification}` : "";
    els.usageInvoiceTitle.textContent = `${invoice.productName}${specText}（票号：${invoice.invoiceNo}）`;
    els.usageTotal.textContent = `${fmtQty(total)} ${unit}`;
    els.usageUsed.textContent = `${fmtQty(used)} ${unit}`;
    els.usageRemaining.textContent = `${fmtQty(remaining)} ${unit}`;
    els.usageProgressBar.style.width = `${pct}%`;
    els.usageProgressBar.className = invoice.usageStatus === "PARTIAL" ? "progress-fill partial" : "progress-fill";

    els.usageForm.elements.invoiceId.value = invoice.id;
    els.usageForm.elements.quantity.max = remaining;
    els.usageForm.elements.quantity.value = "";
    els.usageForm.elements.remark.value = "";

    const exhausted = remaining <= 0;
    els.usageForm.elements.quantity.disabled = exhausted;
    els.usageForm.elements.remark.disabled = exhausted;
    els.btnSubmitUse.disabled = exhausted;
    els.btnFillHalf.disabled = exhausted;
    els.btnFillAll.disabled = exhausted;
    els.btnResetUsage.disabled = used <= 0;
}

async function loadUsageLogs(invoiceId) {
    const logs = await api.listUsageLogs(invoiceId);
    if (!logs.length) {
        els.usageLogList.innerHTML = `<div class="usage-log-meta">暂无出库记录</div>`;
        return;
    }
    const unit = escapeHtml(state.activeUsageInvoice?.unit || "个");
    els.usageLogList.innerHTML = logs.map(log => `
        <div class="usage-log-item">
            <div>
                <div class="usage-log-amount">出库 -${fmtQty(log.quantity)} ${unit}</div>
                <div class="usage-log-meta">${escapeHtml(log.createdAt || "")}${log.remark ? " · " + escapeHtml(log.remark) : ""}</div>
            </div>
            <button type="button" class="btn btn-xs btn-danger-ghost" data-revert-log="${log.id}">撤销</button>
        </div>
    `).join("");
}

async function openUsageModal(invoice) {
    renderUsageModalHeader(invoice);
    openModal(els.usageModal);
    try {
        await loadUsageLogs(invoice.id);
    } catch (err) {
        toast(err.message, "error");
    }
}

function bindEvents() {
    // Auth tabs
    document.querySelectorAll("[data-auth-tab]").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll("[data-auth-tab]").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            const isLogin = btn.dataset.authTab === "login";
            els.loginForm.classList.toggle("hidden", !isLogin);
            els.registerForm.classList.toggle("hidden", isLogin);
        });
    });

    // Login
    els.loginForm.addEventListener("submit", async e => {
        e.preventDefault();
        const form = e.currentTarget;
        try {
            const data = await api.login({
                username: form.elements.username.value.trim(),
                password: form.elements.password.value
            });
            setToken(data.token);
            showAppView(data.user);
            await loadInvoices();
            toast("登录成功", "success");
        } catch (err) {
            toast(err.message, "error");
        }
    });

    // Register
    els.registerForm.addEventListener("submit", async e => {
        e.preventDefault();
        const form = e.currentTarget;
        try {
            const data = await api.register({
                username: form.elements.username.value.trim(),
                nickname: form.elements.nickname.value.trim(),
                password: form.elements.password.value
            });
            setToken(data.token);
            showAppView(data.user);
            await loadInvoices();
            toast("注册成功，已自动登录", "success");
        } catch (err) {
            toast(err.message, "error");
        }
    });

    // Logout
    document.getElementById("btn-logout").addEventListener("click", async () => {
        try {
            await api.logout();
        } catch {
            // ignore logout failure on expired token
        }
        setToken("");
        showAuthView();
        toast("已退出登录");
    });

    // Auth expired
    window.addEventListener("auth:expired", () => {
        showAuthView();
    });

    // Top navigation
    document.querySelectorAll("[data-nav]").forEach(btn => {
        btn.addEventListener("click", () => switchTab(btn.dataset.nav));
    });

    // Launch / exit Cloud Cat Bakery
    document.getElementById("btn-launch-bakery").addEventListener("click", () => {
        ensureBakeryLoaded();
        state.rpgGame?.pause();
        els.rpgStage.classList.add("hidden");
        els.toolsHub.classList.add("hidden");
        els.bakeryStage.classList.remove("hidden");
        state.bakeryGame.open();
    });
    document.getElementById("btn-exit-bakery").addEventListener("click", () => {
        state.bakeryGame?.pause();
        els.bakeryStage.classList.add("hidden");
        els.toolsHub.classList.remove("hidden");
    });

    // Launch / exit pixel RPG
    document.getElementById("btn-launch-rpg").addEventListener("click", async () => {
        ensureRpgLoaded();
        els.bakeryStage.classList.add("hidden");
        els.toolsHub.classList.add("hidden");
        els.rpgStage.classList.remove("hidden");
        state.rpgGame.start();
    });
    document.getElementById("btn-exit-rpg").addEventListener("click", () => {
        state.rpgGame?.pause();
        els.rpgStage.classList.add("hidden");
        els.toolsHub.classList.remove("hidden");
    });

    // Save profile
    els.profileForm.addEventListener("submit", async e => {
        e.preventDefault();
        const f = e.currentTarget.elements;
        els.btnSaveProfile.disabled = true;
        try {
            const updated = await api.updateProfile({
                nickname: f.nickname.value.trim(),
                phone: f.phone.value.trim(),
                email: f.email.value.trim(),
                bio: f.bio.value.trim()
            });
            state.user = updated;
            renderProfile(updated);
            toast("个人资料已保存", "success");
        } catch (err) {
            toast(err.message, "error");
        } finally {
            els.btnSaveProfile.disabled = false;
        }
    });

    // Change password
    els.passwordForm.addEventListener("submit", async e => {
        e.preventDefault();
        const f = e.currentTarget.elements;
        const currentPassword = f.currentPassword.value;
        const newPassword = f.newPassword.value;
        const confirmPassword = f.confirmPassword.value;
        if (newPassword !== confirmPassword) {
            toast("两次输入的新密码不一致", "error");
            return;
        }
        els.btnChangePassword.disabled = true;
        try {
            await api.changePassword({ currentPassword, newPassword });
            els.passwordForm.reset();
            toast("密码修改成功", "success");
        } catch (err) {
            toast(err.message, "error");
        } finally {
            els.btnChangePassword.disabled = false;
        }
    });

    // New invoice
    document.getElementById("btn-new-invoice").addEventListener("click", () => {
        switchTab("home");
        openInvoiceEditor(null);
    });

    // Close modal buttons
    document.querySelectorAll("[data-close-modal]").forEach(btn => {
        btn.addEventListener("click", () => closeModal(document.getElementById(btn.dataset.closeModal)));
    });
    [els.invoiceModal, els.usageModal, els.imageViewerModal].forEach(backdrop => {
        backdrop.addEventListener("click", e => {
            if (e.target === backdrop) closeModal(backdrop);
        });
    });

    // Image picker controls
    const triggerImagePick = () => els.imageInput.click();
    document.getElementById("btn-pick-image").addEventListener("click", triggerImagePick);
    document.getElementById("btn-replace-image").addEventListener("click", triggerImagePick);
    document.getElementById("btn-remove-image").addEventListener("click", () => {
        state.pendingImageFile = null;
        if (state.editingHasExistingImage) {
            state.removeExistingImage = true;
        }
        resetEditorImageUI();
    });
    els.imageInput.addEventListener("change", async e => {
        const rawFile = e.target.files?.[0];
        if (!rawFile) return;
        if (!rawFile.type.startsWith("image/")) {
            toast("请选择图片文件", "error");
            els.imageInput.value = "";
            return;
        }
        const processed = await compressImageIfNeeded(rawFile);
        if (processed.size > 3 * 1024 * 1024) {
            toast("图片压缩后仍超过 3MB，请换一张小一点的图片", "error");
            els.imageInput.value = "";
            return;
        }
        state.pendingImageFile = processed;
        state.removeExistingImage = false;
        clearEditorPreviewUrl();
        state.editorPreviewUrl = URL.createObjectURL(processed);
        const kb = Math.max(1, Math.round(processed.size / 1024));
        showEditorImagePreview(state.editorPreviewUrl, `${processed.name} (${kb} KB)`);
    });

    // Unit select toggle
    els.unitSelect.addEventListener("change", () => {
        syncUnitCustomField();
        if (els.unitSelect.value === "__custom__") {
            els.unitCustomInput.focus();
        }
    });

    // Save invoice
    els.invoiceForm.addEventListener("submit", async e => {
        e.preventDefault();
        const f = e.currentTarget.elements;
        const id = f.id.value;
        const unit = els.unitSelect.value === "__custom__"
            ? els.unitCustomInput.value.trim()
            : els.unitSelect.value;
        if (!unit) {
            toast("请填写自定义单位", "error");
            els.unitCustomInput.focus();
            return;
        }
        const body = {
            invoiceNo: f.invoiceNo.value.trim(),
            productName: f.productName.value.trim(),
            specification: f.specification.value.trim(),
            unit,
            totalQuantity: Number(f.totalQuantity.value),
            remark: f.remark.value.trim()
        };
        els.btnSaveInvoice.disabled = true;
        try {
            const saved = id
                ? await api.updateInvoice(id, body)
                : await api.createInvoice(body);
            if (state.pendingImageFile) {
                await api.uploadInvoiceImage(saved.id, state.pendingImageFile);
            } else if (id && state.removeExistingImage) {
                await api.deleteInvoiceImage(saved.id);
            }
            toast(id ? "记录已更新" : "记录已录入", "success");
            closeModal(els.invoiceModal);
            await loadInvoices();
        } catch (err) {
            toast(err.message, "error");
        } finally {
            els.btnSaveInvoice.disabled = false;
        }
    });

    // Outbound / partial usage submit
    els.usageForm.addEventListener("submit", async e => {
        e.preventDefault();
        const f = e.currentTarget.elements;
        const invoiceId = f.invoiceId.value;
        try {
            const updated = await api.useInvoice(invoiceId, {
                quantity: Number(f.quantity.value),
                remark: f.remark.value.trim()
            });
            renderUsageModalHeader(updated);
            await Promise.all([loadUsageLogs(invoiceId), loadInvoices()]);
            toast("已记录本次出库数量", "success");
        } catch (err) {
            toast(err.message, "error");
        }
    });

    // Quick fill buttons
    els.btnFillHalf.addEventListener("click", () => {
        if (!state.activeUsageInvoice) return;
        const half = Math.max(0.01, Number(state.activeUsageInvoice.remainingQuantity) / 2);
        els.usageForm.elements.quantity.value = Number(half.toFixed(2));
    });
    els.btnFillAll.addEventListener("click", () => {
        if (!state.activeUsageInvoice) return;
        els.usageForm.elements.quantity.value = Number(state.activeUsageInvoice.remainingQuantity);
    });

    // Reset all usage
    els.btnResetUsage.addEventListener("click", async () => {
        if (!state.activeUsageInvoice) return;
        if (!confirm("确认将已出数量重置为 0 并清空历史出库记录吗？")) return;
        try {
            const updated = await api.quickMarkUsage(state.activeUsageInvoice.id, { markAllUsed: false });
            renderUsageModalHeader(updated);
            await Promise.all([loadUsageLogs(updated.id), loadInvoices()]);
            toast("已重置为未使用", "success");
        } catch (err) {
            toast(err.message, "error");
        }
    });

    // Revert single log
    els.usageLogList.addEventListener("click", async e => {
        const btn = e.target.closest("[data-revert-log]");
        if (!btn || !state.activeUsageInvoice) return;
        const logId = btn.dataset.revertLog;
        try {
            const updated = await api.revertUsageLog(state.activeUsageInvoice.id, logId);
            renderUsageModalHeader(updated);
            await Promise.all([loadUsageLogs(updated.id), loadInvoices()]);
            toast("已撤销该条出库记录", "success");
        } catch (err) {
            toast(err.message, "error");
        }
    });

    // Invoice list actions
    els.invoiceList.addEventListener("click", async e => {
        const btn = e.target.closest("[data-action]");
        if (!btn) return;
        const card = btn.closest(".invoice-card");
        const id = Number(card.dataset.id);
        const invoice = state.invoices.find(item => item.id === id);
        if (!invoice) return;

        const action = btn.dataset.action;
        if (action === "view-image") {
            await openImageViewer(invoice);
        } else if (action === "edit") {
            await openInvoiceEditor(invoice);
        } else if (action === "use") {
            await openUsageModal(invoice);
        } else if (action === "toggle-all") {
            const markAllUsed = invoice.usageStatus !== "USED";
            if (!markAllUsed && !confirm("确认将已出数量重置为 0 并清空出库记录吗？")) return;
            try {
                await api.quickMarkUsage(id, { markAllUsed });
                await loadInvoices();
                toast(markAllUsed ? "已标记为全部出完" : "已重置为未使用", "success");
            } catch (err) {
                toast(err.message, "error");
            }
        } else if (action === "delete") {
            if (!confirm(`确认删除「${invoice.productName}（${invoice.invoiceNo}）」吗？此操作不可撤销。`)) return;
            try {
                await api.deleteInvoice(id);
                await loadInvoices();
                toast("记录已删除", "success");
            } catch (err) {
                toast(err.message, "error");
            }
        }
    });

    // Filters
    els.filterKeyword.addEventListener("input", () => {
        clearTimeout(state.filterTimer);
        state.filterTimer = setTimeout(() => loadInvoices().catch(err => toast(err.message, "error")), 250);
    });
    els.filterStatus.addEventListener("change", () => loadInvoices().catch(err => toast(err.message, "error")));
    document.getElementById("btn-reset-filter").addEventListener("click", () => {
        els.filterKeyword.value = "";
        els.filterStatus.value = "";
        loadInvoices().catch(err => toast(err.message, "error"));
    });
}

async function bootstrap() {
    bindEvents();
    if (!getToken()) {
        showAuthView();
        return;
    }
    try {
        const user = await api.me();
        showAppView(user);
        await loadInvoices();
    } catch {
        showAuthView();
    }
}

bootstrap();
