import { api } from "./api.js?v=20261211e";

const GAME_CODE = "cat-kitchen-v2";
const W = 720;
const H = 405;
const DAY_DURATION = 75;

const ASSETS = {
    bgDining: "./assets/bakery/bg-cafe.jpg?v=20261211e",
    bgKitchen: "./assets/bakery/bg-kitchen.jpg?v=20261211e",
    pudding: "./assets/bakery/cat-pudding.png?v=20261211e",
    marshmallow: "./assets/bakery/cat-marshmallow.png?v=20261211e",
    mochi: "./assets/bakery/cat-mochi.png?v=20261211e",
    sesame: "./assets/bakery/cat-sesame.png?v=20261211e"
};

// 5 种配方：第 1~5 天每天解锁 1 种；烤箱/咖啡机需在商店解锁后制作对应甜品
const DISHES = {
    berry_cup: {
        id: "berry_cup",
        name: "鲜切草莓杯",
        icon: "🍓",
        price: 22,
        unlockDay: 1,
        reqUpgrade: null,
        recipe: "🍓切草莓(3下) → 🍽️装盘"
    },
    latte: {
        id: "latte",
        name: "云朵拿铁",
        icon: "☕",
        price: 30,
        unlockDay: 2,
        reqUpgrade: "coffee",
        recipe: "☕咖啡机萃取 → 端走"
    },
    cake: {
        id: "cake",
        name: "香草海绵蛋糕",
        icon: "🍰",
        price: 36,
        unlockDay: 3,
        reqUpgrade: "oven",
        recipe: "🥣面糊 → 🔥烤箱烤熟 → 🍽️装盘"
    },
    berry_cake: {
        id: "berry_cake",
        name: "草莓奶油蛋糕",
        icon: "🎂",
        price: 52,
        unlockDay: 4,
        reqUpgrade: "oven",
        recipe: "🍰烤蛋糕胚 + 🍓切草莓 → 🍽️合体"
    },
    berry_parfait: {
        id: "berry_parfait",
        name: "草莓拿铁芭菲",
        icon: "🍨",
        price: 64,
        unlockDay: 5,
        reqUpgrade: "coffee",
        recipe: "🍓切草莓 + ☕拿铁 → 🍽️装盘合体"
    }
};

const DISH_ORDER = ["berry_cup", "latte", "cake", "berry_cake", "berry_parfait"];

const GUEST_PROFILES = [
    { id: "pudding", name: "布丁", sprite: "pudding" },
    { id: "marshmallow", name: "棉花糖", sprite: "marshmallow" },
    { id: "mochi", name: "年糕", sprite: "mochi" },
    { id: "sesame", name: "芝麻", sprite: "sesame" }
];

// 全部设备与自动化支持 3 层升级（Lv.1 → Lv.2 → Lv.3），速度逐层大幅提升
const UPGRADES = [
    {
        id: "coffee",
        name: "意式咖啡机",
        icon: "☕",
        category: "必备设备",
        levels: [
            { cost: 35, desc: "解锁咖啡机（第2天拿铁/第5天芭菲必备），2.6秒萃取" },
            { cost: 85, desc: "高压萃取升级：1.5秒快速出杯" },
            { cost: 150, desc: "涡轮咖啡机：0.8秒极速萃取 + 空闲自动续杯" }
        ]
    },
    {
        id: "oven",
        name: "烘焙烤箱",
        icon: "🔥",
        category: "必备设备",
        levels: [
            { cost: 55, desc: "解锁单槽烤箱（第3/4天蛋糕必备），3.6秒烤熟" },
            { cost: 110, desc: "升级双槽防糊烤箱：2.2秒快烤，永不烤糊" },
            { cost: 190, desc: "涡轮双槽烤箱：1.2秒极速烤熟 + 自动出炉装盘" }
        ]
    },
    {
        id: "auto_chopper",
        name: "自动切果机",
        icon: "🔪",
        category: "后厨自动化",
        levels: [
            { cost: 45, desc: "每 2.2 秒自动切好 1 份草莓（上限 4 份）" },
            { cost: 95, desc: "每 1.2 秒高速自动切草莓（上限 6 份）" },
            { cost: 165, desc: "每 0.6 秒极速连切草莓（上限 8 份）" }
        ]
    },
    {
        id: "cat_prep",
        name: "烘焙小猫 · 年糕",
        icon: "🐾",
        category: "后厨自动化",
        levels: [
            { cost: 70, desc: "每 2.4 秒自动倒面糊 / 萃咖啡 / 装盘" },
            { cost: 135, desc: "每 1.3 秒高效连贯备餐" },
            { cost: 220, desc: "每 0.65 秒闪电备餐流水线" }
        ]
    },
    {
        id: "conveyor",
        name: "智能传菜带",
        icon: "🛎️",
        category: "前厅自动化",
        levels: [
            { cost: 65, desc: "成品直接滑上前台传菜窗（传菜窗扩至 4 格）" },
            { cost: 125, desc: "每 1.0 秒自动把盘中成品送前台（传菜窗 5 格）" },
            { cost: 200, desc: "每 0.45 秒极速清盘直达前台（传菜窗 6 格）" }
        ]
    },
    {
        id: "cat_cashier",
        name: "收银小猫 · 布丁",
        icon: "🐱",
        category: "前厅自动化",
        levels: [
            { cost: 60, desc: "每 1.6 秒自动收桌金币 + 15% 小费加成" },
            { cost: 120, desc: "每 0.85 秒快手收银 + 30% 小费加成" },
            { cost: 195, desc: "每 0.35 秒秒收金币 + 50% 豪华小费加成" }
        ]
    },
    {
        id: "cat_server",
        name: "传菜小猫 · 芝麻",
        icon: "🐈‍⬛",
        category: "前厅自动化",
        levels: [
            { cost: 85, desc: "每 1.8 秒自动从传菜窗给客人上菜" },
            { cost: 155, desc: "每 0.95 秒敏捷跑堂，客人耐心 +20%" },
            { cost: 240, desc: "每 0.4 秒极速上菜，客人耐心 +40%" }
        ]
    }
];

function defaultProgress() {
    return {
        day: 1,
        coins: 50,
        totalServed: 0,
        upgradeLevels: {},
        seenHints: []
    };
}

function normalizeProgress(raw) {
    const p = { ...defaultProgress(), ...(raw || {}) };
    const levels = { ...(p.upgradeLevels || {}) };
    // 兼容旧版布尔 upgrades 数组存档
    if (Array.isArray(p.upgrades)) {
        for (const id of p.upgrades) {
            if (id === "dual_oven") levels.oven = Math.max(levels.oven || 0, 2);
            else if (UPGRADES.some(u => u.id === id)) levels[id] = Math.max(levels[id] || 0, 1);
        }
    }
    p.upgradeLevels = levels;
    p.seenHints = Array.isArray(p.seenHints) ? p.seenHints : [];
    return p;
}

export class CatBakeryGame {
    constructor(rootEl, { onToast, onSummaryChange }) {
        this.rootEl = rootEl;
        this.onToast = onToast;
        this.onSummaryChange = onSummaryChange;

        this.progress = defaultProgress();
        this.loaded = false;
        this.saving = false;
        this.active = false;
        this.rafId = null;
        this.lastTs = 0;
        this.tick = 0;

        this.phase = "ready"; // ready | playing | summary | shop
        this.shopFromSummary = false;
        this.scene = "dining"; // dining | kitchen
        this.sceneFade = 0;
        this.timeLeft = DAY_DURATION;
        this.dayCoins = 0;
        this.dayServed = 0;
        this.dayMissed = 0;

        this.tray = [];
        this.passWindow = [];

        this.tables = [
            { x: 176, y: 322, guest: null, coin: 0 },
            { x: 350, y: 336, guest: null, coin: 0 },
            { x: 522, y: 324, guest: null, coin: 0 }
        ];
        this.walkingGuests = [];
        this.spawnTimer = 1.0;

        this.ovens = [
            { state: "empty", progress: 0, burnTimer: 0 },
            { state: "empty", progress: 0, burnTimer: 0 }
        ];
        this.board = { hasBerry: false, chops: 0, readyBerries: 0, knifeAnim: 0 };
        this.coffee = { state: "empty", progress: 0 };
        this.plate = { hasCake: false, hasBerry: false, hasCoffee: false, bounce: 0 };

        this.autoTimers = { chopper: 0, prep: 0, conveyor: 0, cashier: 0, server: 0 };
        this.effects = [];
        this.particles = [];
        this.flyingItems = [];
        this.ripples = [];
        this.hoverZone = null;

        this.canvas = rootEl.querySelector("#kitchen-canvas");
        this.ctx = this.canvas ? this.canvas.getContext("2d") : null;

        this.images = {};
        for (const [key, url] of Object.entries(ASSETS)) {
            const img = new Image();
            img.src = url;
            this.images[key] = img;
        }

        this.bindEvents();
    }

    getLevel(id) {
        return this.progress.upgradeLevels[id] || 0;
    }

    hasUpgrade(id) {
        return this.getLevel(id) > 0;
    }

    getPassCapacity() {
        const lv = this.getLevel("conveyor");
        return lv === 0 ? 3 : (3 + lv); // 3 / 4 / 5 / 6
    }

    getMaxBerries() {
        const lv = this.getLevel("auto_chopper");
        return [4, 4, 6, 8][lv] || 4;
    }

