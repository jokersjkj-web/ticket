import { api } from "./api.js?v=20261211b";

const GAME_CODE = "cat-kitchen-v2";
const W = 720;
const H = 420;
const DAY_DURATION = 75;

const DISHES = {
    cake: { id: "cake", name: "香草蛋糕", icon: "🍰", price: 25 },
    berry_cake: { id: "berry_cake", name: "草莓蛋糕", icon: "🍓", price: 42 },
    latte: { id: "latte", name: "云朵拿铁", icon: "☕", price: 32 }
};

const ANIMAL_TYPES = [
    { id: "shiba", name: "阿柴", body: "#f4a261", ear: "#e76f51", belly: "#fff3e0", hat: "#3b82f6" },
    { id: "bunny", name: "绒绒", body: "#fff7f2", ear: "#f9c6d3", belly: "#ffffff", hat: "#f472b6" },
    { id: "bear", name: "胖达", body: "#b5835a", ear: "#8d5b34", belly: "#f3d5b5", hat: "#fbbf24" },
    { id: "panda", name: "团子", body: "#d96b38", ear: "#5c2c16", belly: "#fff1e6", hat: "#22c55e" }
];

const UPGRADES = [
    { id: "auto_chopper", name: "自动切果机", icon: "⚙️", cost: 90, desc: "后厨台面新增自动切果机，每 4 秒自动切好一份草莓" },
    { id: "dual_oven", name: "双槽防糊快烤炉", icon: "🔥", cost: 130, desc: "烤箱升级双槽、速度翻倍，且烤好自动保温永不烤糊" },
    { id: "conveyor", name: "传菜传送带", icon: "🛎️", cost: 150, desc: "后厨成品自动滑上传菜带直达餐厅，不用来回手动端" },
    { id: "cat_cashier", name: "收银小猫 · 布丁", icon: "🐱", cost: 110, desc: "橘猫布丁坐镇餐厅，自动帮你收取客人留下的全部金币" },
    { id: "cat_prep", name: "烘焙小猫 · 年糕", icon: "🐾", cost: 180, desc: "三花猫年糕驻守后厨，空闲时自动往烤箱放面糊并装盘" },
    { id: "cat_server", name: "传菜小猫 · 芝麻", icon: "🐈‍⬛", cost: 240, desc: "黑猫芝麻在餐厅巡逻，自动把传菜口成品送到对应动物桌" }
];

