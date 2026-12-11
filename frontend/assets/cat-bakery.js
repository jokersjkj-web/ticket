import { api } from "./api.js?v=20261211d";

const GAME_CODE = "cat-kitchen-v2";
const W = 720;
const H = 405;
const DAY_DURATION = 75;

const ASSETS = {
    bgDining: "./assets/bakery/bg-cafe.jpg?v=20261211d",
    bgKitchen: "./assets/bakery/bg-kitchen.jpg?v=20261211d",
    pudding: "./assets/bakery/cat-pudding.png?v=20261211d",
    marshmallow: "./assets/bakery/cat-marshmallow.png?v=20261211d",
    mochi: "./assets/bakery/cat-mochi.png?v=20261211d",
    sesame: "./assets/bakery/cat-sesame.png?v=20261211d"
};

const DISHES = {
    cake: {
        id: "cake",
        name: "香草蛋糕",
        icon: "🍰",
        price: 25,
        recipe: "🥣面糊 → 🔥烤箱 → 🍽️装盘"
    },
    berry_cake: {
        id: "berry_cake",
        name: "草莓蛋糕",
        icon: "🍓🍰",
        price: 42,
        recipe: "🍰烤蛋糕胚 + 🍓切草莓(3下) → 🍽️合体"
    },
    latte: {
        id: "latte",
        name: "云朵拿铁",
        icon: "☕",
        price: 32,
        recipe: "☕点咖啡机萃好 → 直接端走"
    }
};

const GUEST_PROFILES = [
    { id: "pudding", name: "布丁", sprite: "pudding" },
    { id: "marshmallow", name: "棉花糖", sprite: "marshmallow" },
    { id: "mochi", name: "年糕", sprite: "mochi" },
    { id: "sesame", name: "芝麻", sprite: "sesame" }
];

const UPGRADES = [
    { id: "auto_chopper", name: "自动切果机", icon: "⚙️", cost: 90, desc: "后厨木案板自动切果，每 4 秒产出切好的新鲜草莓" },
    { id: "dual_oven", name: "双槽防糊快烤炉", icon: "🔥", cost: 130, desc: "烤箱升级双槽快烤、速度翻倍，烤好自动保温永不糊" },
    { id: "conveyor", name: "传菜传送带", icon: "🛎️", cost: 150, desc: "后厨成品自动滑上传菜带直达餐厅吧台，免手动端" },
    { id: "cat_cashier", name: "收银小猫 · 布丁", icon: "🐱", cost: 110, desc: "橘猫布丁坐镇餐厅吧台，自动帮你收取客人留下的金币" },
    { id: "cat_prep", name: "烘焙小猫 · 年糕", icon: "🐾", cost: 180, desc: "三花猫年糕驻守后厨，空闲时自动烤面糊并装盘出餐" },
    { id: "cat_server", name: "传菜小猫 · 芝麻", icon: "🐈‍⬛", cost: 240, desc: "黑猫芝麻在餐厅巡逻，自动把成品送到对应客人面前" }
];