    getActiveMenu() {
        const menu = DISH_ORDER.filter(id => {
            const d = DISHES[id];
            if (d.unlockDay > this.progress.day) return false;
            if (d.reqUpgrade && this.getLevel(d.reqUpgrade) < 1) return false;
            return true;
        });
        return menu.length ? menu : ["berry_cup"];
    }

    markHintSeen(stepKey) {
        if (!stepKey) return;
        if (!this.progress.seenHints.includes(stepKey)) {
            this.progress.seenHints.push(stepKey);
        }
    }

    isHintUnseen(stepKey) {
        return !this.progress.seenHints.includes(stepKey);
    }

    async loadFromCloud() {
        try {
            const res = await api.loadGameSave(GAME_CODE);
            if (res && res.saveData) {
                this.progress = normalizeProgress(JSON.parse(res.saveData));
            } else {
                this.progress = defaultProgress();
            }
        } catch {
            this.progress = defaultProgress();
        }
        this.loaded = true;
        this.updateHud();
        if (this.phase === "ready") this.showOverlay("ready");
        this.emitSummary();
    }

    async saveToCloud(silent = true) {
        if (this.saving) return;
        this.saving = true;
        try {
            await api.saveGameSave(GAME_CODE, JSON.stringify(this.progress));
            const tag = this.rootEl.querySelector("#bakery-save-status");
            if (tag) tag.textContent = "已云端存档";
            if (!silent) this.onToast("营业进度已同步到云端", "success");
        } catch (err) {
            if (!silent) this.onToast(err.message || "保存失败", "error");
        } finally {
            this.saving = false;
            this.emitSummary();
        }
    }

    emitSummary() {
        if (!this.onSummaryChange) return;
        const totalLv = UPGRADES.reduce((sum, u) => sum + this.getLevel(u.id), 0);
        this.onSummaryChange({
            day: this.progress.day,
            coins: this.progress.coins,
            upgrades: totalLv,
            totalUpgrades: UPGRADES.length * 3
        });
    }

    open() {
        this.active = true;
        if (!this.loaded) this.loadFromCloud();
        this.showOverlay(this.phase === "playing" ? null : this.phase);
        this.updateHud();
        if (!this.rafId) {
            this.lastTs = performance.now();
            this.loop(this.lastTs);
        }
    }

    pause() {
        this.active = false;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    startDay() {
        this.phase = "playing";
        this.shopFromSummary = false;
        this.scene = "dining";
        this.sceneFade = 0.6;
        this.timeLeft = DAY_DURATION;
        this.dayCoins = 0;
        this.dayServed = 0;
        this.dayMissed = 0;
        this.tray = [];
        this.passWindow = [];
        this.tables.forEach(t => { t.guest = null; t.coin = 0; });
        this.walkingGuests = [];
        this.spawnTimer = 0.8;

        this.ovens.forEach(o => { o.state = "empty"; o.progress = 0; o.burnTimer = 0; });
        this.board = { hasBerry: false, chops: 0, readyBerries: 0, knifeAnim: 0 };
        this.coffee = { state: "empty", progress: 0 };
        this.plate = { hasCake: false, hasBerry: false, hasCoffee: false, bounce: 0 };
        this.autoTimers = { chopper: 0, prep: 0, conveyor: 0, cashier: 0, server: 0 };
        this.effects = [];
        this.particles = [];
        this.flyingItems = [];
        this.ripples = [];

        this.showOverlay(null);
        this.updateHud();
        this.spawnCustomer();
    }

    endDay() {
        this.phase = "summary";
        this.progress.coins += this.dayCoins;
        this.progress.totalServed += this.dayServed;
        this.saveToCloud(true);
        this.renderSummaryOverlay();
        this.showOverlay("summary");
        this.updateHud();
    }

    showOverlay(mode) {
        this.rootEl.querySelector("#kitchen-overlay-ready")?.classList.toggle("hidden", mode !== "ready");
        this.rootEl.querySelector("#kitchen-overlay-summary")?.classList.toggle("hidden", mode !== "summary");
        this.rootEl.querySelector("#kitchen-overlay-shop")?.classList.toggle("hidden", mode !== "shop");

        if (mode === "ready") {
            const title = this.rootEl.querySelector("#kitchen-ready-title");
            const desc = this.rootEl.querySelector("#kitchen-ready-desc");
            if (title) title.textContent = `第 ${this.progress.day} 天营业准备`;
            if (desc) {
                const unlockedByDay = DISH_ORDER.filter(id => DISHES[id].unlockDay <= this.progress.day);
                const missingEq = [];
                const rows = unlockedByDay.map(id => {
                    const d = DISHES[id];
                    const locked = d.reqUpgrade && this.getLevel(d.reqUpgrade) < 1;
                    if (locked) {
                        const eqName = UPGRADES.find(u => u.id === d.reqUpgrade)?.name || "设备";
                        if (!missingEq.includes(eqName)) missingEq.push(eqName);
                    }
                    const badge = d.unlockDay === this.progress.day ? `<span class="ks-new-tag">今日新配方</span>` : "";
                    const lockTag = locked ? `<span class="ks-lock-tag">🔒 需先买设备</span>` : "";
                    return `<div class="${locked ? "ks-recipe-locked" : ""}">${d.icon} <strong>${d.name}</strong>${badge}${lockTag}：${d.recipe}</div>`;
                }).join("");
                const tip = missingEq.length
                    ? `<p class="ks-unlock-callout">💡 去「⚙️ 升级商店」购买 <strong>${missingEq.join("、")}</strong> 即可在今日制作新配方！</p>`
                    : `<p style="margin-top:8px;">共 5 种配方，每天解锁 1 种；每个步骤仅提示一次，上手不打扰。</p>`;
                desc.innerHTML = `<div class="ks-recipe-preview">${rows}</div>${tip}`;
            }
        } else if (mode === "shop") {
            this.renderShopOverlay();
        }
    }

    renderSummaryOverlay() {
        const box = this.rootEl.querySelector("#kitchen-summary-body");
        if (!box) return;
        const nextDish = DISH_ORDER.map(id => DISHES[id]).find(d => d.unlockDay === this.progress.day + 1);
        const nextHint = nextDish
            ? `<div class="ks-stat-row next-unlock"><span>明日（第 ${this.progress.day + 1} 天）新配方</span><strong>${nextDish.icon} ${nextDish.name}</strong></div>`
            : "";
        box.innerHTML = `
            <div class="ks-stat-row"><span>今日服务小动物</span><strong>${this.dayServed} 位</strong></div>
            <div class="ks-stat-row"><span>今日营业收入</span><strong>+${this.dayCoins} 💰</strong></div>
            <div class="ks-stat-row"><span>超时离开客人</span><strong>${this.dayMissed} 位</strong></div>
            <div class="ks-stat-row total"><span>当前总金币</span><strong>${this.progress.coins} 💰</strong></div>
            ${nextHint}
        `;
    }

    renderShopOverlay() {
        const list = this.rootEl.querySelector("#kitchen-shop-list");
        const coinLabel = this.rootEl.querySelector("#kitchen-shop-coins");
        const nextBtn = this.rootEl.querySelector("#btn-shop-next-day");
        if (coinLabel) coinLabel.textContent = this.progress.coins;
        if (nextBtn) {
            nextBtn.textContent = this.shopFromSummary
                ? `开始第 ${this.progress.day + 1} 天营业 →`
                : `开始第 ${this.progress.day} 天营业 →`;
        }
        if (!list) return;

        list.innerHTML = UPGRADES.map(u => {
            const lv = this.getLevel(u.id);
            const maxLv = u.levels.length;
            const isMax = lv >= maxLv;
            const nextTier = isMax ? null : u.levels[lv];
            const curDesc = lv > 0 ? u.levels[lv - 1].desc : "尚未解锁";
            const dots = Array.from({ length: maxLv }, (_, idx) =>
                `<span class="ks-lv-dot ${idx < lv ? "on" : ""}"></span>`
            ).join("");

            return `
                <div class="ks-shop-card ${isMax ? "bought" : (lv > 0 ? "upgraded" : "")}">
                    <div class="ks-shop-icon">${u.icon}</div>
                    <div class="ks-shop-info">
                        <div class="ks-shop-title-row">
                            <span class="ks-shop-name">${u.name}</span>
                            <span class="ks-shop-cat">${u.category}</span>
                            <span class="ks-lv-dots">${dots} <em>Lv.${lv}/${maxLv}</em></span>
                        </div>
                        <div class="ks-shop-desc">${isMax ? `已满级：${curDesc}` : `下一级 (Lv.${lv + 1})：${nextTier.desc}`}</div>
                    </div>
                    <button type="button" class="btn btn-xs ${isMax ? "btn-ghost" : "btn-bakery-primary"}"
                        data-buy-upgrade="${u.id}" ${isMax ? "disabled" : ""}>
                        ${isMax ? "已满级" : (lv === 0 ? `解锁 ${nextTier.cost}💰` : `升级 ${nextTier.cost}💰`)}
                    </button>
                </div>
            `;
        }).join("");

        list.querySelectorAll("[data-buy-upgrade]").forEach(btn => {
            btn.addEventListener("click", () => {
                const u = UPGRADES.find(x => x.id === btn.dataset.buyUpgrade);
                if (!u) return;
                const lv = this.getLevel(u.id);
                if (lv >= u.levels.length) return;
                const tier = u.levels[lv];
                if (this.progress.coins < tier.cost) {
                    this.onToast(`金币还差 ${tier.cost - this.progress.coins}`, "error");
                    return;
                }
                this.progress.coins -= tier.cost;
                this.progress.upgradeLevels[u.id] = lv + 1;
                this.saveToCloud(true);
                this.renderShopOverlay();
                this.updateHud();
                this.onToast(`已将「${u.name}」升至 Lv.${lv + 1}！`, "success");
            });
        });
    }

    bindEvents() {
        this.rootEl.querySelector("#btn-kitchen-start")?.addEventListener("click", () => this.startDay());
        this.rootEl.querySelector("#btn-ready-open-shop")?.addEventListener("click", () => {
            this.shopFromSummary = false;
            this.phase = "shop";
            this.showOverlay("shop");
        });
        this.rootEl.querySelector("#btn-kitchen-to-shop")?.addEventListener("click", () => {
            this.shopFromSummary = true;
            this.phase = "shop";
            this.showOverlay("shop");
        });
        this.rootEl.querySelector("#btn-kitchen-next-day")?.addEventListener("click", () => {
            this.progress.day += 1;
            this.saveToCloud(true);
            this.startDay();
        });
        this.rootEl.querySelector("#btn-shop-next-day")?.addEventListener("click", () => {
            if (this.shopFromSummary) {
                this.progress.day += 1;
                this.saveToCloud(true);
            }
            this.startDay();
        });
        this.rootEl.querySelector("#btn-switch-scene")?.addEventListener("click", () => {
            if (this.phase !== "playing") return;
            this.switchScene(this.scene === "dining" ? "kitchen" : "dining");
        });
        this.rootEl.querySelector("#btn-clear-tray")?.addEventListener("click", () => {
            if (!this.tray.length) return;
            this.tray = [];
            this.updateHud();
            this.onToast("已清空手中托盘");
        });
        this.rootEl.querySelector("#bakery-btn-save")?.addEventListener("click", () => this.saveToCloud(false));
        this.rootEl.querySelector("#btn-kitchen-open-shop")?.addEventListener("click", () => {
            if (this.phase === "playing") {
                this.onToast("营业打烊后才能进入升级商店哦");
                return;
            }
            this.shopFromSummary = this.phase === "summary";
            this.phase = "shop";
            this.showOverlay("shop");
        });

        if (this.canvas) {
            this.canvas.addEventListener("mousemove", e => {
                if (this.phase !== "playing") {
                    this.hoverZone = null;
                    this.canvas.style.cursor = "default";
                    return;
                }
                const p = this.canvasPos(e);
                this.hoverZone = this.hitTest(p.x, p.y);
                this.canvas.style.cursor = this.hoverZone ? "pointer" : "default";
            });
            this.canvas.addEventListener("mouseleave", () => { this.hoverZone = null; });
            this.canvas.addEventListener("click", e => {
                if (this.phase !== "playing") return;
                const p = this.canvasPos(e);
                this.ripples.push({ x: p.x, y: p.y, r: 5, alpha: 0.9 });
                const hit = this.hitTest(p.x, p.y);
                if (hit) this.handleZoneClick(hit, p.x, p.y);
            });
        }
    }

    canvasPos(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: ((e.clientX - rect.left) / rect.width) * W,
            y: ((e.clientY - rect.top) / rect.height) * H
        };
    }