function defaultProgress() {
    return {
        day: 1,
        coins: 50,
        totalServed: 0,
        upgrades: []
    };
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

        // Live shift state
        this.phase = "ready"; // ready | playing | summary | shop
        this.scene = "dining"; // dining | kitchen
        this.timeLeft = DAY_DURATION;
        this.dayCoins = 0;
        this.dayServed = 0;
        this.dayMissed = 0;

        // Player hands (tray holds up to 2 finished dishes)
        this.tray = [];
        // Serving counter / pass-through (shared between kitchen & dining, up to 3 dishes)
        this.passWindow = [];
        // Dining tables (3 seats)
        this.tables = [
            { x: 185, y: 268, guest: null, coin: 0 },
            { x: 360, y: 268, guest: null, coin: 0 },
            { x: 535, y: 268, guest: null, coin: 0 }
        ];
        this.walkingGuests = []; // guests walking in or out
        this.spawnTimer = 1.5;

        // Kitchen stations
        this.ovens = [
            { state: "empty", progress: 0, burnTimer: 0 }, // empty | baking | ready | burnt
            { state: "empty", progress: 0, burnTimer: 0 }
        ];
        this.board = { hasBerry: false, chops: 0, readyBerries: 0 };
        this.coffee = { state: "empty", progress: 0 }; // empty | brewing | ready
        this.plate = { hasCake: false, hasBerry: false };

        // Automation timers & visual FX
        this.autoTimers = { chopper: 0, prep: 0, cashier: 0, server: 0 };
        this.effects = []; // floating text, particles, sparkles
        this.hoverZone = null;

        this.canvas = rootEl.querySelector("#kitchen-canvas");
        this.ctx = this.canvas ? this.canvas.getContext("2d") : null;

        this.bindEvents();
    }

    hasUpgrade(id) {
        return this.progress.upgrades.includes(id);
    }

    async loadFromCloud() {
        try {
            const res = await api.loadGameSave(GAME_CODE);
            if (res && res.saveData) {
                const parsed = JSON.parse(res.saveData);
                this.progress = { ...defaultProgress(), ...parsed };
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
        if (!this.loaded) {
            this.loadFromCloud();
        }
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
        this.timeLeft = DAY_DURATION;
        this.dayCoins = 0;
        this.dayServed = 0;
        this.dayMissed = 0;
        this.tray = [];
        this.passWindow = [];
        this.tables.forEach(t => { t.guest = null; t.coin = 0; });
        this.walkingGuests = [];
        this.spawnTimer = 1.0;

        this.ovens.forEach(o => { o.state = "empty"; o.progress = 0; o.burnTimer = 0; });
        this.board = { hasBerry: false, chops: 0, readyBerries: 0 };
        this.coffee = { state: "empty", progress: 0 };
        this.plate = { hasCake: false, hasBerry: false };
        this.effects = [];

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
        const readyEl = this.rootEl.querySelector("#kitchen-overlay-ready");
        const sumEl = this.rootEl.querySelector("#kitchen-overlay-summary");
        const shopEl = this.rootEl.querySelector("#kitchen-overlay-shop");
        readyEl?.classList.toggle("hidden", mode !== "ready");
        sumEl?.classList.toggle("hidden", mode !== "summary");
        shopEl?.classList.toggle("hidden", mode !== "shop");

        if (mode === "ready") {
            const title = this.rootEl.querySelector("#kitchen-ready-title");
            const desc = this.rootEl.querySelector("#kitchen-ready-desc");
            if (title) title.textContent = `第 ${this.progress.day} 天营业准备`;
            if (desc) {
                desc.textContent = this.progress.day === 1
                    ? "今天提供：香草蛋糕（面糊→烤箱→装盘）与 草莓蛋糕（切草莓3下+烤蛋糕胚→装盘）。点击门即可在餐厅和后厨之间切换！"
                    : "今天提供全菜单：香草蛋糕、草莓蛋糕、云朵拿铁！善用后厨自动化设备与猫咪帮手，冲刺更高营业额吧！";
            }
        } else if (mode === "shop") {
            this.renderShopOverlay();
        }
    }

    renderSummaryOverlay() {
        const box = this.rootEl.querySelector("#kitchen-summary-body");
        if (!box) return;
        box.innerHTML = `
            <div class="ks-stat-row"><span>今日服务动物</span><strong>${this.dayServed} 位</strong></div>
            <div class="ks-stat-row"><span>今日营收金币</span><strong>+${this.dayCoins} 💰</strong></div>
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
        this.updateHud();
    }

    // --- Interactive Zones ---
    getZones() {
        if (this.scene === "dining") {
            const zones = [
                { id: "door_kitchen", label: "🚪 进入后厨", x: 616, y: 120, w: 88, h: 176 },
                { id: "pass_window", label: "🛎️ 传菜口 (点取餐)", x: 452, y: 122, w: 146, h: 78 }
            ];
            this.tables.forEach((t, idx) => {
                zones.push({
                    id: `table_${idx}`,
                    tableIdx: idx,
                    label: t.coin > 0 ? `💰 收取 ${t.coin} 金币` : (t.guest ? `🍽️ 给${t.guest.animal.name}上菜` : "空餐桌"),
                    x: t.x - 62,
                    y: t.y - 84,
                    w: 124,
                    h: 130
                });
            });
            return zones;
        }

        // Kitchen zones
        const zones = [
            { id: "door_dining", label: "🚪 回到餐厅", x: 618, y: 120, w: 86, h: 176 },
            { id: "shelf_batter", label: "🥣 取面糊放烤箱", x: 24, y: 162, w: 94, h: 92 },
            { id: "shelf_berry", label: "🍓 取新鲜草莓", x: 24, y: 266, w: 94, h: 92 },
            { id: "board", label: "🔪 案板 (连点切草莓)", x: 140, y: 238, w: 126, h: 112 },
            { id: "oven_0", label: "🔥 烤箱 1", x: 286, y: 162, w: 108, h: 92 },
            { id: "coffee", label: "☕ 拿铁咖啡机", x: 416, y: 162, w: 96, h: 92 },
            { id: "plate", label: "🍽️ 组装装盘区", x: 288, y: 274, w: 148, h: 86 },
            { id: "kitchen_pass", label: "🛎️ 放上传菜口", x: 462, y: 274, w: 134, h: 86 }
        ];
        if (this.hasUpgrade("dual_oven")) {
            zones.push({ id: "oven_1", label: "🔥 烤箱 2", x: 286, y: 66, w: 108, h: 86 });
        }
        return zones;
    }

    hitTest(x, y) {
        const zones = this.getZones();
        for (let i = zones.length - 1; i >= 0; i--) {
            const z = zones[i];
            if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
                return z;
            }
        }
        return null;
    }

    addEffect(x, y, text, color = "#b83b5e") {
        this.effects.push({ x, y, text, color, life: 1.0 });
    }

    handleZoneClick(z, cx, cy) {
        if (z.id === "door_kitchen") {
            this.switchScene("kitchen");
            return;
        }
        if (z.id === "door_dining") {
            this.switchScene("dining");
            return;
        }

        // --- DINING ACTIONS ---
        if (z.id === "pass_window") {
            if (this.passWindow.length === 0) {
                this.addEffect(cx, cy, "传菜口是空的，去后厨做吧", "#64748b");
                return;
            }
            if (this.tray.length >= 2) {
                this.addEffect(cx, cy, "手里托盘满啦 (最多 2 份)", "#d97706");
                return;
            }
            const dish = this.passWindow.shift();
            this.tray.push(dish);
            this.addEffect(cx, cy, `端起 ${DISHES[dish].icon}`, "#16a34a");
            this.updateHud();
            return;
        }

        if (z.id.startsWith("table_")) {
            const t = this.tables[z.tableIdx];
            if (t.coin > 0) {
                this.dayCoins += t.coin;
                this.addEffect(t.x, t.y - 30, `+${t.coin} 💰`, "#d97706");
                t.coin = 0;
                this.updateHud();
                return;
            }
            if (t.guest && t.guest.state === "waiting") {
                const matchIdx = this.tray.findIndex(d => d === t.guest.order);
                if (matchIdx >= 0) {
                    const dish = this.tray.splice(matchIdx, 1)[0];
                    this.serveGuest(t, dish);
                    return;
                }
                // Also allow direct serving from passWindow if conveyor upgrade is owned!
                if (this.hasUpgrade("conveyor")) {
                    const pwIdx = this.passWindow.findIndex(d => d === t.guest.order);
                    if (pwIdx >= 0) {
                        const dish = this.passWindow.splice(pwIdx, 1)[0];
                        this.serveGuest(t, dish);
                        return;
                    }
                }
                this.addEffect(t.x, t.y - 40, `需要 ${DISHES[t.guest.order].icon}${DISHES[t.guest.order].name}`, "#e11d48");
            }
            return;
        }

        // --- KITCHEN ACTIONS ---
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
            this.addEffect(cx, cy, "倒入面糊，开始烘烤 🔥", "#ea580c");
            return;
        }

        if (z.id === "shelf_berry") {
            if (this.board.hasBerry) {
                this.addEffect(cx, cy, "案板上已有草莓，快点案板切！", "#e11d48");
                return;
            }
            this.board.hasBerry = true;
            this.board.chops = 0;
            this.addEffect(cx, cy, "放上草莓！连点案板 3 下切碎", "#e11d48");
            return;
        }

        if (z.id === "board") {
            if (!this.board.hasBerry) {
                if (this.board.readyBerries > 0) {
                    this.addEffect(cx, cy, `已有 ${this.board.readyBerries} 份切好的草莓`, "#16a34a");
                } else {
                    this.addEffect(cx, cy, "先点左边取草莓放上来", "#64748b");
                }
                return;
            }
            this.board.chops += 1;
            if (this.board.chops < 3) {
                this.addEffect(cx, cy, `咔嚓! (${this.board.chops}/3)`, "#f43f5e");
            } else {
                this.board.hasBerry = false;
                this.board.chops = 0;
                this.board.readyBerries = Math.min(4, this.board.readyBerries + 1);
                this.addEffect(cx, cy, "草莓切好啦 🍓✨", "#16a34a");
            }
            return;
        }

        if (z.id === "oven_0" || z.id === "oven_1") {
            const oven = this.ovens[z.id === "oven_0" ? 0 : 1];
            if (oven.state === "empty") {
                oven.state = "baking";
                oven.progress = 0;
                oven.burnTimer = 0;
                this.addEffect(cx, cy, "放入面糊烤制中…", "#ea580c");
            } else if (oven.state === "ready") {
                if (this.plate.hasCake) {
                    this.addEffect(cx, cy, "装盘区已有蛋糕胚，先出餐！", "#d97706");
                    return;
                }
                oven.state = "empty";
                oven.progress = 0;
                this.plate.hasCake = true;
                this.addEffect(cx, cy, "出炉！放到装盘区 🍰", "#16a34a");
            } else if (oven.state === "burnt") {
                oven.state = "empty";
                oven.progress = 0;
                oven.burnTimer = 0;
                this.addEffect(cx, cy, "扔掉烤糊的蛋糕 💨", "#64748b");
            } else {
                this.addEffect(cx, cy, "还在烘烤中…", "#ea580c");
            }
            return;
        }

        if (z.id === "coffee") {
            if (this.coffee.state === "empty") {
                this.coffee.state = "brewing";
                this.coffee.progress = 0;
                this.addEffect(cx, cy, "现磨萃咖啡中 ☕", "#78350f");
            } else if (this.coffee.state === "ready") {
                if (this.pushFinishedDish("latte", cx, cy)) {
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
                this.addEffect(cx, cy, "先烤好蛋糕胚放过来", "#64748b");
                return;
            }
            // If chopped berries exist and plate doesn't have berry yet, add berry!
            if (!this.plate.hasBerry && this.board.readyBerries > 0) {
                this.board.readyBerries -= 1;
                this.plate.hasBerry = true;
                this.addEffect(cx, cy, "铺上草莓！变成草莓蛋糕 🍓🍰", "#e11d48");
                return;
            }
            // Otherwise pack the dish to tray / conveyor
            const dishId = this.plate.hasBerry ? "berry_cake" : "cake";
            if (this.pushFinishedDish(dishId, cx, cy)) {
                this.plate.hasCake = false;
                this.plate.hasBerry = false;
            }
            return;
        }

        if (z.id === "kitchen_pass") {
            if (this.plate.hasCake) {
                const dishId = this.plate.hasBerry ? "berry_cake" : "cake";
                if (this.passWindow.length >= 3) {
                    this.addEffect(cx, cy, "传菜口已满！", "#d97706");
                    return;
                }
                this.passWindow.push(dishId);
                this.plate.hasCake = false;
                this.plate.hasBerry = false;
                this.addEffect(cx, cy, `放上传菜口 ${DISHES[dishId].icon}`, "#16a34a");
                this.updateHud();
            } else if (this.tray.length > 0 && this.passWindow.length < 3) {
                const d = this.tray.pop();
                this.passWindow.push(d);
                this.addEffect(cx, cy, `放到传菜口 ${DISHES[d].icon}`, "#16a34a");
                this.updateHud();
            } else {
                this.addEffect(cx, cy, "做好餐品后点这里放到传菜口", "#64748b");
            }
        }
    }

    pushFinishedDish(dishId, cx, cy) {
        if (this.hasUpgrade("conveyor") && this.passWindow.length < 3) {
            this.passWindow.push(dishId);
            this.addEffect(cx, cy, `${DISHES[dishId].icon} 经传送带送往前台！`, "#0284c7");
            this.updateHud();
            return true;
        }
        if (this.tray.length < 2) {
            this.tray.push(dishId);
            this.addEffect(cx, cy, `端上托盘 ${DISHES[dishId].icon}`, "#16a34a");
            this.updateHud();
            return true;
        }
        if (this.passWindow.length < 3) {
            this.passWindow.push(dishId);
            this.addEffect(cx, cy, `放到传菜口 ${DISHES[dishId].icon}`, "#16a34a");
            this.updateHud();
            return true;
        }
        this.addEffect(cx, cy, "托盘和传菜口都满啦！", "#d97706");
        return false;
    }

    serveGuest(table, dishId) {
        const g = table.guest;
        if (!g) return;
        g.state = "eating";
        g.eatTimer = 2.4;
        g.servedDish = dishId;
        this.dayServed += 1;
        this.addEffect(table.x, table.y - 50, "好香呀！💗", "#e11d48");
        this.updateHud();
    }

    spawnCustomer() {
        const freeIndices = this.tables
            .map((t, idx) => (!t.guest && !this.walkingGuests.some(w => w.targetTable === idx && w.mode === "in") ? idx : -1))
            .filter(idx => idx >= 0);
        if (!freeIndices.length) return;

        const seatIdx = freeIndices[Math.floor(Math.random() * freeIndices.length)];
        const animal = ANIMAL_TYPES[Math.floor(Math.random() * ANIMAL_TYPES.length)];
        const menu = this.progress.day === 1 ? ["cake", "berry_cake"] : ["cake", "berry_cake", "latte"];
        const order = menu[Math.floor(Math.random() * menu.length)];
        const maxPatience = Math.max(26, 40 - this.progress.day * 1.5);

        this.walkingGuests.push({
            mode: "in",
            animal,
            order,
            x: 78,
            y: 196,
            targetTable: seatIdx,
            tx: this.tables[seatIdx].x,
            ty: this.tables[seatIdx].y - 34,
            patience: maxPatience,
            maxPatience
        });
    }

    // --- Simulation Loop ---
    loop(now) {
        if (!this.active) return;
        const dt = Math.min(0.1, (now - this.lastTs) / 1000);
        this.lastTs = now;
        this.tick += 1;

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

        // Spawn customers periodically
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
            this.spawnCustomer();
            this.spawnTimer = Math.max(4.5, 8.2 - this.progress.day * 0.5);
        }

        // Update walking guests (entering / leaving)
        for (let i = this.walkingGuests.length - 1; i >= 0; i--) {
            const w = this.walkingGuests[i];
            const dx = w.tx - w.x;
            const dy = w.ty - w.y;
            const dist = Math.hypot(dx, dy);
            const speed = 135 * dt;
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

        // Update seated guests
        for (const t of this.tables) {
            const g = t.guest;
            if (!g) continue;
            if (g.state === "waiting") {
                g.patience -= dt;
                if (g.patience <= 0) {
                    this.dayMissed += 1;
                    this.walkingGuests.push({
                        mode: "out",
                        angry: true,
                        animal: g.animal,
                        x: t.x,
                        y: t.y - 34,
                        tx: 74,
                        ty: 196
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
                        mode: "out",
                        angry: false,
                        animal: g.animal,
                        x: t.x,
                        y: t.y - 34,
                        tx: 74,
                        ty: 196
                    });
                    t.guest = null;
                }
            }
        }

        // Update ovens
        const bakeSpeed = this.hasUpgrade("dual_oven") ? 0.38 : 0.22;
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
                if (o.burnTimer >= 9.5) {
                    o.state = "burnt";
                }
            }
        }

        // Update coffee machine
        if (this.coffee.state === "brewing") {
            this.coffee.progress += dt * 0.34;
            if (this.coffee.progress >= 1) {
                this.coffee.progress = 1;
                this.coffee.state = "ready";
            }
        }

        // --- AUTOMATION UPGRADES (Real visible Shawarma-style automation!) ---
        if (this.hasUpgrade("auto_chopper") && this.board.readyBerries < 4) {
            this.autoTimers.chopper += dt;
            if (this.autoTimers.chopper >= 4.0) {
                this.autoTimers.chopper = 0;
                this.board.readyBerries += 1;
                if (this.scene === "kitchen") this.addEffect(204, 244, "自动切好 🍓", "#16a34a");
            }
        }

        if (this.hasUpgrade("cat_cashier")) {
            this.autoTimers.cashier += dt;
            if (this.autoTimers.cashier >= 1.2) {
                this.autoTimers.cashier = 0;
                for (const t of this.tables) {
                    if (t.coin > 0) {
                        this.dayCoins += t.coin;
                        if (this.scene === "dining") this.addEffect(t.x, t.y - 26, `布丁收银 +${t.coin}💰`, "#d97706");
                        t.coin = 0;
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
                        // Match any waiting guest's cake order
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

        // Update floating effects
        for (let i = this.effects.length - 1; i >= 0; i--) {
            this.effects[i].y -= 28 * dt;
            this.effects[i].life -= dt * 1.1;
            if (this.effects[i].life <= 0) this.effects.splice(i, 1);
        }

        if (this.tick % 12 === 0) {
            this.updateHud();
        }
    }

    updateHud() {
        const dayEl = this.rootEl.querySelector("#kitchen-hud-day");
        const timeEl = this.rootEl.querySelector("#kitchen-hud-time");
        const coinEl = this.rootEl.querySelector("#kitchen-hud-coins");
        const sceneBtn = this.rootEl.querySelector("#btn-switch-scene");
        const radarEl = this.rootEl.querySelector("#kitchen-radar");
        const trayEl = this.rootEl.querySelector("#kitchen-tray");

        if (dayEl) dayEl.textContent = `第 ${this.progress.day} 天`;
        if (timeEl) timeEl.textContent = `${Math.ceil(this.timeLeft)}s`;
        if (coinEl) coinEl.textContent = this.progress.coins + (this.phase === "playing" ? this.dayCoins : 0);
        if (sceneBtn) {
            sceneBtn.textContent = this.scene === "dining" ? "🚪 切换至后厨" : "🚪 切换回餐厅";
        }
        if (trayEl) {
            trayEl.textContent = this.tray.length
                ? this.tray.map(d => `${DISHES[d].icon}${DISHES[d].name}`).join(" + ")
                : "空托盘";
        }
        if (radarEl) {
            if (this.scene === "kitchen") {
                const waiting = this.tables.filter(t => t.guest && t.guest.state === "waiting");
                radarEl.textContent = waiting.length
                    ? `餐厅等待中：${waiting.map(t => `${t.guest.animal.name}要${DISHES[t.guest.order].icon}`).join(" · ")}`
                    : "餐厅暂无等待客人";
            } else {
                const readyOven = this.ovens.some(o => o.state === "ready");
                const burntRisk = this.ovens.some(o => o.state === "ready" && o.burnTimer > 5 && !this.hasUpgrade("dual_oven"));
                if (burntRisk) {
                    radarEl.textContent = "⚠️ 后厨烤箱快烤糊啦！快去取！";
                } else if (readyOven) {
                    radarEl.textContent = "🔔 后厨烤箱已烤好！";
                } else if (this.passWindow.length) {
                    radarEl.textContent = `传菜口待取：${this.passWindow.map(d => DISHES[d].icon).join(" ")}`;
                } else {
                    radarEl.textContent = "点击右侧木门可随时进后厨制作";
                }
            }
        }
    }

    // --- Q-Version Flat Cartoon Canvas Rendering ---
    roundRect(ctx, x, y, w, h, r, fill, stroke = "#4a3326", lw = 3) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        if (fill) { ctx.fillStyle = fill; ctx.fill(); }
        if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    }

    drawAnimal(ctx, animal, x, y, scale = 1, bounce = 0, mood = "normal") {
        ctx.save();
        ctx.translate(x, y + bounce);
        ctx.scale(scale, scale);

        // Shadow
        ctx.fillStyle = "rgba(74, 51, 38, 0.18)";
        ctx.beginPath();
        ctx.ellipse(0, 32, 24, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Body
        this.roundRect(ctx, -20, 4, 40, 28, 14, animal.body);
        ctx.fillStyle = animal.belly;
        ctx.beginPath();
        ctx.ellipse(0, 20, 12, 10, 0, 0, Math.PI * 2);
        ctx.fill();

        // Ears
        if (animal.id === "bunny") {
            this.roundRect(ctx, -22, -32, 12, 26, 6, animal.body);
            this.roundRect(ctx, 10, -32, 12, 26, 6, animal.body);
            ctx.fillStyle = animal.ear;
            ctx.fillRect(-18, -26, 4, 16);
            ctx.fillRect(14, -26, 4, 16);
        } else {
            ctx.fillStyle = animal.ear;
            ctx.strokeStyle = "#4a3326";
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(-16, -24, 9, 0, Math.PI * 2);
            ctx.arc(16, -24, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Head
        this.roundRect(ctx, -24, -26, 48, 38, 18, animal.body);
        // Cute cheeks
        ctx.fillStyle = "#fda4af";
        ctx.beginPath();
        ctx.ellipse(-14, -4, 5, 3, 0, 0, Math.PI * 2);
        ctx.ellipse(14, -4, 5, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Eyes
        ctx.fillStyle = "#2b1d16";
        if (mood === "happy") {
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "#2b1d16";
            ctx.beginPath();
            ctx.arc(-9, -10, 4, Math.PI, 0);
            ctx.arc(9, -10, 4, Math.PI, 0);
            ctx.stroke();
        } else {
            ctx.beginPath();
            ctx.arc(-9, -10, 3.5, 0, Math.PI * 2);
            ctx.arc(9, -10, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(-10, -11, 1.3, 0, Math.PI * 2);
            ctx.arc(8, -11, 1.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Mouth / snout
        ctx.fillStyle = "#4a3326";
        ctx.beginPath();
        ctx.arc(0, -5, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Little cute hat
        this.roundRect(ctx, -12, -34, 24, 10, 5, animal.hat);

        ctx.restore();
    }

    drawCatHelper(ctx, x, y, color, name) {
        const bob = Math.sin(this.tick * 0.12) * 2.5;
        this.drawAnimal(ctx, { id: "cat", body: color, ear: color, belly: "#fff7ed", hat: "#fbbf24" }, x, y, 0.72, bob, "happy");
        ctx.font = "bold 11px -apple-system, sans-serif";
        ctx.fillStyle = "#5c3d2e";
        ctx.textAlign = "center";
        ctx.fillText(name, x, y + 32);
        ctx.textAlign = "left";
    }

    renderCanvas() {
        if (!this.ctx) return;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, W, H);

        if (this.scene === "dining") {
            this.renderDiningScene(ctx);
        } else {
            this.renderKitchenScene(ctx);
        }

        // Hover highlight & label
        if (this.hoverZone && this.phase === "playing") {
            const z = this.hoverZone;
            this.roundRect(ctx, z.x, z.y, z.w, z.h, 12, "rgba(255, 245, 196, 0.22)", "#f59e0b", 3);
            ctx.font = "bold 13px -apple-system, sans-serif";
            const tw = ctx.measureText(z.label).width + 18;
            const bx = Math.max(8, Math.min(W - tw - 8, z.x + z.w / 2 - tw / 2));
            const by = Math.max(8, z.y - 28);
            this.roundRect(ctx, bx, by, tw, 24, 8, "#4a3326", "#fff7ed", 2);
            ctx.fillStyle = "#fff7ed";
            ctx.fillText(z.label, bx + 9, by + 16);
        }

        // Floating effects
        ctx.font = "bold 15px -apple-system, sans-serif";
        for (const ef of this.effects) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, ef.life);
            ctx.fillStyle = "#fff";
            ctx.fillText(ef.text, ef.x - 28 + 1, ef.y + 1);
            ctx.fillStyle = ef.color;
            ctx.fillText(ef.text, ef.x - 28, ef.y);
            ctx.restore();
        }
    }

    renderDiningScene(ctx) {
        // Cream striped cafe wall
        ctx.fillStyle = "#fff5e6";
        ctx.fillRect(0, 0, W, 200);
        ctx.fillStyle = "#ffecd1";
        for (let x = 0; x < W; x += 40) ctx.fillRect(x, 0, 20, 200);
        // Wainscoting
        ctx.fillStyle = "#f2c6a0";
        ctx.fillRect(0, 178, W, 26);
        // Warm wooden floor
        ctx.fillStyle = "#e6b88a";
        ctx.fillRect(0, 204, W, H - 204);
        ctx.strokeStyle = "#d4a070";
        ctx.lineWidth = 2;
        for (let y = 240; y < H; y += 36) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }

        // Cute entrance door (left)
        this.roundRect(ctx, 26, 86, 84, 124, 14, "#8fd3fe");
        this.roundRect(ctx, 34, 96, 68, 56, 8, "#dcf4ff", "#4a3326", 2);
        ctx.fillStyle = "#4a3326";
        ctx.font = "bold 12px -apple-system, sans-serif";
        ctx.fillText("欢迎光临", 44, 78);

        // Sunny window (center-left)
        this.roundRect(ctx, 150, 44, 160, 96, 14, "#bae6fd");
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(195, 86, 16, 0, Math.PI * 2);
        ctx.arc(215, 82, 20, 0, Math.PI * 2);
        ctx.arc(238, 88, 14, 0, Math.PI * 2);
        ctx.fill();

        // Pass-through serving window (or conveyor!)
        this.roundRect(ctx, 452, 122, 146, 78, 10, "#fde8cd");
        ctx.fillStyle = "#5c3d2e";
        ctx.font = "bold 12px -apple-system, sans-serif";
        ctx.fillText(this.hasUpgrade("conveyor") ? "传菜传送带 ⚡" : "后厨传菜口", 482, 114);
        if (this.hasUpgrade("conveyor")) {
            ctx.fillStyle = "#64748b";
            ctx.fillRect(460, 178, 130, 14);
            ctx.fillStyle = "#cbd5e1";
            const shift = (this.tick * 2) % 20;
            for (let cx = 464 + shift; cx < 584; cx += 20) ctx.fillRect(cx, 181, 8, 8);
        }
        this.passWindow.forEach((dish, i) => {
            ctx.font = "28px sans-serif";
            ctx.fillText(DISHES[dish].icon, 470 + i * 40, 168);
        });

        // Door to kitchen (far right)
        this.roundRect(ctx, 616, 120, 88, 176, 12, "#c98a5b");
        this.roundRect(ctx, 632, 140, 56, 44, 8, "#fef3c7");
        ctx.fillStyle = "#fff";
        ctx.font = "bold 13px -apple-system, sans-serif";
        ctx.fillText("去后厨 →", 630, 224);

        // Cat helpers in dining room
        if (this.hasUpgrade("cat_cashier")) {
            this.drawCatHelper(ctx, 376, 148, "#f59e0b", "收银·布丁");
        }
        if (this.hasUpgrade("cat_server")) {
            const sx = 240 + Math.sin(this.tick * 0.03) * 140;
            this.drawCatHelper(ctx, sx, 360, "#334155", "传菜·芝麻");
        }

        // Tables & seated guests
        for (const t of this.tables) {
            if (t.guest) {
                const g = t.guest;
                const bounce = g.state === "eating" ? Math.abs(Math.sin(this.tick * 0.2)) * -8 : Math.sin(this.tick * 0.08) * 2;
                this.drawAnimal(ctx, g.animal, t.x, t.y - 36, 1, bounce, g.state === "eating" ? "happy" : "normal");

                if (g.state === "waiting") {
                    // Order bubble + patience bar
                    this.roundRect(ctx, t.x - 42, t.y - 112, 84, 42, 12, "#ffffff");
                    ctx.font = "22px sans-serif";
                    ctx.fillText(DISHES[g.order].icon, t.x - 14, t.y - 84);
                    const pct = Math.max(0, g.patience / g.maxPatience);
                    ctx.fillStyle = "#e2e8f0";
                    ctx.fillRect(t.x - 32, t.y - 76, 64, 5);
                    ctx.fillStyle = pct > 0.45 ? "#22c55e" : (pct > 0.2 ? "#f59e0b" : "#ef4444");
                    ctx.fillRect(t.x - 32, t.y - 76, 64 * pct, 5);
                }
            }

            // Wooden round table
            this.roundRect(ctx, t.x - 52, t.y - 4, 104, 44, 14, "#d99b66");
            this.roundRect(ctx, t.x - 46, t.y + 2, 92, 28, 10, "#fff7ed", "#d99b66", 2);

            if (t.guest && t.guest.state === "eating") {
                ctx.font = "26px sans-serif";
                ctx.fillText(DISHES[t.guest.servedDish].icon, t.x - 14, t.y + 24);
            }
            if (t.coin > 0) {
                const bob = Math.sin(this.tick * 0.15) * 3;
                this.roundRect(ctx, t.x - 28, t.y + 2 + bob, 56, 26, 12, "#fef08a", "#d97706", 2);
                ctx.fillStyle = "#92400e";
                ctx.font = "bold 13px -apple-system, sans-serif";
                ctx.fillText(`💰${t.coin}`, t.x - 20, t.y + 20 + bob);
            }
        }

        // Walking guests entering/leaving
        for (const w of this.walkingGuests) {
            const hop = Math.abs(Math.sin(this.tick * 0.25)) * -8;
            this.drawAnimal(ctx, w.animal, w.x, w.y, 0.9, hop, w.angry ? "normal" : "happy");
            if (w.angry) {
                ctx.font = "18px sans-serif";
                ctx.fillText("💢", w.x + 14, w.y - 26);
            }
        }
    }

    renderKitchenScene(ctx) {
        // Pastel kitchen tile wall
        ctx.fillStyle = "#fef6ec";
        ctx.fillRect(0, 0, W, 210);
        ctx.strokeStyle = "#f5e1cc";
        ctx.lineWidth = 1.5;
        for (let x = 0; x < W; x += 32) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 210); ctx.stroke();
        }
        for (let y = 0; y < 210; y += 32) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }
        // Kitchen floor
        ctx.fillStyle = "#e8d5c4";
        ctx.fillRect(0, 210, W, H - 210);

        // Countertop base
        this.roundRect(ctx, 16, 232, 588, 146, 16, "#d9a06c");

        // Ingredient shelves (left)
        this.roundRect(ctx, 24, 162, 94, 92, 12, "#fff7ed");
        ctx.font = "34px sans-serif";
        ctx.fillText("🥣", 52, 214);
        ctx.font = "bold 12px -apple-system, sans-serif";
        ctx.fillStyle = "#5c3d2e";
        ctx.fillText("蛋糕面糊", 44, 242);

        this.roundRect(ctx, 24, 266, 94, 92, 12, "#fff1f2");
        ctx.font = "34px sans-serif";
        ctx.fillText("🍓", 52, 318);
        ctx.fillStyle = "#b83b5e";
        ctx.fillText("新鲜草莓", 44, 346);

        // Chopping board
        this.roundRect(ctx, 140, 244, 126, 102, 12, "#f3cfa4");
        ctx.fillStyle = "#5c3d2e";
        ctx.font = "bold 12px -apple-system, sans-serif";
        ctx.fillText(`切配案板 (成品:${this.board.readyBerries})`, 148, 264);
        if (this.board.hasBerry) {
            ctx.font = "30px sans-serif";
            ctx.fillText("🍓", 184, 312);
            ctx.fillStyle = "#e11d48";
            ctx.font = "bold 12px -apple-system, sans-serif";
            ctx.fillText(`连点切碎 ${this.board.chops}/3`, 164, 336);
        } else if (this.hasUpgrade("auto_chopper")) {
            ctx.fillStyle = "#16a34a";
            ctx.font = "bold 12px -apple-system, sans-serif";
            ctx.fillText("⚙️ 自动切果机运行中", 148, 306);
        }

        // Ovens
        const drawOven = (oven, x, y, label) => {
            const bg = oven.state === "burnt" ? "#475569" : (oven.state === "ready" ? "#fef08a" : "#fed7aa");
            this.roundRect(ctx, x, y, 108, 86, 12, bg);
            this.roundRect(ctx, x + 12, y + 26, 84, 40, 8, oven.state === "baking" ? "#fb923c" : "#334155", "#4a3326", 2);
            ctx.fillStyle = "#4a3326";
            ctx.font = "bold 12px -apple-system, sans-serif";
            ctx.fillText(label, x + 12, y + 18);
            if (oven.state === "baking") {
                ctx.fillStyle = "#fff";
                ctx.fillRect(x + 16, y + 54, 76, 6);
                ctx.fillStyle = "#22c55e";
                ctx.fillRect(x + 16, y + 54, 76 * oven.progress, 6);
                ctx.font = "20px sans-serif";
                ctx.fillText("🧁", x + 44, y + 48);
            } else if (oven.state === "ready") {
                ctx.font = "24px sans-serif";
                ctx.fillText("🍰", x + 42, y + 54);
                ctx.fillStyle = "#15803d";
                ctx.fillText("烤好! 点取出", x + 20, y + 80);
            } else if (oven.state === "burnt") {
                ctx.font = "22px sans-serif";
                ctx.fillText("💨", x + 42, y + 54);
                ctx.fillStyle = "#fff";
                ctx.fillText("烤糊了! 点清理", x + 14, y + 80);
            }
        };
        drawOven(this.ovens[0], 286, 162, this.hasUpgrade("dual_oven") ? "🔥 快烤炉 1" : "🔥 烤箱 1");
        if (this.hasUpgrade("dual_oven")) {
            drawOven(this.ovens[1], 286, 66, "🔥 快烤炉 2");
        }

        // Coffee machine
        this.roundRect(ctx, 416, 162, 96, 86, 12, this.coffee.state === "ready" ? "#d9f99d" : "#e2e8f0");
        ctx.fillStyle = "#4a3326";
        ctx.font = "bold 12px -apple-system, sans-serif";
        ctx.fillText("☕ 拿铁咖啡机", 424, 180);
        if (this.coffee.state === "brewing") {
            ctx.fillStyle = "#78350f";
            ctx.fillRect(430, 224, 68 * this.coffee.progress, 8);
            ctx.font = "22px sans-serif";
            ctx.fillText("☕", 452, 214);
        } else if (this.coffee.state === "ready") {
            ctx.font = "26px sans-serif";
            ctx.fillText("☕✨", 442, 218);
            ctx.fillStyle = "#15803d";
            ctx.fillText("点取拿铁", 440, 240);
        } else {
            ctx.fillStyle = "#64748b";
            ctx.fillText("点击现磨", 440, 218);
        }

        // Assembly Plate
        this.roundRect(ctx, 288, 274, 148, 86, 12, "#ffffff");
        ctx.fillStyle = "#4a3326";
        ctx.font = "bold 12px -apple-system, sans-serif";
        ctx.fillText("🍽️ 组装装盘区", 316, 294);
        if (this.plate.hasCake) {
            ctx.font = "32px sans-serif";
            ctx.fillText(this.plate.hasBerry ? "🍓🍰" : "🍰", 332, 336);
            ctx.fillStyle = "#b83b5e";
            ctx.fillText(this.plate.hasBerry ? "点此出餐!" : "点加草莓或直接出餐", 300, 354);
        } else {
            ctx.fillStyle = "#94a3b8";
            ctx.fillText("等待蛋糕胚出炉", 320, 330);
        }

        // Kitchen Pass-through
        this.roundRect(ctx, 462, 274, 134, 86, 12, "#fde8cd");
        ctx.fillStyle = "#5c3d2e";
        ctx.font = "bold 12px -apple-system, sans-serif";
        ctx.fillText(this.hasUpgrade("conveyor") ? "🛎️ 传菜带 (自动)" : `🛎️ 传菜口 (${this.passWindow.length}/3)`, 476, 294);
        this.passWindow.forEach((d, i) => {
            ctx.font = "24px sans-serif";
            ctx.fillText(DISHES[d].icon, 474 + i * 38, 336);
        });

        // Prep cat helper
        if (this.hasUpgrade("cat_prep")) {
            this.drawCatHelper(ctx, 198, 120, "#fb923c", "烘焙·年糕");
        }

        // Door back to dining (far right)
        this.roundRect(ctx, 618, 120, 86, 176, 12, "#c98a5b");
        this.roundRect(ctx, 632, 140, 56, 44, 8, "#dcf4ff");
        ctx.fillStyle = "#fff";
        ctx.font = "bold 13px -apple-system, sans-serif";
        ctx.fillText("← 回餐厅", 632, 224);
    }
}