function defaultProgress() {
    return { day: 1, coins: 50, totalServed: 0, upgrades: [] };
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
        this.scene = "dining"; // dining | kitchen
        this.sceneFade = 0; // smooth transition fade alpha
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
        this.plate = { hasCake: false, hasBerry: false, bounce: 0 };

        this.autoTimers = { chopper: 0, prep: 0, cashier: 0, server: 0 };
        this.effects = [];
        this.particles = [];
        this.flyingItems = []; // parabolic flying food/coin tweens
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

    hasUpgrade(id) {
        return this.progress.upgrades.includes(id);
    }

    async loadFromCloud() {
        try {
            const res = await api.loadGameSave(GAME_CODE);
            if (res && res.saveData) {
                this.progress = { ...defaultProgress(), ...JSON.parse(res.saveData) };
            } else {
                this.progress = defaultProgress();
            }
        } catch {
            this.progress = defaultProgress();
        }
        this.loaded = true;
        this.updateHud();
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
        this.onSummaryChange({
            day: this.progress.day,
            coins: this.progress.coins,
            upgrades: this.progress.upgrades.length,
            totalUpgrades: UPGRADES.length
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
        this.plate = { hasCake: false, hasBerry: false, bounce: 0 };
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
                desc.innerHTML = `
                    <div class="ks-recipe-preview">
                        <div>🍰 <strong>香草蛋糕</strong>：${DISHES.cake.recipe}</div>
                        <div>🍓 <strong>草莓蛋糕</strong>：${DISHES.berry_cake.recipe}</div>
                        ${this.progress.day >= 2 ? `<div>☕ <strong>云朵拿铁</strong>：${DISHES.latte.recipe}</div>` : ""}
                    </div>
                    <p style="margin-top:8px;">跟着画面里跳动的 <strong>👇 指引气泡</strong> 点击就能丝滑上手！</p>
                `;
            }
        } else if (mode === "shop") {
            this.renderShopOverlay();
        }
    }

    renderSummaryOverlay() {
        const box = this.rootEl.querySelector("#kitchen-summary-body");
        if (!box) return;
        box.innerHTML = `
            <div class="ks-stat-row"><span>今日服务小动物</span><strong>${this.dayServed} 位</strong></div>
            <div class="ks-stat-row"><span>今日营业收入</span><strong>+${this.dayCoins} 💰</strong></div>
            <div class="ks-stat-row"><span>超时离开客人</span><strong>${this.dayMissed} 位</strong></div>
            <div class="ks-stat-row total"><span>当前总金币</span><strong>${this.progress.coins} 💰</strong></div>
        `;
    }

    renderShopOverlay() {
        const list = this.rootEl.querySelector("#kitchen-shop-list");
        const coinLabel = this.rootEl.querySelector("#kitchen-shop-coins");
        if (coinLabel) coinLabel.textContent = this.progress.coins;
        if (!list) return;

        list.innerHTML = UPGRADES.map(u => {
            const bought = this.hasUpgrade(u.id);
            return `
                <div class="ks-shop-card ${bought ? "bought" : ""}">
                    <div class="ks-shop-icon">${u.icon}</div>
                    <div class="ks-shop-info">
                        <div class="ks-shop-name">${u.name}</div>
                        <div class="ks-shop-desc">${u.desc}</div>
                    </div>
                    <button type="button" class="btn btn-xs ${bought ? "btn-ghost" : "btn-bakery-primary"}"
                        data-buy-upgrade="${u.id}" ${bought ? "disabled" : ""}>
                        ${bought ? "已启用" : `${u.cost} 💰`}
                    </button>
                </div>
            `;
        }).join("");

        list.querySelectorAll("[data-buy-upgrade]").forEach(btn => {
            btn.addEventListener("click", () => {
                const u = UPGRADES.find(x => x.id === btn.dataset.buyUpgrade);
                if (!u || this.hasUpgrade(u.id)) return;
                if (this.progress.coins < u.cost) {
                    this.onToast(`金币还差 ${u.cost - this.progress.coins}`, "error");
                    return;
                }
                this.progress.coins -= u.cost;
                this.progress.upgrades.push(u.id);
                this.saveToCloud(true);
                this.renderShopOverlay();
                this.updateHud();
                this.onToast(`已升级「${u.name}」，下一天营业立即生效！`, "success");
            });
        });
    }

    bindEvents() {
        this.rootEl.querySelector("#btn-kitchen-start")?.addEventListener("click", () => this.startDay());
        this.rootEl.querySelector("#btn-kitchen-to-shop")?.addEventListener("click", () => {
            this.phase = "shop";
            this.showOverlay("shop");
        });
        this.rootEl.querySelector("#btn-kitchen-next-day")?.addEventListener("click", () => {
            this.progress.day += 1;
            this.saveToCloud(true);
            this.startDay();
        });
        this.rootEl.querySelector("#btn-shop-next-day")?.addEventListener("click", () => {
            this.progress.day += 1;
            this.saveToCloud(true);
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
        this.scene = target;
        this.sceneFade = 0.55;
        this.hoverZone = null;
        this.updateHud();
    }

    // --- Smart Step Guidance (Always tells player the most helpful next click!) ---
    getSmartHint() {
        const waitingGuests = this.tables.filter(t => t.guest && t.guest.state === "waiting");
        const neededOrders = waitingGuests.map(t => t.guest.order);
        const coinTable = this.tables.findIndex(t => t.coin > 0);
        const maxOvens = this.hasUpgrade("dual_oven") ? 2 : 1;
        const activeOvens = this.ovens.slice(0, maxOvens);

        // Check if we can immediately serve a guest in dining room
        const servableTableIdx = this.tables.findIndex(t =>
            t.guest && t.guest.state === "waiting" &&
            (this.tray.includes(t.guest.order) || this.passWindow.includes(t.guest.order))
        );

        if (this.scene === "dining") {
            if (servableTableIdx >= 0) {
                return { zoneId: `table_${servableTableIdx}`, text: "👇 点我上菜!" };
            }
            if (coinTable >= 0) {
                return { zoneId: `table_${coinTable}`, text: "👇 点我收金币!" };
            }
            if (waitingGuests.length > 0) {
                return { zoneId: "door_kitchen", text: "👇 去后厨做餐!" };
            }
            return null;
        }

        // In Kitchen: guide step by step for the first waiting order!
        if (servableTableIdx >= 0) {
            return { zoneId: "door_dining", text: "👇 做好了! 回餐厅上菜" };
        }
        if (activeOvens.some(o => o.state === "burnt")) {
            return { zoneId: "oven_0", text: "👇 点我清理糊蛋糕" };
        }
        if (activeOvens.some(o => o.state === "ready") && !this.plate.hasCake) {
            return { zoneId: "oven_0", text: "👇 烤好了! 点我出炉" };
        }

        const primaryOrder = neededOrders[0];
        if (!primaryOrder) return null;

        if (primaryOrder === "latte") {
            if (this.coffee.state === "ready") return { zoneId: "coffee", text: "👇 拿铁好了! 点我端走" };
            if (this.coffee.state === "empty") return { zoneId: "coffee", text: "👇 点我萃拿铁" };
            return null;
        }

        if (primaryOrder === "berry_cake") {
            if (this.plate.hasCake && this.plate.hasBerry) return { zoneId: "plate", text: "👇 点我端走草莓蛋糕!" };
            if (this.plate.hasCake && this.board.readyBerries > 0) return { zoneId: "plate", text: "👇 点我加草莓合体!" };
            if (this.board.hasBerry) return { zoneId: "board", text: `👇 连点切草莓 (${this.board.chops}/3)` };
            if (this.board.readyBerries === 0) return { zoneId: "shelf_berry", text: "👇 先点我拿草莓" };
            if (!this.plate.hasCake && activeOvens.every(o => o.state === "empty")) {
                return { zoneId: "shelf_batter", text: "👇 点我取面糊烤蛋糕" };
            }
            return null;
        }

        // primaryOrder === "cake"
        if (this.plate.hasCake) return { zoneId: "plate", text: "👇 点我端走蛋糕!" };
        if (activeOvens.every(o => o.state === "empty")) {
            return { zoneId: "shelf_batter", text: "👇 点我取面糊进烤箱" };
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
        this.flyingItems.push({ icon, x1, y1, x2, y2, t: 0, duration: 0.36, onArrive });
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
                // Smooth UX: check tray first, then passWindow directly so player never gets stuck!
                const trayIdx = this.tray.findIndex(d => d === t.guest.order);
                if (trayIdx >= 0) {
                    const dish = this.tray.splice(trayIdx, 1)[0];
                    this.spawnFlyingItem(DISHES[dish].icon, 360, 390, t.x, t.y - 54, () => this.serveGuest(t, dish));
                    this.updateHud();
                    return;
                }
                const pwIdx = this.passWindow.findIndex(d => d === t.guest.order);
                if (pwIdx >= 0) {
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
            const maxOvens = this.hasUpgrade("dual_oven") ? 2 : 1;
            const slot = this.ovens.slice(0, maxOvens).find(o => o.state === "empty");
            if (!slot) {
                this.addEffect(cx, cy, "烤箱已满！", "#d97706");
                return;
            }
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
            this.board.hasBerry = true;
            this.board.chops = 0;
            this.spawnFlyingItem("🍓", 74, 286, 202, 232);
            this.addEffect(202, 206, "连点案板 3 下切草莓！", "#e11d48");
            return;
        }

        if (z.id === "board") {
            // Smooth UX: clicking empty board automatically grabs a strawberry & starts chopping!
            if (!this.board.hasBerry) {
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
                this.board.hasBerry = false;
                this.board.chops = 0;
                this.board.readyBerries = Math.min(4, this.board.readyBerries + 1);
                this.addEffect(202, 198, "草莓切好啦 🍓✨", "#15803d");
            }
            return;
        }

        if (z.id === "oven_0") {
            const maxOvens = this.hasUpgrade("dual_oven") ? 2 : 1;
            const readySlot = this.ovens.slice(0, maxOvens).find(o => o.state === "ready");
            if (readySlot) {
                if (this.plate.hasCake) {
                    this.addEffect(cx, cy, "装盘台已有蛋糕胚，先点装盘台！", "#d97706");
                    return;
                }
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
                burntSlot.state = "empty";
                burntSlot.progress = 0;
                burntSlot.burnTimer = 0;
                this.spawnParticles(400, 252, "#64748b", 8);
                this.addEffect(cx, cy, "已清理烤糊蛋糕 💨", "#64748b");
                return;
            }
            const emptySlot = this.ovens.slice(0, maxOvens).find(o => o.state === "empty");
            if (emptySlot) {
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
            if (this.coffee.state === "empty") {
                this.coffee.state = "brewing";
                this.coffee.progress = 0;
                this.addEffect(cx, cy, "现磨萃取拿铁 ☕", "#78350f");
            } else if (this.coffee.state === "ready") {
                if (this.pushFinishedDish("latte", 484, 196)) {
                    this.coffee.state = "empty";
                    this.coffee.progress = 0;
                }
            } else {
                this.addEffect(cx, cy, "咖啡萃取中…", "#78350f");
            }
            return;
        }

        if (z.id === "plate") {
            if (!this.plate.hasCake) {
                this.addEffect(cx, cy, "先等烤箱烤出蛋糕胚", "#7c5846");
                return;
            }
            // Smart check: if any guest wants berry_cake and we have chopped berries, combine!
            const wantsBerry = this.tables.some(t => t.guest?.state === "waiting" && t.guest.order === "berry_cake");
            if (!this.plate.hasBerry && this.board.readyBerries > 0 && wantsBerry) {
                this.board.readyBerries -= 1;
                this.spawnFlyingItem("🍓", 202, 232, 304, 236, () => {
                    this.plate.hasBerry = true;
                    this.plate.bounce = 1.0;
                });
                this.spawnParticles(304, 234, "#fb7185", 9);
                this.addEffect(304, 202, "合体成草莓蛋糕 🍓🍰", "#e11d48");
                return;
            }
            // If no guest explicitly wants plain cake and we have berries, still allow combining when no plain cake needed
            const wantsPlain = this.tables.some(t => t.guest?.state === "waiting" && t.guest.order === "cake");
            if (!this.plate.hasBerry && this.board.readyBerries > 0 && !wantsPlain) {
                this.board.readyBerries -= 1;
                this.spawnFlyingItem("🍓", 202, 232, 304, 236, () => {
                    this.plate.hasBerry = true;
                    this.plate.bounce = 1.0;
                });
                this.addEffect(304, 202, "合体成草莓蛋糕 🍓🍰", "#e11d48");
                return;
            }

            const dishId = this.plate.hasBerry ? "berry_cake" : "cake";
            if (this.pushFinishedDish(dishId, 304, 234)) {
                this.plate.hasCake = false;
                this.plate.hasBerry = false;
            }
            return;
        }

        if (z.id === "kitchen_pass") {
            if (this.plate.hasCake) {
                const dishId = this.plate.hasBerry ? "berry_cake" : "cake";
                if (this.passWindow.length >= 3) {
                    this.addEffect(cx, cy, "传菜窗满啦！", "#d97706");
                    return;
                }
                this.plate.hasCake = false;
                this.plate.hasBerry = false;
                this.spawnFlyingItem(DISHES[dishId].icon, 304, 234, 566, 206, () => {
                    this.passWindow.push(dishId);
                    this.updateHud();
                });
                this.addEffect(566, 174, `放上传菜窗 ${DISHES[dishId].icon}`, "#15803d");
            } else if (this.tray.length > 0 && this.passWindow.length < 3) {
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
        if (this.hasUpgrade("conveyor") && this.passWindow.length < 3) {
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
        if (this.passWindow.length < 3) {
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
        g.eatTimer = 2.2;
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
        const menu = this.progress.day === 1 ? ["cake", "berry_cake"] : ["cake", "berry_cake", "latte"];
        const order = menu[Math.floor(Math.random() * menu.length)];
        const maxPatience = Math.max(28, 44 - this.progress.day * 1.5);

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
            this.spawnTimer = Math.max(4.8, 8.2 - this.progress.day * 0.5);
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
            const speed = 165 * dt;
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
                    const tip = g.patience / g.maxPatience > 0.5 ? 6 : 0;
                    t.coin += price + tip;
                    this.walkingGuests.push({
                        mode: "out", angry: false, animal: g.animal,
                        x: t.x, y: t.y, tx: -32, ty: 336
                    });
                    t.guest = null;
                }
            }
        }

        // Ovens
        const bakeSpeed = this.hasUpgrade("dual_oven") ? 0.42 : 0.25;
        const noBurn = this.hasUpgrade("dual_oven");
        for (const o of this.ovens) {
            if (o.state === "baking") {
                o.progress += dt * bakeSpeed;
                if (o.progress >= 1) {
                    o.progress = 1;
                    o.state = "ready";
                    o.burnTimer = 0;
                }
            } else if (o.state === "ready" && !noBurn) {
                o.burnTimer += dt;
                if (o.burnTimer >= 10.0) o.state = "burnt";
            }
        }

        // Coffee
        if (this.coffee.state === "brewing") {
            this.coffee.progress += dt * 0.38;
            if (this.coffee.progress >= 1) {
                this.coffee.progress = 1;
                this.coffee.state = "ready";
            }
        }

        // Automation
        if (this.hasUpgrade("auto_chopper") && this.board.readyBerries < 4) {
            this.autoTimers.chopper += dt;
            if (this.autoTimers.chopper >= 4.0) {
                this.autoTimers.chopper = 0;
                this.board.readyBerries += 1;
                if (this.scene === "kitchen") this.addEffect(202, 204, "自动切好 🍓", "#15803d");
            }
        }
        if (this.hasUpgrade("cat_cashier")) {
            this.autoTimers.cashier += dt;
            if (this.autoTimers.cashier >= 1.2) {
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
        if (this.hasUpgrade("cat_prep")) {
            this.autoTimers.prep += dt;
            if (this.autoTimers.prep >= 2.2) {
                this.autoTimers.prep = 0;
                const maxOvens = this.hasUpgrade("dual_oven") ? 2 : 1;
                const emptyOven = this.ovens.slice(0, maxOvens).find(o => o.state === "empty");
                if (emptyOven) {
                    emptyOven.state = "baking";
                    emptyOven.progress = 0;
                } else {
                    const readyOven = this.ovens.slice(0, maxOvens).find(o => o.state === "ready");
                    if (readyOven && !this.plate.hasCake) {
                        readyOven.state = "empty";
                        this.plate.hasCake = true;
                    } else if (this.plate.hasCake && this.passWindow.length < 3) {
                        const wantsBerry = this.tables.some(t => t.guest?.state === "waiting" && t.guest.order === "berry_cake");
                        if (wantsBerry && !this.plate.hasBerry && this.board.readyBerries > 0) {
                            this.board.readyBerries -= 1;
                            this.plate.hasBerry = true;
                        }
                        const dish = this.plate.hasBerry ? "berry_cake" : "cake";
                        this.passWindow.push(dish);
                        this.plate.hasCake = false;
                        this.plate.hasBerry = false;
                    }
                }
            }
        }
        if (this.hasUpgrade("cat_server")) {
            this.autoTimers.server += dt;
            if (this.autoTimers.server >= 1.5) {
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

        for (let i = this.effects.length - 1; i >= 0; i--) {
            this.effects[i].y -= 30 * dt;
            this.effects[i].life -= dt * 1.15;
            if (this.effects[i].life <= 0) this.effects.splice(i, 1);
        }
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 130 * dt;
            p.life -= dt * 1.6;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        if (this.tick % 10 === 0) this.updateHud();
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
        ctx.fillStyle = "rgba(255, 250, 244, 0.9)";
        ctx.fill();
        ctx.strokeStyle = "rgba(92, 61, 46, 0.2)";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, pct));
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.stroke();
    }

    drawSteam(ctx, cx, cy, dark = false) {
        ctx.fillStyle = dark ? "rgba(51, 65, 85, 0.45)" : "rgba(255, 255, 255, 0.65)";
        for (let i = 0; i < 3; i++) {
            const offset = (this.tick * 0.85 + i * 16) % 36;
            const sx = cx + Math.sin(this.tick * 0.08 + i * 2) * 8 + (i - 1) * 7;
            const sy = cy - offset;
            ctx.beginPath();
            ctx.arc(sx, sy, 4 + offset * 0.12, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawStationTag(ctx, x, y, text) {
        ctx.font = "bold 11px -apple-system, sans-serif";
        const tw = ctx.measureText(text).width + 14;
        this.drawPill(ctx, x - tw / 2, y, tw, 20, "rgba(255, 250, 242, 0.86)", "rgba(139, 94, 60, 0.45)");
        ctx.fillStyle = "#5c3d2e";
        ctx.fillText(text, x - tw / 2 + 7, y + 14);
    }

    renderCanvas() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, W, H);

        if (this.scene === "dining") {
            this.renderDining(ctx);
        } else {
            this.renderKitchen(ctx);
        }

        // Smart bouncing next-step pointer!
        if (this.phase === "playing") {
            const hint = this.getSmartHint();
            if (hint) {
                const z = this.getZones().find(item => item.id === hint.zoneId);
                if (z) {
                    const bob = Math.sin(this.tick * 0.14) * 5;
                    const cx = z.x + z.w / 2;
                    const by = Math.max(12, z.y - 26 + bob);
                    ctx.font = "bold 12px -apple-system, sans-serif";
                    const tw = ctx.measureText(hint.text).width + 20;
                    const bx = Math.max(10, Math.min(W - tw - 10, cx - tw / 2));
                    this.drawPill(ctx, bx, by, tw, 24, "#e76f8e", "#fff");
                    ctx.fillStyle = "#fff";
                    ctx.fillText(hint.text, bx + 10, by + 16);
                }
            }
        }

        // Subtle warm glow on hover
        if (this.hoverZone && this.phase === "playing") {
            const z = this.hoverZone;
            const cx = z.x + z.w / 2;
            const cy = z.y + z.h / 2;
            const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(z.w, z.h) * 0.65);
            g.addColorStop(0, "rgba(255, 244, 196, 0.34)");
            g.addColorStop(1, "rgba(255, 244, 196, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(z.x - 16, z.y - 16, z.w + 32, z.h + 32);
        }

        // Click ripples
        for (const r of this.ripples) {
            ctx.strokeStyle = `rgba(254, 240, 138, ${r.alpha})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Parabolic flying items (real Overcooked/Shawarma tactile feedback!)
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

        // Smooth scene transition fade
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

        if (this.hasUpgrade("conveyor")) {
            ctx.fillStyle = "rgba(71, 85, 105, 0.78)";
            ctx.beginPath();
            ctx.roundRect(422, 230, 152, 12, 6);
            ctx.fill();
            ctx.fillStyle = "#e2e8f0";
            const shift = (this.tick * 2) % 18;
            for (let cx = 428 + shift; cx < 566; cx += 18) ctx.fillRect(cx, 233, 6, 6);
        }

        this.passWindow.forEach((dish, i) => {
            const dx = 448 + i * 44;
            const dy = 228;
            ctx.fillStyle = "rgba(255,255,255,0.92)";
            ctx.beginPath();
            ctx.ellipse(dx + 12, dy + 4, 18, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = "26px sans-serif";
            ctx.fillText(DISHES[dish].icon, dx - 2, dy + 4);
        });

        if (this.hasUpgrade("cat_cashier")) {
            this.drawCatSprite(ctx, "pudding", 456, 224, 58, Math.sin(this.tick * 0.1) * 1.5);
        }
        if (this.hasUpgrade("cat_server")) {
            const sx = 280 + Math.sin(this.tick * 0.03) * 150;
            this.drawCatSprite(ctx, "sesame", sx, 386, 66, Math.abs(Math.sin(this.tick * 0.2)) * -5);
        }

        for (const t of this.tables) {
            if (t.guest) {
                const g = t.guest;
                const hop = g.state === "eating" ? Math.abs(Math.sin(this.tick * 0.24)) * -8 : Math.sin(this.tick * 0.07) * 1.5;
                this.drawCatSprite(ctx, g.animal.sprite, t.x, t.y, 92, hop);

                if (g.state === "waiting") {
                    this.drawPill(ctx, t.x - 38, t.y - 134, 76, 36, "rgba(255, 252, 248, 0.96)", "#e8b490");
                    ctx.font = "20px sans-serif";
                    ctx.fillText(DISHES[g.order].icon, t.x - 14, t.y - 112);

                    const pct = Math.max(0, g.patience / g.maxPatience);
                    ctx.fillStyle = "#e2e8f0";
                    ctx.fillRect(t.x - 28, t.y - 103, 56, 4);
                    ctx.fillStyle = pct > 0.45 ? "#22c55e" : (pct > 0.2 ? "#f59e0b" : "#ef4444");
                    ctx.fillRect(t.x - 28, t.y - 103, 56 * pct, 4);
                } else if (g.state === "eating") {
                    this.drawPill(ctx, t.x - 30, t.y - 126, 60, 28, "rgba(255, 241, 242, 0.95)", "#fda4af");
                    ctx.font = "18px sans-serif";
                    ctx.fillText(`${DISHES[g.servedDish].icon}💗`, t.x - 22, t.y - 106);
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

        // Clean, unobtrusive wooden labels so kitchen is crystal clear at a glance!
        this.drawStationTag(ctx, 74, 198, "① 面糊");
        this.drawStationTag(ctx, 74, 336, "② 草莓");
        this.drawStationTag(ctx, 200, 278, "③ 切草莓案板");
        this.drawStationTag(ctx, 304, 278, "④ 装盘台");
        this.drawStationTag(ctx, 402, 308, this.hasUpgrade("dual_oven") ? "⑤ 双槽快烤炉" : "⑤ 烤箱");
        this.drawStationTag(ctx, 485, 232, "⑥ 咖啡机");
        this.drawStationTag(ctx, 568, 250, "⑦ 传菜窗");
        this.drawStationTag(ctx, 664, 54, "← 回餐厅");

        if (this.hasUpgrade("cat_prep")) {
            this.drawCatSprite(ctx, "mochi", 268, 214, 62, Math.sin(this.tick * 0.1) * 2);
        }

        // Chopping board live state + animated chopping knife!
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

        // Assembly plate with landing bounce
        if (this.plate.hasCake) {
            const lift = Math.sin(this.plate.bounce * Math.PI) * 10;
            ctx.fillStyle = "rgba(255,255,255,0.94)";
            ctx.beginPath();
            ctx.ellipse(304, 244, 24, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = "28px sans-serif";
            ctx.fillText(this.plate.hasBerry ? "🍓🍰" : "🍰", this.plate.hasBerry ? 280 : 290, 244 - lift);
        }

        // Ovens
        const maxOvens = this.hasUpgrade("dual_oven") ? 2 : 1;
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

        // Coffee machine
        if (this.coffee.state === "brewing") {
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
            ctx.roundRect(536, 214, 70, 10, 5);
            ctx.fill();
        }
        this.passWindow.forEach((d, i) => {
            ctx.font = "24px sans-serif";
            ctx.fillText(DISHES[d].icon, 536 + i * 24, 214);
        });
    }
}