    switchScene(target) {
        if (target === "kitchen") this.markHintSeen("go_kitchen");
        if (target === "dining") this.markHintSeen("go_dining");
        this.scene = target;
        this.sceneFade = 0.55;
        this.hoverZone = null;
        this.updateHud();
    }

    // --- 一次性步骤引导：每个步骤只提示一次，完成后永久不再弹窗 ---
    getSmartHint() {
        const waitingGuests = this.tables.filter(t => t.guest && t.guest.state === "waiting");
        const neededOrders = waitingGuests.map(t => t.guest.order);
        const coinTable = this.tables.findIndex(t => t.coin > 0);
        const ovenLv = this.getLevel("oven");
        const maxOvens = ovenLv >= 2 ? 2 : (ovenLv === 1 ? 1 : 0);
        const activeOvens = this.ovens.slice(0, maxOvens);

        const servableTableIdx = this.tables.findIndex(t =>
            t.guest && t.guest.state === "waiting" &&
            (this.tray.includes(t.guest.order) || this.passWindow.includes(t.guest.order))
        );

        const maybe = (stepKey, zoneId, text) =>
            this.isHintUnseen(stepKey) ? { stepKey, zoneId, text } : null;

        if (this.scene === "dining") {
            if (servableTableIdx >= 0) return maybe("serve_guest", `table_${servableTableIdx}`, "👇 点我上菜!");
            if (coinTable >= 0) return maybe("collect_coin", `table_${coinTable}`, "👇 点我收金币!");
            if (waitingGuests.length > 0) return maybe("go_kitchen", "door_kitchen", "👇 去后厨做餐!");
            return null;
        }

        if (servableTableIdx >= 0) return maybe("go_dining", "door_dining", "👇 做好了! 回餐厅上菜");
        if (activeOvens.some(o => o.state === "burnt")) return maybe("clear_burnt", "oven_0", "👇 点我清理糊蛋糕");
        if (activeOvens.some(o => o.state === "ready") && !this.plate.hasCake) {
            return maybe("take_oven", "oven_0", "👇 烤好了! 点我出炉");
        }

        const primaryOrder = neededOrders[0];
        if (!primaryOrder) return null;

        if (primaryOrder === "berry_cup") {
            if (this.plate.hasBerry && !this.plate.hasCake && !this.plate.hasCoffee) {
                return maybe("plate_berry_cup", "plate", "👇 点我端走草莓杯!");
            }
            if (this.board.readyBerries > 0) return maybe("plate_berry_cup", "plate", "👇 点我装盘草莓杯!");
            if (this.board.hasBerry) return maybe("chop_berry", "board", `👇 连点切草莓 (${this.board.chops}/3)`);
            return maybe("grab_berry", "shelf_berry", "👇 先点我拿草莓");
        }

        if (primaryOrder === "latte") {
            if (this.coffee.state === "ready") return maybe("take_coffee", "coffee", "👇 拿铁好了! 点我端走");
            if (this.coffee.state === "empty" && this.getLevel("coffee") > 0) {
                return maybe("brew_coffee", "coffee", "👇 点我萃取拿铁");
            }
            return null;
        }

        if (primaryOrder === "berry_parfait") {
            if (this.plate.hasBerry && this.plate.hasCoffee) {
                return maybe("combine_parfait", "plate", "👇 点我端走草莓芭菲!");
            }
            if (this.plate.hasBerry && this.coffee.state === "ready") {
                return maybe("combine_parfait", "plate", "👇 点我倒入拿铁合体!");
            }
            if (!this.plate.hasBerry && this.board.readyBerries > 0) {
                return maybe("combine_parfait", "plate", "👇 点我先放草莓进盘");
            }
            if (!this.plate.hasBerry && this.board.hasBerry) {
                return maybe("chop_berry", "board", `👇 连点切草莓 (${this.board.chops}/3)`);
            }
            if (!this.plate.hasBerry && this.board.readyBerries === 0) {
                return maybe("grab_berry", "shelf_berry", "👇 先点我拿草莓");
            }
            if (this.coffee.state === "empty" && this.getLevel("coffee") > 0) {
                return maybe("brew_coffee", "coffee", "👇 点我萃取拿铁");
            }
            return null;
        }

        if (primaryOrder === "berry_cake") {
            if (this.plate.hasCake && this.plate.hasBerry) return maybe("combine_berry_cake", "plate", "👇 点我端走草莓蛋糕!");
            if (this.plate.hasCake && this.board.readyBerries > 0) return maybe("combine_berry_cake", "plate", "👇 点我加草莓合体!");
            if (this.board.hasBerry) return maybe("chop_berry", "board", `👇 连点切草莓 (${this.board.chops}/3)`);
            if (this.board.readyBerries === 0) return maybe("grab_berry", "shelf_berry", "👇 先点我拿草莓");
            if (!this.plate.hasCake && maxOvens > 0 && activeOvens.every(o => o.state === "empty")) {
                return maybe("pour_batter", "shelf_batter", "👇 点我取面糊烤蛋糕");
            }
            return null;
        }

        // cake
        if (this.plate.hasCake) return maybe("plate_cake", "plate", "👇 点我端走蛋糕!");
        if (maxOvens > 0 && activeOvens.every(o => o.state === "empty")) {
            return maybe("pour_batter", "shelf_batter", "👇 点我取面糊进烤箱");
        }
        return null;
    }

    getZones() {
        if (this.scene === "dining") {
            const zones = [
                { id: "door_kitchen", label: "进入后厨", x: 610, y: 118, w: 98, h: 196 },
                { id: "pass_window", label: "吧台传菜区", x: 408, y: 204, w: 184, h: 92 }
            ];
            this.tables.forEach((t, idx) => {
                zones.push({
                    id: `table_${idx}`,
                    tableIdx: idx,
                    label: t.coin > 0 ? `收取 ${t.coin} 金币` : (t.guest ? `给${t.guest.animal.name}上菜` : "空位"),
                    x: t.x - 56,
                    y: t.y - 108,
                    w: 112,
                    h: 132
                });
            });
            return zones;
        }

        return [
            { id: "door_dining", label: "回餐厅", x: 618, y: 34, w: 92, h: 356 },
            { id: "shelf_batter", label: "① 面糊", x: 20, y: 108, w: 108, h: 112 },
            { id: "shelf_berry", label: "② 草莓", x: 20, y: 224, w: 108, h: 132 },
            { id: "board", label: "③ 切草莓案板", x: 148, y: 198, w: 106, h: 74 },
            { id: "plate", label: "④ 装盘台", x: 256, y: 198, w: 98, h: 74 },
            { id: "oven_0", label: "⑤ 烤箱", x: 358, y: 196, w: 86, h: 110 },
            { id: "coffee", label: "⑥ 咖啡机", x: 444, y: 158, w: 82, h: 74 },
            { id: "kitchen_pass", label: "⑦ 传菜窗", x: 530, y: 80, w: 82, h: 168 }
        ];
    }

    hitTest(x, y) {
        const zones = this.getZones();
        for (let i = zones.length - 1; i >= 0; i--) {
            const z = zones[i];
            if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
        }
        return null;
    }

    addEffect(x, y, text, color = "#b83b5e") {
        this.effects.push({ x, y, text, color, life: 1.0 });
    }

    spawnFlyingItem(icon, x1, y1, x2, y2, onArrive = null) {
        this.flyingItems.push({ icon, x1, y1, x2, y2, t: 0, duration: 0.34, onArrive });
    }

    spawnParticles(x, y, color, count = 8) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = 35 + Math.random() * 65;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd - 40,
                r: 2.5 + Math.random() * 3,
                color,
                life: 0.65 + Math.random() * 0.3
            });
        }
    }

    getPlateDishId() {
        if (this.plate.hasCake && this.plate.hasBerry) return "berry_cake";
        if (this.plate.hasBerry && this.plate.hasCoffee) return "berry_parfait";
        if (this.plate.hasCake) return "cake";
        if (this.plate.hasBerry) return "berry_cup";
        return null;
    }

    clearPlate() {
        this.plate.hasCake = false;
        this.plate.hasBerry = false;
        this.plate.hasCoffee = false;
    }

    handleZoneClick(z, cx, cy) {
        if (z.id === "door_kitchen") { this.switchScene("kitchen"); return; }
        if (z.id === "door_dining") { this.switchScene("dining"); return; }

        // --- DINING ---
        if (z.id === "pass_window") {
            if (!this.passWindow.length) {
                this.addEffect(cx, cy, "吧台还没有成品，点右侧去后厨做吧", "#7c5846");
                return;
            }
            if (this.tray.length >= 2) {
                this.addEffect(cx, cy, "托盘满啦 (最多端 2 份)", "#d97706");
                return;
            }
            const dish = this.passWindow.shift();
            this.tray.push(dish);
            this.spawnFlyingItem(DISHES[dish].icon, cx, cy, 360, 395);
            this.addEffect(cx, cy, `端起 ${DISHES[dish].name}`, "#15803d");
            this.updateHud();
            return;
        }

        if (z.id.startsWith("table_")) {
            const t = this.tables[z.tableIdx];
            if (t.coin > 0) {
                this.markHintSeen("collect_coin");
                const earned = t.coin;
                t.coin = 0;
                this.spawnParticles(t.x, t.y - 20, "#facc15", 10);
                for (let c = 0; c < 3; c++) {
                    this.spawnFlyingItem("💰", t.x + (c - 1) * 14, t.y - 20, 620, 18);
                }
                this.dayCoins += earned;
                this.addEffect(t.x, t.y - 44, `+${earned} 💰`, "#d97706");
                this.updateHud();
                return;
            }
            if (t.guest && t.guest.state === "waiting") {
                const trayIdx = this.tray.findIndex(d => d === t.guest.order);
                if (trayIdx >= 0) {
                    this.markHintSeen("serve_guest");
                    const dish = this.tray.splice(trayIdx, 1)[0];
                    this.spawnFlyingItem(DISHES[dish].icon, 360, 390, t.x, t.y - 54, () => this.serveGuest(t, dish));
                    this.updateHud();
                    return;
                }
                const pwIdx = this.passWindow.findIndex(d => d === t.guest.order);
                if (pwIdx >= 0) {
                    this.markHintSeen("serve_guest");
                    const dish = this.passWindow.splice(pwIdx, 1)[0];
                    this.spawnFlyingItem(DISHES[dish].icon, 480, 224, t.x, t.y - 54, () => this.serveGuest(t, dish));
                    this.updateHud();
                    return;
                }
                this.addEffect(t.x, t.y - 68, `需要 ${DISHES[t.guest.order].icon}${DISHES[t.guest.order].name}`, "#e11d48");
            }
            return;
        }

        // --- KITCHEN ---
        if (z.id === "shelf_batter") {
            const ovenLv = this.getLevel("oven");
            if (ovenLv < 1) {
                this.addEffect(cx, cy, "🔒 请先在升级商店解锁「烘焙烤箱」", "#b45309");
                return;
            }
            const maxOvens = ovenLv >= 2 ? 2 : 1;
            const slot = this.ovens.slice(0, maxOvens).find(o => o.state === "empty");
            if (!slot) {
                this.addEffect(cx, cy, "烤箱已满！", "#d97706");
                return;
            }
            this.markHintSeen("pour_batter");
            slot.state = "baking";
            slot.progress = 0;
            slot.burnTimer = 0;
            this.spawnFlyingItem("🥣", 74, 165, 400, 252);
            this.spawnParticles(400, 252, "#fb923c", 7);
            this.addEffect(400, 212, "面糊入炉 🔥", "#ea580c");
            return;
        }

        if (z.id === "shelf_berry") {
            if (this.board.hasBerry) {
                this.addEffect(202, 206, "案板上已有草莓，点案板切！", "#e11d48");
                return;
            }
            this.markHintSeen("grab_berry");
            this.board.hasBerry = true;
            this.board.chops = 0;
            this.spawnFlyingItem("🍓", 74, 286, 202, 232);
            this.addEffect(202, 206, "连点案板 3 下切草莓！", "#e11d48");
            return;
        }

        if (z.id === "board") {
            if (!this.board.hasBerry) {
                this.markHintSeen("grab_berry");
                this.board.hasBerry = true;
                this.board.chops = 1;
                this.board.knifeAnim = 1.0;
                this.spawnFlyingItem("🍓", 74, 286, 202, 232);
                this.spawnParticles(202, 232, "#f43f5e", 8);
                this.addEffect(202, 202, "切! (1/3)", "#e11d48");
                return;
            }
            this.board.chops += 1;
            this.board.knifeAnim = 1.0;
            this.spawnParticles(202, 232, "#f43f5e", 10);
            if (this.board.chops < 3) {
                this.addEffect(202, 202, `切! (${this.board.chops}/3)`, "#e11d48");
            } else {
                this.markHintSeen("chop_berry");
                this.board.hasBerry = false;
                this.board.chops = 0;
                this.board.readyBerries = Math.min(this.getMaxBerries(), this.board.readyBerries + 1);
                this.addEffect(202, 198, "草莓切好啦 🍓✨", "#15803d");
            }
            return;
        }

        if (z.id === "oven_0") {
            const ovenLv = this.getLevel("oven");
            if (ovenLv < 1) {
                this.addEffect(cx, cy, "🔒 烤箱需在升级商店解锁 (55💰)", "#b45309");
                return;
            }
            const maxOvens = ovenLv >= 2 ? 2 : 1;
            const readySlot = this.ovens.slice(0, maxOvens).find(o => o.state === "ready");
            if (readySlot) {
                if (this.plate.hasCake || this.plate.hasCoffee) {
                    this.addEffect(cx, cy, "装盘台正忙，先点装盘台端走！", "#d97706");
                    return;
                }
                this.markHintSeen("take_oven");
                readySlot.state = "empty";
                readySlot.progress = 0;
                this.spawnFlyingItem("🍰", 400, 252, 304, 236, () => {
                    this.plate.hasCake = true;
                    this.plate.bounce = 1.0;
                });
                this.spawnParticles(400, 240, "#fde047", 8);
                this.addEffect(304, 204, "出炉装盘 🍰", "#15803d");
                return;
            }
            const burntSlot = this.ovens.slice(0, maxOvens).find(o => o.state === "burnt");
            if (burntSlot) {
                this.markHintSeen("clear_burnt");
                burntSlot.state = "empty";
                burntSlot.progress = 0;
                burntSlot.burnTimer = 0;
                this.spawnParticles(400, 252, "#64748b", 8);
                this.addEffect(cx, cy, "已清理烤糊蛋糕 💨", "#64748b");
                return;
            }
            const emptySlot = this.ovens.slice(0, maxOvens).find(o => o.state === "empty");
            if (emptySlot) {
                this.markHintSeen("pour_batter");
                emptySlot.state = "baking";
                emptySlot.progress = 0;
                this.spawnFlyingItem("🥣", 74, 165, 400, 252);
                this.addEffect(cx, cy, "放入面糊烘烤 🔥", "#ea580c");
            } else {
                this.addEffect(cx, cy, "正在烘烤中…", "#ea580c");
            }
            return;
        }

        if (z.id === "coffee") {
            const coffeeLv = this.getLevel("coffee");
            if (coffeeLv < 1) {
                this.addEffect(cx, cy, "🔒 咖啡机需在升级商店解锁 (35💰)", "#b45309");
                return;
            }
            if (this.coffee.state === "empty") {
                this.markHintSeen("brew_coffee");
                this.coffee.state = "brewing";
                this.coffee.progress = 0;
                this.addEffect(cx, cy, "现磨萃取拿铁 ☕", "#78350f");
            } else if (this.coffee.state === "ready") {
                const wantsParfait = this.tables.some(t => t.guest?.state === "waiting" && t.guest.order === "berry_parfait");
                if (wantsParfait && this.plate.hasBerry && !this.plate.hasCake && !this.plate.hasCoffee) {
                    this.markHintSeen("combine_parfait");
                    this.coffee.state = "empty";
                    this.coffee.progress = 0;
                    this.spawnFlyingItem("☕", 484, 196, 304, 236, () => {
                        this.plate.hasCoffee = true;
                        this.plate.bounce = 1.0;
                    });
                    this.addEffect(304, 202, "合体成草莓芭菲 🍨", "#9333ea");
                    return;
                }
                if (this.pushFinishedDish("latte", 484, 196)) {
                    this.markHintSeen("take_coffee");
                    this.coffee.state = "empty";
                    this.coffee.progress = 0;
                }
            } else {
                this.addEffect(cx, cy, "咖啡萃取中…", "#78350f");
            }
            return;
        }

        if (z.id === "plate") {
            const waitingOrders = this.tables.filter(t => t.guest?.state === "waiting").map(t => t.guest.order);
            const wantsBerryCake = waitingOrders.includes("berry_cake");
            const wantsParfait = waitingOrders.includes("berry_parfait");
            const wantsPlainCake = waitingOrders.includes("cake");
            const wantsBerryCup = waitingOrders.includes("berry_cup");

            // 1) 空盘：如果有切好的草莓，直接装草莓上盘（用于做鲜切草莓杯或草莓芭菲）
            if (!this.plate.hasCake && !this.plate.hasBerry && !this.plate.hasCoffee) {
                if (this.board.readyBerries > 0) {
                    this.board.readyBerries -= 1;
                    this.spawnFlyingItem("🍓", 202, 232, 304, 236, () => {
                        this.plate.hasBerry = true;
                        this.plate.bounce = 1.0;
                    });
                    this.spawnParticles(304, 234, "#fb7185", 8);
                    this.addEffect(304, 202, "装盘草莓 🍓", "#e11d48");
                    return;
                }
                this.addEffect(cx, cy, "先切草莓或等烤箱烤出蛋糕胚", "#7c5846");
                return;
            }

            // 2) 盘里只有草莓：若有人要草莓芭菲且咖啡好了，直接倒入拿铁合体
            if (this.plate.hasBerry && !this.plate.hasCake && !this.plate.hasCoffee) {
                if (wantsParfait && this.coffee.state === "ready" && !wantsBerryCup) {
                    this.markHintSeen("combine_parfait");
                    this.coffee.state = "empty";
                    this.coffee.progress = 0;
                    this.spawnFlyingItem("☕", 484, 196, 304, 236, () => {
                        this.plate.hasCoffee = true;
                        this.plate.bounce = 1.0;
                    });
                    this.spawnParticles(304, 234, "#c084fc", 9);
                    this.addEffect(304, 202, "合体成草莓芭菲 🍨", "#9333ea");
                    return;
                }
                if (this.pushFinishedDish("berry_cup", 304, 234)) {
                    this.markHintSeen("plate_berry_cup");
                    this.clearPlate();
                }
                return;
            }

            // 3) 盘里有蛋糕胚但没草莓：按需自动合体草莓蛋糕
            if (this.plate.hasCake && !this.plate.hasBerry && this.board.readyBerries > 0) {
                if (wantsBerryCake || !wantsPlainCake) {
                    this.markHintSeen("combine_berry_cake");
                    this.board.readyBerries -= 1;
                    this.spawnFlyingItem("🍓", 202, 232, 304, 236, () => {
                        this.plate.hasBerry = true;
                        this.plate.bounce = 1.0;
                    });
                    this.spawnParticles(304, 234, "#fb7185", 9);
                    this.addEffect(304, 202, "合体成草莓蛋糕 🎂", "#e11d48");
                    return;
                }
            }

            // 4) 端走当前成品
            const dishId = this.getPlateDishId();
            if (dishId && this.pushFinishedDish(dishId, 304, 234)) {
                if (dishId === "cake") this.markHintSeen("plate_cake");
                if (dishId === "berry_cake") this.markHintSeen("combine_berry_cake");
                if (dishId === "berry_parfait") this.markHintSeen("combine_parfait");
                this.clearPlate();
            }
            return;
        }

        if (z.id === "kitchen_pass") {
            const cap = this.getPassCapacity();
            const dishId = this.getPlateDishId();
            if (dishId) {
                if (this.passWindow.length >= cap) {
                    this.addEffect(cx, cy, `传菜窗满啦 (${cap}格)！`, "#d97706");
                    return;
                }
                this.clearPlate();
                this.spawnFlyingItem(DISHES[dishId].icon, 304, 234, 566, 206, () => {
                    this.passWindow.push(dishId);
                    this.updateHud();
                });
                this.addEffect(566, 174, `放上传菜窗 ${DISHES[dishId].icon}`, "#15803d");
            } else if (this.tray.length > 0 && this.passWindow.length < cap) {
                const d = this.tray.pop();
                this.passWindow.push(d);
                this.addEffect(566, 174, `放到传菜窗 ${DISHES[d].icon}`, "#15803d");
                this.updateHud();
            } else {
                this.addEffect(cx, cy, "做好餐品后放这里传去前台", "#7c5846");
            }
        }
    }

    pushFinishedDish(dishId, fx, fy) {
        const cap = this.getPassCapacity();
        if (this.hasUpgrade("conveyor") && this.passWindow.length < cap) {
            this.spawnFlyingItem(DISHES[dishId].icon, fx, fy, 566, 206, () => {
                this.passWindow.push(dishId);
                this.updateHud();
            });
            this.addEffect(566, 172, `${DISHES[dishId].icon} 传送带直达前台！`, "#0284c7");
            return true;
        }
        if (this.tray.length < 2) {
            this.tray.push(dishId);
            this.spawnFlyingItem(DISHES[dishId].icon, fx, fy, 360, 395);
            this.addEffect(fx, fy - 24, `端上托盘 ${DISHES[dishId].icon}`, "#15803d");
            this.updateHud();
            return true;
        }
        if (this.passWindow.length < cap) {
            this.spawnFlyingItem(DISHES[dishId].icon, fx, fy, 566, 206, () => {
                this.passWindow.push(dishId);
                this.updateHud();
            });
            this.addEffect(566, 172, `放到传菜窗 ${DISHES[dishId].icon}`, "#15803d");
            return true;
        }
        this.addEffect(fx, fy - 24, "托盘和传菜窗都满啦！", "#d97706");
        return false;
    }

    serveGuest(table, dishId) {
        const g = table.guest;
        if (!g) return;
        g.state = "eating";
        g.eatTimer = 2.0;
        g.servedDish = dishId;
        this.dayServed += 1;
        this.addEffect(table.x, table.y - 74, "太好吃啦！💗", "#e11d48");
        this.spawnParticles(table.x, table.y - 45, "#f472b6", 12);
        this.updateHud();
    }

    spawnCustomer() {
        const freeIndices = this.tables
            .map((t, idx) => (!t.guest && !this.walkingGuests.some(w => w.targetTable === idx && w.mode === "in") ? idx : -1))
            .filter(idx => idx >= 0);
        if (!freeIndices.length) return;

        const seatIdx = freeIndices[Math.floor(Math.random() * freeIndices.length)];
        const animal = GUEST_PROFILES[Math.floor(Math.random() * GUEST_PROFILES.length)];
        const menu = this.getActiveMenu();
        const order = menu[Math.floor(Math.random() * menu.length)];

        const serverLv = this.getLevel("cat_server");
        const patienceMult = serverLv >= 3 ? 1.4 : (serverLv === 2 ? 1.2 : 1.0);
        const maxPatience = Math.max(28, 44 - this.progress.day * 1.4) * patienceMult;

        this.walkingGuests.push({
            mode: "in",
            animal,
            order,
            x: -24,
            y: 336,
            targetTable: seatIdx,
            tx: this.tables[seatIdx].x,
            ty: this.tables[seatIdx].y,
            patience: maxPatience,
            maxPatience
        });
    }

    loop(now) {
        if (!this.active) return;
        const dt = Math.min(0.1, (now - this.lastTs) / 1000);
        this.lastTs = now;
        this.tick += 1;

        if (this.sceneFade > 0) this.sceneFade = Math.max(0, this.sceneFade - dt * 3.2);
        if (this.board.knifeAnim > 0) this.board.knifeAnim = Math.max(0, this.board.knifeAnim - dt * 5.5);
        if (this.plate.bounce > 0) this.plate.bounce = Math.max(0, this.plate.bounce - dt * 4.5);

        if (this.phase === "playing") {
            this.updateSimulation(dt);
        }
        this.renderCanvas();
        this.rafId = requestAnimationFrame(ts => this.loop(ts));
    }

    updateSimulation(dt) {
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        if (this.timeLeft <= 0) {
            this.endDay();
            return;
        }

        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
            this.spawnCustomer();
            this.spawnTimer = Math.max(4.4, 7.8 - this.progress.day * 0.45);
        }

        // Flying item tweens
        for (let i = this.flyingItems.length - 1; i >= 0; i--) {
            const f = this.flyingItems[i];
            f.t += dt / f.duration;
            if (f.t >= 1) {
                const cb = f.onArrive;
                this.flyingItems.splice(i, 1);
                if (cb) cb();
            }
        }

        // Ripples
        for (let i = this.ripples.length - 1; i >= 0; i--) {
            this.ripples[i].r += 85 * dt;
            this.ripples[i].alpha -= 2.4 * dt;
            if (this.ripples[i].alpha <= 0) this.ripples.splice(i, 1);
        }

        // Walking guests
        for (let i = this.walkingGuests.length - 1; i >= 0; i--) {
            const w = this.walkingGuests[i];
            const dx = w.tx - w.x;
            const dy = w.ty - w.y;
            const dist = Math.hypot(dx, dy);
            const speed = 170 * dt;
            if (dist <= speed) {
                if (w.mode === "in") {
                    this.tables[w.targetTable].guest = {
                        animal: w.animal,
                        order: w.order,
                        state: "waiting",
                        patience: w.patience,
                        maxPatience: w.maxPatience,
                        eatTimer: 0,
                        servedDish: null
                    };
                }
                this.walkingGuests.splice(i, 1);
            } else {
                w.x += (dx / dist) * speed;
                w.y += (dy / dist) * speed;
            }
        }

        // Seated guests
        const cashierLv = this.getLevel("cat_cashier");
        const tipMult = [1.0, 1.15, 1.3, 1.5][cashierLv] || 1.0;
        for (const t of this.tables) {
            const g = t.guest;
            if (!g) continue;
            if (g.state === "waiting") {
                g.patience -= dt;
                if (g.patience <= 0) {
                    this.dayMissed += 1;
                    this.walkingGuests.push({
                        mode: "out", angry: true, animal: g.animal,
                        x: t.x, y: t.y, tx: -32, ty: 336
                    });
                    t.guest = null;
                }
            } else if (g.state === "eating") {
                g.eatTimer -= dt;
                if (g.eatTimer <= 0) {
                    const price = DISHES[g.servedDish]?.price || 25;
                    const baseTip = g.patience / g.maxPatience > 0.5 ? 6 : 0;
                    t.coin += Math.round((price + baseTip) * tipMult);
                    this.walkingGuests.push({
                        mode: "out", angry: false, animal: g.animal,
                        x: t.x, y: t.y, tx: -32, ty: 336
                    });
                    t.guest = null;
                }
            }
        }

        // Ovens (3-tier speed: 3.6s -> 2.2s -> 1.2s + auto-plate at Lv.3)
        const ovenLv = this.getLevel("oven");
        if (ovenLv > 0) {
            const bakeSpeed = [0, 1 / 3.6, 1 / 2.2, 1 / 1.2][ovenLv];
            const noBurn = ovenLv >= 2;
            const maxOvens = ovenLv >= 2 ? 2 : 1;
            for (let i = 0; i < maxOvens; i++) {
                const o = this.ovens[i];
                if (o.state === "baking") {
                    o.progress += dt * bakeSpeed;
                    if (o.progress >= 1) {
                        o.progress = 1;
                        o.state = "ready";
                        o.burnTimer = 0;
                        // Lv.3 涡轮烤箱：若装盘台为空则自动出炉装盘
                        if (ovenLv >= 3 && !this.plate.hasCake && !this.plate.hasCoffee) {
                            o.state = "empty";
                            o.progress = 0;
                            this.plate.hasCake = true;
                            this.plate.bounce = 1.0;
                        }
                    }
                } else if (o.state === "ready" && !noBurn) {
                    o.burnTimer += dt;
                    if (o.burnTimer >= 10.0) o.state = "burnt";
                }
            }
        }

        // Coffee machine (3-tier speed: 2.6s -> 1.5s -> 0.8s + auto-refill at Lv.3)
        const coffeeLv = this.getLevel("coffee");
        if (coffeeLv > 0) {
            const brewSpeed = [0, 1 / 2.6, 1 / 1.5, 1 / 0.8][coffeeLv];
            if (this.coffee.state === "brewing") {
                this.coffee.progress += dt * brewSpeed;
                if (this.coffee.progress >= 1) {
                    this.coffee.progress = 1;
                    this.coffee.state = "ready";
                }
            } else if (coffeeLv >= 3 && this.coffee.state === "empty") {
                this.coffee.state = "brewing";
                this.coffee.progress = 0;
            }
        }

        // 1) Auto Chopper (Lv.1: 2.2s / Lv.2: 1.2s / Lv.3: 0.6s)
        const chopLv = this.getLevel("auto_chopper");
        if (chopLv > 0 && this.board.readyBerries < this.getMaxBerries()) {
            const chopInterval = [0, 2.2, 1.2, 0.6][chopLv];
            this.autoTimers.chopper += dt;
            if (this.autoTimers.chopper >= chopInterval) {
                this.autoTimers.chopper = 0;
                this.board.readyBerries += 1;
                this.board.knifeAnim = 0.8;
                if (this.scene === "kitchen") this.addEffect(202, 204, "自动切好 🍓", "#15803d");
            }
        }

        // 2) Cat Cashier (Lv.1: 1.6s / Lv.2: 0.85s / Lv.3: 0.35s)
        if (cashierLv > 0) {
            const cashierInterval = [0, 1.6, 0.85, 0.35][cashierLv];
            this.autoTimers.cashier += dt;
            if (this.autoTimers.cashier >= cashierInterval) {
                this.autoTimers.cashier = 0;
                for (const t of this.tables) {
                    if (t.coin > 0) {
                        const amt = t.coin;
                        t.coin = 0;
                        this.dayCoins += amt;
                        if (this.scene === "dining") {
                            this.spawnFlyingItem("💰", t.x, t.y - 20, 620, 18);
                            this.addEffect(t.x, t.y - 36, `布丁收银 +${amt}💰`, "#d97706");
                        }
                    }
                }
            }
        }

        // 3) Smart Conveyor Lv.2+ auto-clears ready plate/coffee to pass window (1.0s / 0.45s)
        const convLv = this.getLevel("conveyor");
        const passCap = this.getPassCapacity();
        if (convLv >= 2 && this.passWindow.length < passCap) {
            const convInterval = convLv >= 3 ? 0.45 : 1.0;
            this.autoTimers.conveyor += dt;
            if (this.autoTimers.conveyor >= convInterval) {
                this.autoTimers.conveyor = 0;
                const waitingOrders = this.tables.filter(t => t.guest?.state === "waiting").map(t => t.guest.order);
                const plateDish = this.getPlateDishId();
                if (plateDish && waitingOrders.includes(plateDish)) {
                    this.passWindow.push(plateDish);
                    this.clearPlate();
                    if (this.scene === "kitchen") this.addEffect(566, 174, `传送带送出 ${DISHES[plateDish].icon}`, "#0284c7");
                } else if (this.coffee.state === "ready" && waitingOrders.includes("latte")) {
                    this.passWindow.push("latte");
                    this.coffee.state = "empty";
                    this.coffee.progress = 0;
                    if (this.scene === "kitchen") this.addEffect(566, 174, "传送带送出 ☕", "#0284c7");
                }
            }
        }

        // 4) Cat Prep (Lv.1: 2.4s / Lv.2: 1.3s / Lv.3: 0.65s) — supports all 5 recipes!
        const prepLv = this.getLevel("cat_prep");
        if (prepLv > 0) {
            const prepInterval = [0, 2.4, 1.3, 0.65][prepLv];
            this.autoTimers.prep += dt;
            if (this.autoTimers.prep >= prepInterval) {
                this.autoTimers.prep = 0;
                this.runAutoPrepStep(passCap, ovenLv, coffeeLv);
            }
        }

        // 5) Cat Server (Lv.1: 1.8s / Lv.2: 0.95s / Lv.3: 0.4s)
        const serverLv = this.getLevel("cat_server");
        if (serverLv > 0) {
            const serverInterval = [0, 1.8, 0.95, 0.4][serverLv];
            this.autoTimers.server += dt;
            if (this.autoTimers.server >= serverInterval) {
                this.autoTimers.server = 0;
                for (const t of this.tables) {
                    if (t.guest && t.guest.state === "waiting") {
                        const idx = this.passWindow.findIndex(d => d === t.guest.order);
                        if (idx >= 0) {
                            const dish = this.passWindow.splice(idx, 1)[0];
                            this.serveGuest(t, dish);
                            break;
                        }
                    }
                }
            }
        }

        // Particles & floating texts
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 180 * dt;
            p.life -= dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
        for (let i = this.effects.length - 1; i >= 0; i--) {
            this.effects[i].y -= 28 * dt;
            this.effects[i].life -= dt * 1.1;
            if (this.effects[i].life <= 0) this.effects.splice(i, 1);
        }

        if (this.tick % 10 === 0) this.updateHud();
    }

    runAutoPrepStep(passCap, ovenLv, coffeeLv) {
        const waitingOrders = this.tables.filter(t => t.guest?.state === "waiting").map(t => t.guest.order);
        const maxOvens = ovenLv >= 2 ? 2 : (ovenLv === 1 ? 1 : 0);

        // 1. 优先把已完成且客人需要的盘中成品送上传菜窗
        const plateDish = this.getPlateDishId();
        if (plateDish && this.passWindow.length < passCap) {
            if (plateDish === "cake" && waitingOrders.includes("berry_cake") && !waitingOrders.includes("cake") && this.board.readyBerries > 0) {
                this.board.readyBerries -= 1;
                this.plate.hasBerry = true;
                return;
            }
            if (plateDish === "berry_cup" && waitingOrders.includes("berry_parfait") && !waitingOrders.includes("berry_cup") && this.coffee.state === "ready") {
                this.coffee.state = "empty";
                this.coffee.progress = 0;
                this.plate.hasCoffee = true;
                return;
            }
            this.passWindow.push(plateDish);
            this.clearPlate();
            return;
        }

        // 2. 咖啡机好了且需要拿铁，直接送传菜窗
        if (coffeeLv > 0 && this.coffee.state === "ready" && waitingOrders.includes("latte") && this.passWindow.length < passCap) {
            this.passWindow.push("latte");
            this.coffee.state = "empty";
            this.coffee.progress = 0;
            return;
        }

        // 3. 烤箱烤好则出炉到空盘
        if (maxOvens > 0 && !this.plate.hasCake && !this.plate.hasCoffee) {
            const readyOven = this.ovens.slice(0, maxOvens).find(o => o.state === "ready");
            if (readyOven) {
                readyOven.state = "empty";
                readyOven.progress = 0;
                this.plate.hasCake = true;
                return;
            }
        }

        // 4. 空盘按需放草莓（草莓杯或草莓芭菲）
        if (!this.plate.hasCake && !this.plate.hasBerry && !this.plate.hasCoffee && this.board.readyBerries > 0) {
            if (waitingOrders.includes("berry_cup") || waitingOrders.includes("berry_parfait")) {
                this.board.readyBerries -= 1;
                this.plate.hasBerry = true;
                return;
            }
        }

        // 5. 空烤箱自动放面糊
        if (maxOvens > 0 && (waitingOrders.includes("cake") || waitingOrders.includes("berry_cake"))) {
            const emptyOven = this.ovens.slice(0, maxOvens).find(o => o.state === "empty");
            if (emptyOven) {
                emptyOven.state = "baking";
                emptyOven.progress = 0;
                return;
            }
        }

        // 6. 空咖啡机自动萃取
        if (coffeeLv > 0 && this.coffee.state === "empty" && (waitingOrders.includes("latte") || waitingOrders.includes("berry_parfait"))) {
            this.coffee.state = "brewing";
            this.coffee.progress = 0;
        }
    }

    updateHud() {
        const dayEl = this.rootEl.querySelector("#kitchen-hud-day");
        const timeEl = this.rootEl.querySelector("#kitchen-hud-time");
        const coinEl = this.rootEl.querySelector("#kitchen-hud-coins");
        const sceneBtn = this.rootEl.querySelector("#btn-switch-scene");
        const trayEl = this.rootEl.querySelector("#kitchen-tray");
        const orderBar = this.rootEl.querySelector("#kitchen-orders-bar");

        if (dayEl) dayEl.textContent = `第 ${this.progress.day} 天`;
        if (timeEl) timeEl.textContent = `${Math.ceil(this.timeLeft)}s`;
        if (coinEl) coinEl.textContent = this.progress.coins + (this.phase === "playing" ? this.dayCoins : 0);
        if (sceneBtn) sceneBtn.textContent = this.scene === "dining" ? "🚪 进入后厨" : "🚪 回到餐厅";
        if (trayEl) {
            trayEl.textContent = this.tray.length
                ? this.tray.map(d => `${DISHES[d].icon}${DISHES[d].name}`).join(" + ")
                : "空托盘";
        }
        if (orderBar) {
            const waiting = this.tables.filter(t => t.guest && t.guest.state === "waiting");
            if (!waiting.length) {
                orderBar.innerHTML = `<span class="ko-empty">✨ 正在等待下一位小动物进店…</span>`;
            } else {
                orderBar.innerHTML = waiting.map(t => {
                    const d = DISHES[t.guest.order];
                    const urgent = t.guest.patience / t.guest.maxPatience < 0.3;
                    return `
                        <div class="ko-ticket ${urgent ? "urgent" : ""}">
                            <span class="ko-dish">${d.icon} <strong>${t.guest.animal.name}要${d.name}</strong></span>
                            <span class="ko-formula">${d.recipe}</span>
                        </div>
                    `;
                }).join("");
            }
        }
    }

    // --- Rendering ---
    drawPill(ctx, x, y, w, h, bg, border = "rgba(92,61,46,0.35)") {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, h / 2);
        ctx.fillStyle = bg;
        ctx.fill();
        if (border) {
            ctx.strokeStyle = border;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }
    }

    drawCatSprite(ctx, spriteKey, x, y, height = 96, hop = 0, tilt = 0) {
        const img = this.images[spriteKey];
        ctx.fillStyle = "rgba(62, 38, 22, 0.22)";
        ctx.beginPath();
        ctx.ellipse(x, y + 4, height * 0.34, height * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
        if (!img || !img.complete || !img.naturalWidth) return;
        const w = (img.naturalWidth / img.naturalHeight) * height;
        ctx.save();
        ctx.translate(x, y + hop);
        if (tilt) ctx.rotate(tilt);
        ctx.drawImage(img, -w / 2, -height, w, height);
        ctx.restore();
    }

    drawRingProgress(ctx, cx, cy, r, pct, color = "#22c55e") {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.fill();
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, pct));
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.stroke();
    }

    drawSteam(ctx, x, y, dark = false) {
        ctx.save();
        ctx.strokeStyle = dark ? "rgba(71, 85, 105, 0.72)" : "rgba(255, 255, 255, 0.8)";
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        for (let i = 0; i < 3; i++) {
            const ox = x - 12 + i * 12;
            const wave = Math.sin(this.tick * 0.12 + i * 1.4) * 5;
            const lift = ((this.tick * 0.7 + i * 9) % 24);
            ctx.globalAlpha = Math.max(0, 1 - lift / 24);
            ctx.beginPath();
            ctx.moveTo(ox, y - lift);
            ctx.quadraticCurveTo(ox + wave, y - 9 - lift, ox - wave * 0.5, y - 18 - lift);
            ctx.stroke();
        }
        ctx.restore();
    }

    drawStationTag(ctx, cx, y, text, locked = false) {
        ctx.font = "bold 11px -apple-system, sans-serif";
        const tw = ctx.measureText(text).width + 16;
        this.drawPill(
            ctx, cx - tw / 2, y, tw, 20,
            locked ? "rgba(71, 85, 105, 0.88)" : "rgba(62, 38, 22, 0.78)",
            locked ? "rgba(203, 213, 225, 0.6)" : "rgba(255, 232, 204, 0.6)"
        );
        ctx.fillStyle = locked ? "#e2e8f0" : "#fffaf0";
        ctx.fillText(text, cx - tw / 2 + 8, y + 14);
    }

    renderCanvas() {
        const ctx = this.ctx;
        if (!ctx) return;
        ctx.clearRect(0, 0, W, H);

        if (this.scene === "dining") this.renderDining(ctx);
        else this.renderKitchen(ctx);

        // Hover glow highlight
        if (this.hoverZone && this.phase === "playing") {
            const z = this.hoverZone;
            ctx.save();
            ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
            ctx.strokeStyle = "rgba(255, 245, 220, 0.92)";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(z.x, z.y, z.w, z.h, 12);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // One-time smart bouncing step pointer
        if (this.phase === "playing") {
            const hint = this.getSmartHint();
            if (hint) {
                const targetZone = this.getZones().find(z => z.id === hint.zoneId);
                if (targetZone) {
                    const bob = Math.sin(this.tick * 0.16) * 5;
                    const cx = targetZone.x + targetZone.w / 2;
                    const py = Math.max(12, targetZone.y - 26 + bob);
                    ctx.font = "bold 12px -apple-system, sans-serif";
                    const tw = ctx.measureText(hint.text).width + 20;
                    const px = Math.max(8, Math.min(W - tw - 8, cx - tw / 2));
                    this.drawPill(ctx, px, py, tw, 24, "#fff1f2", "#e11d48");
                    ctx.fillStyle = "#be123c";
                    ctx.fillText(hint.text, px + 10, py + 16);
                }
            }
        }

        // Click ripples
        for (const r of this.ripples) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, r.alpha);
            ctx.strokeStyle = "#fffbeb";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Parabolic flying food & coins
        ctx.font = "28px sans-serif";
        for (const f of this.flyingItems) {
            const t = Math.min(1, f.t);
            const x = f.x1 + (f.x2 - f.x1) * t;
            const arc = Math.sin(t * Math.PI) * 58;
            const y = f.y1 + (f.y2 - f.y1) * t - arc;
            ctx.fillText(f.icon, x - 14, y + 10);
        }

        // Particles
        for (const p of this.particles) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        // Floating feedback text
        ctx.font = "bold 14px -apple-system, sans-serif";
        for (const ef of this.effects) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, ef.life);
            ctx.fillStyle = "rgba(255,255,255,0.92)";
            ctx.fillText(ef.text, ef.x - 32 + 1, ef.y + 1);
            ctx.fillStyle = ef.color;
            ctx.fillText(ef.text, ef.x - 32, ef.y);
            ctx.restore();
        }

        if (this.sceneFade > 0) {
            ctx.fillStyle = `rgba(255, 248, 238, ${this.sceneFade.toFixed(2)})`;
            ctx.fillRect(0, 0, W, H);
        }
    }

    renderDining(ctx) {
        const bg = this.images.bgDining;
        if (bg && bg.complete && bg.naturalWidth) ctx.drawImage(bg, 0, 0, W, H);
        else { ctx.fillStyle = "#f9ecdc"; ctx.fillRect(0, 0, W, H); }

        this.drawStationTag(ctx, 660, 146, "🚪 去后厨 →");

        const convLv = this.getLevel("conveyor");
        if (convLv > 0) {
            ctx.fillStyle = "rgba(71, 85, 105, 0.78)";
            ctx.beginPath();
            ctx.roundRect(418, 230, 164, 12, 6);
            ctx.fill();
            ctx.fillStyle = "#e2e8f0";
            const spd = convLv * 2;
            const shift = (this.tick * spd) % 18;
            for (let cx = 424 + shift; cx < 576; cx += 18) ctx.fillRect(cx, 233, 6, 6);
        }

        this.passWindow.forEach((dish, i) => {
            const dx = 426 + i * 28;
            const dy = 228;
            ctx.fillStyle = "rgba(255,255,255,0.92)";
            ctx.beginPath();
            ctx.ellipse(dx + 10, dy + 4, 15, 6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = "22px sans-serif";
            ctx.fillText(DISHES[dish].icon, dx - 2, dy + 4);
        });

        if (this.hasUpgrade("cat_cashier")) {
            this.drawCatSprite(ctx, "pudding", 456, 224, 58, Math.sin(this.tick * 0.12) * 1.8);
        }
        if (this.hasUpgrade("cat_server")) {
            const serverSpd = 0.025 + this.getLevel("cat_server") * 0.015;
            const sx = 280 + Math.sin(this.tick * serverSpd) * 150;
            this.drawCatSprite(ctx, "sesame", sx, 386, 66, Math.abs(Math.sin(this.tick * 0.22)) * -5);
        }

        for (const t of this.tables) {
            if (t.guest) {
                const g = t.guest;
                const hop = g.state === "eating" ? Math.abs(Math.sin(this.tick * 0.24)) * -8 : Math.sin(this.tick * 0.07) * 1.5;
                this.drawCatSprite(ctx, g.animal.sprite, t.x, t.y, 92, hop);

                if (g.state === "waiting") {
                    this.drawPill(ctx, t.x - 38, t.y - 134, 76, 36, "rgba(255, 252, 248, 0.96)", "#e8b490");
                    ctx.font = "20px sans-serif";
                    ctx.fillText(DISHES[g.order].icon, t.x - 10, t.y - 112);

                    const pct = Math.max(0, g.patience / g.maxPatience);
                    ctx.fillStyle = "#e2e8f0";
                    ctx.fillRect(t.x - 28, t.y - 103, 56, 4);
                    ctx.fillStyle = pct > 0.45 ? "#22c55e" : (pct > 0.2 ? "#f59e0b" : "#ef4444");
                    ctx.fillRect(t.x - 28, t.y - 103, 56 * pct, 4);
                } else if (g.state === "eating") {
                    this.drawPill(ctx, t.x - 30, t.y - 126, 60, 28, "rgba(255, 241, 242, 0.95)", "#fda4af");
                    ctx.font = "18px sans-serif";
                    ctx.fillText(`${DISHES[g.servedDish].icon}💗`, t.x - 20, t.y - 106);
                }
            }

            if (t.coin > 0) {
                const bob = Math.sin(this.tick * 0.14) * 3;
                this.drawPill(ctx, t.x - 30, t.y - 26 + bob, 60, 26, "rgba(254, 240, 138, 0.96)", "#d97706");
                ctx.fillStyle = "#92400e";
                ctx.font = "bold 13px -apple-system, sans-serif";
                ctx.fillText(`💰${t.coin}`, t.x - 20, t.y - 9 + bob);
            }
        }

        for (const w of this.walkingGuests) {
            const hop = Math.abs(Math.sin(this.tick * 0.26)) * -9;
            const tilt = Math.sin(this.tick * 0.26) * 0.08;
            this.drawCatSprite(ctx, w.animal.sprite, w.x, w.y, 88, hop, tilt);
            if (w.angry) {
                ctx.font = "20px sans-serif";
                ctx.fillText("💢", w.x + 18, w.y - 78);
            }
        }
    }

    renderKitchen(ctx) {
        const bg = this.images.bgKitchen;
        if (bg && bg.complete && bg.naturalWidth) ctx.drawImage(bg, 0, 0, W, H);
        else { ctx.fillStyle = "#f9ecdc"; ctx.fillRect(0, 0, W, H); }

        const ovenLv = this.getLevel("oven");
        const coffeeLv = this.getLevel("coffee");

        this.drawStationTag(ctx, 74, 198, ovenLv > 0 ? "① 面糊" : "🔒 ① 面糊", ovenLv === 0);
        this.drawStationTag(ctx, 74, 336, "② 草莓");
        this.drawStationTag(ctx, 200, 278, "③ 切草莓案板");
        this.drawStationTag(ctx, 304, 278, "④ 装盘台");
        this.drawStationTag(ctx, 402, 308, ovenLv > 0 ? `⑤ 烤箱 Lv.${ovenLv}` : "🔒 商店解锁烤箱", ovenLv === 0);
        this.drawStationTag(ctx, 485, 232, coffeeLv > 0 ? `⑥ 咖啡机 Lv.${coffeeLv}` : "🔒 解锁咖啡机", coffeeLv === 0);
        this.drawStationTag(ctx, 568, 250, `⑦ 传菜窗 (${this.passWindow.length}/${this.getPassCapacity()})`);
        this.drawStationTag(ctx, 664, 54, "← 回餐厅");

        if (this.hasUpgrade("cat_prep")) {
            this.drawCatSprite(ctx, "mochi", 268, 214, 62, Math.sin(this.tick * 0.12) * 2);
        }

        // Chopping board
        if (this.board.hasBerry) {
            ctx.font = "28px sans-serif";
            ctx.fillText("🍓", 186, 244);
            this.drawPill(ctx, 162, 248, 76, 20, "rgba(255, 241, 242, 0.95)", "#f43f5e");
            ctx.fillStyle = "#be123c";
            ctx.font = "bold 11px -apple-system, sans-serif";
            ctx.fillText(`切 ${this.board.chops}/3 下`, 176, 262);
        }
        if (this.board.knifeAnim > 0) {
            ctx.save();
            ctx.translate(216, 232);
            ctx.rotate(-0.9 * this.board.knifeAnim);
            ctx.font = "26px sans-serif";
            ctx.fillText("🔪", -14, -4);
            ctx.restore();
        }
        if (this.board.readyBerries > 0) {
            this.drawPill(ctx, 166, 182, 70, 20, "rgba(240, 253, 244, 0.95)", "#22c55e");
            ctx.fillStyle = "#15803d";
            ctx.font = "bold 11px -apple-system, sans-serif";
            ctx.fillText(`切好🍓 ×${this.board.readyBerries}`, 174, 196);
        }

        // Assembly plate
        const plateDish = this.getPlateDishId();
        if (plateDish) {
            const lift = Math.sin(this.plate.bounce * Math.PI) * 10;
            ctx.fillStyle = "rgba(255,255,255,0.94)";
            ctx.beginPath();
            ctx.ellipse(304, 244, 24, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = "28px sans-serif";
            ctx.fillText(DISHES[plateDish].icon, 290, 244 - lift);
        }

        // Ovens (locked badge if Lv.0)
        if (ovenLv === 0) {
            ctx.fillStyle = "rgba(30, 41, 59, 0.52)";
            ctx.beginPath();
            ctx.roundRect(366, 212, 72, 78, 10);
            ctx.fill();
            ctx.font = "26px sans-serif";
            ctx.fillText("🔒", 388, 260);
        } else {
            const maxOvens = ovenLv >= 2 ? 2 : 1;
            for (let i = 0; i < maxOvens; i++) {
                const o = this.ovens[i];
                const ox = maxOvens === 2 ? (384 + i * 36) : 402;
                const oy = 258;
                if (o.state === "baking") {
                    ctx.fillStyle = "rgba(251, 146, 60, 0.36)";
                    ctx.beginPath();
                    ctx.arc(ox, oy, 22, 0, Math.PI * 2);
                    ctx.fill();
                    this.drawRingProgress(ctx, ox, oy, 15, o.progress, "#f97316");
                    this.drawSteam(ctx, ox, oy - 36, false);
                } else if (o.state === "ready") {
                    this.drawRingProgress(ctx, ox, oy, 15, 1, "#22c55e");
                    ctx.font = "18px sans-serif";
                    ctx.fillText("🍰", ox - 9, oy + 6);
                    this.drawSteam(ctx, ox, oy - 36, false);
                } else if (o.state === "burnt") {
                    this.drawRingProgress(ctx, ox, oy, 15, 1, "#475569");
                    ctx.font = "16px sans-serif";
                    ctx.fillText("💨", ox - 8, oy + 6);
                    this.drawSteam(ctx, ox, oy - 36, true);
                }
            }
        }

        // Coffee machine (locked badge if Lv.0)
        if (coffeeLv === 0) {
            ctx.fillStyle = "rgba(30, 41, 59, 0.52)";
            ctx.beginPath();
            ctx.roundRect(452, 166, 66, 56, 10);
            ctx.fill();
            ctx.font = "24px sans-serif";
            ctx.fillText("🔒", 472, 204);
        } else if (this.coffee.state === "brewing") {
            this.drawRingProgress(ctx, 484, 196, 14, this.coffee.progress, "#92400e");
            this.drawSteam(ctx, 484, 166, false);
        } else if (this.coffee.state === "ready") {
            this.drawRingProgress(ctx, 484, 196, 14, 1, "#22c55e");
            ctx.font = "17px sans-serif";
            ctx.fillText("☕", 475, 202);
            this.drawSteam(ctx, 484, 166, false);
        }

        // Pass-through window
        if (this.hasUpgrade("conveyor")) {
            ctx.fillStyle = "rgba(71, 85, 105, 0.78)";
            ctx.beginPath();
            ctx.roundRect(534, 214, 74, 10, 5);
            ctx.fill();
        }
        this.passWindow.forEach((d, i) => {
            ctx.font = "20px sans-serif";
            ctx.fillText(DISHES[d].icon, 534 + (i % 3) * 24, 212 - Math.floor(i / 3) * 24);
        });
    }
}
