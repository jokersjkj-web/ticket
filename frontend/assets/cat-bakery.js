import { api } from "./api.js?v=20261211c";

const GAME_CODE = "cat-kitchen-v2";
const W = 720;
const H = 405;
const DAY_DURATION = 75;

const ASSETS = {
    bgDining: "./assets/bakery/bg-cafe.jpg?v=20261211c",
    bgKitchen: "./assets/bakery/bg-kitchen.jpg?v=20261211c",
    pudding: "./assets/bakery/cat-pudding.png?v=20261211c",
    marshmallow: "./assets/bakery/cat-marshmallow.png?v=20261211c",
    mochi: "./assets/bakery/cat-mochi.png?v=20261211c",
    sesame: "./assets/bakery/cat-sesame.png?v=20261211c"
};

const DISHES = {
    cake: { id: "cake", name: "香草蛋糕", icon: "🍰", price: 25 },
    berry_cake: { id: "berry_cake", name: "草莓蛋糕", icon: "🍓", price: 42 },
    latte: { id: "latte", name: "云朵拿铁", icon: "☕", price: 32 }
};

const GUEST_PROFILES = [
    { id: "pudding", name: "布丁", sprite: "pudding" },
    { id: "marshmallow", name: "棉花糖", sprite: "marshmallow" },
    { id: "mochi", name: "年糕", sprite: "mochi" },
    { id: "sesame", name: "芝麻", sprite: "sesame" }
];

const UPGRADES = [
    { id: "auto_chopper", name: "自动切果机", icon: "⚙️", cost: 90, desc: "后厨木案板自动运转切果，每 4 秒产出切好的新鲜草莓" },
    { id: "dual_oven", name: "快烤防糊升级", icon: "🔥", cost: 130, desc: "复古烤箱升级双槽快烤、速度翻倍，烤好自动保温永不烤糊" },
    { id: "conveyor", name: "传菜传送带", icon: "🛎️", cost: 150, desc: "传菜窗安装自动履带，后厨成品直达餐厅吧台免来回端" },
    { id: "cat_cashier", name: "收银小猫 · 布丁", icon: "🐱", cost: 110, desc: "橘猫布丁坐镇餐厅吧台，自动帮你收取客人留下的全部金币" },
    { id: "cat_prep", name: "烘焙小猫 · 年糕", icon: "🐾", cost: 180, desc: "三花猫年糕驻守后厨，空闲时自动往烤箱放面糊并装盘" },
    { id: "cat_server", name: "传菜小猫 · 芝麻", icon: "🐈‍⬛", cost: 240, desc: "黑猫芝麻在餐厅巡逻，自动把吧台成品端给对应客人" }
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

        this.phase = "ready"; // ready | playing | summary | shop
        this.scene = "dining"; // dining | kitchen
        this.timeLeft = DAY_DURATION;
        this.dayCoins = 0;
        this.dayServed = 0;
        this.dayMissed = 0;

        this.tray = [];
        this.passWindow = [];

        // 3 natural standing/dining spots on the wooden floor & rug in bg-cafe.jpg
        this.tables = [
            { x: 176, y: 318, guest: null, coin: 0 },
            { x: 350, y: 334, guest: null, coin: 0 },
            { x: 522, y: 320, guest: null, coin: 0 }
        ];
        this.walkingGuests = [];
        this.spawnTimer = 1.2;

        // Kitchen stations mapped to real painted furniture in bg-kitchen.jpg
        this.ovens = [
            { state: "empty", progress: 0, burnTimer: 0 },
            { state: "empty", progress: 0, burnTimer: 0 }
        ];
        this.board = { hasBerry: false, chops: 0, readyBerries: 0 };
        this.coffee = { state: "empty", progress: 0 };
        this.plate = { hasCake: false, hasBerry: false };

        this.autoTimers = { chopper: 0, prep: 0, cashier: 0, server: 0 };
        this.effects = [];
        this.particles = [];
        this.hoverZone = null;

        this.canvas = rootEl.querySelector("#kitchen-canvas");
        this.ctx = this.canvas ? this.canvas.getContext("2d") : null;

        // Preload real illustrated backgrounds & transparent cat sprites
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
        this.particles = [];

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
                desc.textContent = this.progress.day === 1
                    ? "点击餐厅右侧入口进入实景后厨：取面糊放进复古烤箱、取草莓在木案板连点 3 下切碎，组装后放到右侧传菜窗，回餐厅递给小动物顾客！"
                    : "今天全菜单开放：香草蛋糕、草莓蛋糕、黄铜咖啡机现磨拿铁！买齐自动化设备与猫咪帮手，打造全自动甜品流水线！";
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
        this.hoverZone = null;
        this.updateHud();
    }

    // --- Real Illustrated Scene Hotspots (aligned to bg-cafe.jpg & bg-kitchen.jpg) ---
    getZones() {
        if (this.scene === "dining") {
            const zones = [
                { id: "door_kitchen", label: "🚪 进入后厨", x: 612, y: 120, w: 96, h: 190 },
                { id: "pass_window", label: "🛎️ 吧台传菜区 (点取餐)", x: 408, y: 204, w: 184, h: 92 }
            ];
            this.tables.forEach((t, idx) => {
                zones.push({
                    id: `table_${idx}`,
                    tableIdx: idx,
                    label: t.coin > 0 ? `💰 收取 ${t.coin} 金币` : (t.guest ? `🍽️ 给${t.guest.animal.name}上菜` : "空位"),
                    x: t.x - 56,
                    y: t.y - 108,
                    w: 112,
                    h: 132
                });
            });
            return zones;
        }

        // Kitchen real furniture zones (mapped directly onto bg-kitchen.jpg)
        return [
            { id: "door_dining", label: "🚪 推门回餐厅", x: 618, y: 34, w: 92, h: 356 },
            { id: "shelf_batter", label: "🥣 面粉牛奶架 (取面糊进烤箱)", x: 20, y: 108, w: 108, h: 112 },
            { id: "shelf_berry", label: "🍓 新鲜草莓篮 (放上案板)", x: 20, y: 224, w: 108, h: 132 },
            { id: "board", label: "🔪 实木案板 (连点切草莓)", x: 148, y: 198, w: 106, h: 74 },
            { id: "plate", label: "🍽️ 组装装盘台 (加草莓/出餐)", x: 256, y: 198, w: 98, h: 74 },
            { id: "oven_0", label: this.hasUpgrade("dual_oven") ? "🔥 双槽快烤炉" : "🔥 复古大烤箱", x: 358, y: 196, w: 86, h: 110 },
            { id: "coffee", label: "☕ 黄铜意式咖啡机", x: 444, y: 158, w: 82, h: 74 },
            { id: "kitchen_pass", label: "🛎️ 传菜窗 (放到前台)", x: 530, y: 80, w: 82, h: 168 }
        ];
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

    spawnParticles(x, y, color, count = 7) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spd = 30 + Math.random() * 60;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * spd,
                vy: Math.sin(angle) * spd - 35,
                r: 2.5 + Math.random() * 3,
                color,
                life: 0.7 + Math.random() * 0.3
            });
        }
    }

    handleZoneClick(z, cx, cy) {
        if (z.id === "door_kitchen") { this.switchScene("kitchen"); return; }
        if (z.id === "door_dining") { this.switchScene("dining"); return; }

        // --- DINING ---
        if (z.id === "pass_window") {
            if (!this.passWindow.length) {
                this.addEffect(cx, cy, "吧台还没有成品，去后厨做吧", "#7c5846");
                return;
            }
            if (this.tray.length >= 2) {
                this.addEffect(cx, cy, "手里托盘满啦 (最多 2 份)", "#d97706");
                return;
            }
            const dish = this.passWindow.shift();
            this.tray.push(dish);
            this.addEffect(cx, cy, `端起 ${DISHES[dish].icon}`, "#15803d");
            this.updateHud();
            return;
        }

        if (z.id.startsWith("table_")) {
            const t = this.tables[z.tableIdx];
            if (t.coin > 0) {
                this.dayCoins += t.coin;
                this.addEffect(t.x, t.y - 40, `+${t.coin} 💰`, "#d97706");
                this.spawnParticles(t.x, t.y - 20, "#facc15", 10);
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
                if (this.hasUpgrade("conveyor")) {
                    const pwIdx = this.passWindow.findIndex(d => d === t.guest.order);
                    if (pwIdx >= 0) {
                        const dish = this.passWindow.splice(pwIdx, 1)[0];
                        this.serveGuest(t, dish);
                        return;
                    }
                }
                this.addEffect(t.x, t.y - 60, `想要 ${DISHES[t.guest.order].icon}${DISHES[t.guest.order].name}`, "#e11d48");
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
            this.addEffect(400, 215, "面糊入炉烘烤 🔥", "#ea580c");
            this.spawnParticles(400, 240, "#fb923c", 6);
            return;
        }

        if (z.id === "shelf_berry") {
            if (this.board.hasBerry) {
                this.addEffect(200, 210, "案板上已有草莓，连点案板切碎！", "#e11d48");
                return;
            }
            this.board.hasBerry = true;
            this.board.chops = 0;
            this.addEffect(200, 210, "放上草莓！连点案板 3 下", "#e11d48");
            return;
        }

        if (z.id === "board") {
            if (!this.board.hasBerry) {
                if (this.board.readyBerries > 0) {
                    this.addEffect(cx, cy, `已备好 ${this.board.readyBerries} 份草莓`, "#15803d");
                } else {
                    this.addEffect(cx, cy, "先点左边草莓篮拿草莓", "#7c5846");
                }
                return;
            }
            this.board.chops += 1;
            this.spawnParticles(202, 232, "#f43f5e", 8);
            if (this.board.chops < 3) {
                this.addEffect(202, 206, `切! (${this.board.chops}/3)`, "#e11d48");
            } else {
                this.board.hasBerry = false;
                this.board.chops = 0;
                this.board.readyBerries = Math.min(4, this.board.readyBerries + 1);
                this.addEffect(202, 206, "草莓切好啦 🍓✨", "#15803d");
            }
            return;
        }

        if (z.id === "oven_0") {
            const maxOvens = this.hasUpgrade("dual_oven") ? 2 : 1;
            const readySlot = this.ovens.slice(0, maxOvens).find(o => o.state === "ready");
            if (readySlot) {
                if (this.plate.hasCake) {
                    this.addEffect(cx, cy, "装盘台已有蛋糕胚，先出餐！", "#d97706");
                    return;
                }
                readySlot.state = "empty";
                readySlot.progress = 0;
                this.plate.hasCake = true;
                this.addEffect(304, 210, "出炉装盘 🍰", "#15803d");
                this.spawnParticles(400, 230, "#fde047", 8);
                return;
            }
            const burntSlot = this.ovens.slice(0, maxOvens).find(o => o.state === "burnt");
            if (burntSlot) {
                burntSlot.state = "empty";
                burntSlot.progress = 0;
                burntSlot.burnTimer = 0;
                this.addEffect(cx, cy, "清理掉烤糊的蛋糕 💨", "#64748b");
                return;
            }
            const emptySlot = this.ovens.slice(0, maxOvens).find(o => o.state === "empty");
            if (emptySlot) {
                emptySlot.state = "baking";
                emptySlot.progress = 0;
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
                this.addEffect(cx, cy, "萃取云朵拿铁中 ☕", "#78350f");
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
                this.addEffect(cx, cy, "等待烤箱烤出蛋糕胚", "#7c5846");
                return;
            }
            if (!this.plate.hasBerry && this.board.readyBerries > 0) {
                this.board.readyBerries -= 1;
                this.plate.hasBerry = true;
                this.spawnParticles(304, 230, "#fb7185", 8);
                this.addEffect(304, 206, "铺上草莓！🍓🍰", "#e11d48");
                return;
            }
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
                    this.addEffect(cx, cy, "传菜窗放满啦！", "#d97706");
                    return;
                }
                this.passWindow.push(dishId);
                this.plate.hasCake = false;
                this.plate.hasBerry = false;
                this.addEffect(566, 172, `放上传菜窗 ${DISHES[dishId].icon}`, "#15803d");
                this.updateHud();
            } else if (this.tray.length > 0 && this.passWindow.length < 3) {
                const d = this.tray.pop();
                this.passWindow.push(d);
                this.addEffect(566, 172, `放上传菜窗 ${DISHES[d].icon}`, "#15803d");
                this.updateHud();
            } else {
                this.addEffect(cx, cy, "做好餐品后放这里传到餐厅", "#7c5846");
            }
        }
    }

    pushFinishedDish(dishId, cx, cy) {
        if (this.hasUpgrade("conveyor") && this.passWindow.length < 3) {
            this.passWindow.push(dishId);
            this.addEffect(566, 172, `${DISHES[dishId].icon} 传送带直达前台！`, "#0284c7");
            this.updateHud();
            return true;
        }
        if (this.tray.length < 2) {
            this.tray.push(dishId);
            this.addEffect(cx, cy, `端上托盘 ${DISHES[dishId].icon}`, "#15803d");
            this.updateHud();
            return true;
        }
        if (this.passWindow.length < 3) {
            this.passWindow.push(dishId);
            this.addEffect(566, 172, `放到传菜窗 ${DISHES[dishId].icon}`, "#15803d");
            this.updateHud();
            return true;
        }
        this.addEffect(cx, cy, "托盘和传菜窗都满啦！", "#d97706");
        return false;
    }

    serveGuest(table, dishId) {
        const g = table.guest;
        if (!g) return;
        g.state = "eating";
        g.eatTimer = 2.4;
        g.servedDish = dishId;
        this.dayServed += 1;
        this.addEffect(table.x, table.y - 70, "好幸福呀！💗", "#e11d48");
        this.spawnParticles(table.x, table.y - 45, "#f472b6", 10);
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
        const maxPatience = Math.max(26, 40 - this.progress.day * 1.5);

        this.walkingGuests.push({
            mode: "in",
            animal,
            order,
            x: -24,
            y: 334,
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
            this.spawnTimer = Math.max(4.5, 8.0 - this.progress.day * 0.5);
        }

        // Walking guests
        for (let i = this.walkingGuests.length - 1; i >= 0; i--) {
            const w = this.walkingGuests[i];
            const dx = w.tx - w.x;
            const dy = w.ty - w.y;
            const dist = Math.hypot(dx, dy);
            const speed = 155 * dt;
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
                        mode: "out",
                        angry: true,
                        animal: g.animal,
                        x: t.x,
                        y: t.y,
                        tx: -32,
                        ty: 334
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
                        y: t.y,
                        tx: -32,
                        ty: 334
                    });
                    t.guest = null;
                }
            }
        }

        // Ovens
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
                if (o.burnTimer >= 9.5) o.state = "burnt";
            }
        }

        // Coffee
        if (this.coffee.state === "brewing") {
            this.coffee.progress += dt * 0.34;
            if (this.coffee.progress >= 1) {
                this.coffee.progress = 1;
                this.coffee.state = "ready";
            }
        }

        // Automation upgrades
        if (this.hasUpgrade("auto_chopper") && this.board.readyBerries < 4) {
            this.autoTimers.chopper += dt;
            if (this.autoTimers.chopper >= 4.0) {
                this.autoTimers.chopper = 0;
                this.board.readyBerries += 1;
                if (this.scene === "kitchen") this.addEffect(202, 206, "自动切好 🍓", "#15803d");
            }
        }

        if (this.hasUpgrade("cat_cashier")) {
            this.autoTimers.cashier += dt;
            if (this.autoTimers.cashier >= 1.2) {
                this.autoTimers.cashier = 0;
                for (const t of this.tables) {
                    if (t.coin > 0) {
                        this.dayCoins += t.coin;
                        if (this.scene === "dining") this.addEffect(t.x, t.y - 36, `布丁收银 +${t.coin}💰`, "#d97706");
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
            this.effects[i].y -= 28 * dt;
            this.effects[i].life -= dt * 1.1;
            if (this.effects[i].life <= 0) this.effects.splice(i, 1);
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 120 * dt;
            p.life -= dt * 1.5;
            if (p.life <= 0) this.particles.splice(i, 1);
        }

        if (this.tick % 12 === 0) this.updateHud();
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
        if (sceneBtn) sceneBtn.textContent = this.scene === "dining" ? "🚪 进入后厨" : "🚪 回到餐厅";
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
                const burntRisk = this.ovens.some(o => o.state === "ready" && o.burnTimer > 5 && !this.hasUpgrade("dual_oven"));
                const readyOven = this.ovens.some(o => o.state === "ready");
                if (burntRisk) radarEl.textContent = "⚠️ 后厨烤箱快烤糊啦！快去取出！";
                else if (readyOven) radarEl.textContent = "🔔 后厨烤箱已烤好！";
                else if (this.passWindow.length) radarEl.textContent = `吧台待取：${this.passWindow.map(d => DISHES[d].icon).join(" ")}`;
                else radarEl.textContent = "点击右侧木门或顶部按钮进后厨制作";
            }
        }
    }

    // --- Real Illustrated Scene Rendering (Zero ugly boxes!) ---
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
        // Soft ground shadow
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
        ctx.fillStyle = "rgba(255, 250, 244, 0.88)";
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
            const offset = (this.tick * 0.8 + i * 16) % 36;
            const sx = cx + Math.sin(this.tick * 0.08 + i * 2) * 8 + (i - 1) * 7;
            const sy = cy - offset;
            ctx.beginPath();
            ctx.arc(sx, sy, 4 + offset * 0.12, 0, Math.PI * 2);
            ctx.fill();
        }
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

        // Subtle warm glow + neat floating tag ONLY on hover (no ugly boxes!)
        if (this.hoverZone && this.phase === "playing") {
            const z = this.hoverZone;
            const cx = z.x + z.w / 2;
            const cy = z.y + z.h / 2;
            const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, Math.max(z.w, z.h) * 0.65);
            g.addColorStop(0, "rgba(255, 244, 196, 0.32)");
            g.addColorStop(1, "rgba(255, 244, 196, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(z.x - 16, z.y - 16, z.w + 32, z.h + 32);

            ctx.font = "bold 12px -apple-system, sans-serif";
            const tw = ctx.measureText(z.label).width + 20;
            const bx = Math.max(10, Math.min(W - tw - 10, cx - tw / 2));
            const by = Math.max(10, z.y - 26);
            this.drawPill(ctx, bx, by, tw, 24, "rgba(74, 48, 34, 0.9)", "#fde68a");
            ctx.fillStyle = "#fffaf2";
            ctx.fillText(z.label, bx + 10, by + 16);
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

        // Floating effects
        ctx.font = "bold 14px -apple-system, sans-serif";
        for (const ef of this.effects) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, ef.life);
            ctx.fillStyle = "rgba(255,255,255,0.9)";
            ctx.fillText(ef.text, ef.x - 28 + 1, ef.y + 1);
            ctx.fillStyle = ef.color;
            ctx.fillText(ef.text, ef.x - 28, ef.y);
            ctx.restore();
        }
    }

    renderDining(ctx) {
        const bg = this.images.bgDining;
        if (bg && bg.complete && bg.naturalWidth) {
            ctx.drawImage(bg, 0, 0, W, H);
        } else {
            ctx.fillStyle = "#f9ecdc";
            ctx.fillRect(0, 0, W, H);
        }

        // Subtle wooden signpost pointing to Kitchen on far right
        this.drawPill(ctx, 618, 128, 86, 28, "rgba(255, 248, 238, 0.92)", "#c08457");
        ctx.fillStyle = "#6b442a";
        ctx.font = "bold 12px -apple-system, sans-serif";
        ctx.fillText("🚪 去后厨 →", 627, 146);

        // Conveyor strip on the real wooden counter if upgraded
        if (this.hasUpgrade("conveyor")) {
            ctx.fillStyle = "rgba(71, 85, 105, 0.78)";
            ctx.beginPath();
            ctx.roundRect(422, 230, 152, 12, 6);
            ctx.fill();
            ctx.fillStyle = "#e2e8f0";
            const shift = (this.tick * 1.8) % 18;
            for (let cx = 428 + shift; cx < 566; cx += 18) {
                ctx.fillRect(cx, 233, 6, 6);
            }
        }

        // Dishes resting on the real wooden pastry counter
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

        // Hired cat employees physically working inside the real cafe!
        if (this.hasUpgrade("cat_cashier")) {
            this.drawCatSprite(ctx, "pudding", 456, 224, 58, Math.sin(this.tick * 0.1) * 1.5);
        }
        if (this.hasUpgrade("cat_server")) {
            const sx = 280 + Math.sin(this.tick * 0.03) * 150;
            this.drawCatSprite(ctx, "sesame", sx, 386, 66, Math.abs(Math.sin(this.tick * 0.2)) * -5);
        }

        // Seated guests on the real sunlit floorboards & rug
        for (const t of this.tables) {
            if (t.guest) {
                const g = t.guest;
                const hop = g.state === "eating" ? Math.abs(Math.sin(this.tick * 0.22)) * -7 : Math.sin(this.tick * 0.07) * 1.5;
                this.drawCatSprite(ctx, g.animal.sprite, t.x, t.y, 92, hop);

                if (g.state === "waiting") {
                    // Clean storybook speech bubble above animal's head
                    this.drawPill(ctx, t.x - 36, t.y - 134, 72, 34, "rgba(255, 252, 248, 0.96)", "#e8b490");
                    ctx.font = "20px sans-serif";
                    ctx.fillText(DISHES[g.order].icon, t.x - 11, t.y - 112);

                    const pct = Math.max(0, g.patience / g.maxPatience);
                    ctx.fillStyle = "#e2e8f0";
                    ctx.fillRect(t.x - 26, t.y - 103, 52, 4);
                    ctx.fillStyle = pct > 0.45 ? "#22c55e" : (pct > 0.2 ? "#f59e0b" : "#ef4444");
                    ctx.fillRect(t.x - 26, t.y - 103, 52 * pct, 4);
                } else if (g.state === "eating") {
                    this.drawPill(ctx, t.x - 28, t.y - 126, 56, 28, "rgba(255, 241, 242, 0.95)", "#fda4af");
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

        // Walking guests entering/leaving with bouncy step animation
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
        if (bg && bg.complete && bg.naturalWidth) {
            ctx.drawImage(bg, 0, 0, W, H);
        } else {
            ctx.fillStyle = "#f9ecdc";
            ctx.fillRect(0, 0, W, H);
        }

        // Subtle wooden tag on the real glass kitchen door
        this.drawPill(ctx, 622, 54, 84, 28, "rgba(255, 248, 238, 0.92)", "#c08457");
        ctx.fillStyle = "#6b442a";
        ctx.font = "bold 12px -apple-system, sans-serif";
        ctx.fillText("← 回餐厅", 636, 72);

        // Prep cat helper standing behind the real prep table
        if (this.hasUpgrade("cat_prep")) {
            this.drawCatSprite(ctx, "mochi", 268, 214, 62, Math.sin(this.tick * 0.1) * 2);
        }

        // Chopping board live state on the real wooden chopping board
        if (this.board.hasBerry) {
            ctx.font = "28px sans-serif";
            ctx.fillText("🍓", 188, 244);
            this.drawPill(ctx, 162, 248, 78, 22, "rgba(255, 241, 242, 0.94)", "#f43f5e");
            ctx.fillStyle = "#be123c";
            ctx.font = "bold 11px -apple-system, sans-serif";
            ctx.fillText(`连点切 ${this.board.chops}/3`, 174, 263);
        }
        if (this.board.readyBerries > 0) {
            this.drawPill(ctx, 166, 188, 70, 22, "rgba(240, 253, 244, 0.94)", "#22c55e");
            ctx.fillStyle = "#15803d";
            ctx.font = "bold 11px -apple-system, sans-serif";
            ctx.fillText(`切好🍓 ×${this.board.readyBerries}`, 174, 203);
        }
        if (this.hasUpgrade("auto_chopper")) {
            this.drawPill(ctx, 152, 272, 98, 20, "rgba(255, 250, 240, 0.9)", "#d97706");
            ctx.fillStyle = "#92400e";
            ctx.font = "bold 10px -apple-system, sans-serif";
            ctx.fillText("⚙️ 自动切果运转中", 158, 286);
        }

        // Assembly plate on the real right half of the prep table
        if (this.plate.hasCake) {
            ctx.fillStyle = "rgba(255,255,255,0.92)";
            ctx.beginPath();
            ctx.ellipse(304, 244, 24, 9, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.font = "28px sans-serif";
            ctx.fillText(this.plate.hasBerry ? "🍓🍰" : "🍰", this.plate.hasBerry ? 280 : 290, 244);
        }

        // Live oven glow, progress ring & steam directly on the real cream oven door!
        const maxOvens = this.hasUpgrade("dual_oven") ? 2 : 1;
        for (let i = 0; i < maxOvens; i++) {
            const o = this.ovens[i];
            const ox = maxOvens === 2 ? (384 + i * 36) : 402;
            const oy = 258;
            if (o.state === "baking") {
                ctx.fillStyle = "rgba(251, 146, 60, 0.35)";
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

        // Live espresso machine brewing & steam directly on the real brass machine!
        if (this.coffee.state === "brewing") {
            this.drawRingProgress(ctx, 484, 196, 14, this.coffee.progress, "#92400e");
            this.drawSteam(ctx, 484, 166, false);
        } else if (this.coffee.state === "ready") {
            this.drawRingProgress(ctx, 484, 196, 14, 1, "#22c55e");
            ctx.font = "17px sans-serif";
            ctx.fillText("☕", 475, 202);
            this.drawSteam(ctx, 484, 166, false);
        }

        // Pass-through window dishes sitting on the real wooden sill!
        if (this.hasUpgrade("conveyor")) {
            ctx.fillStyle = "rgba(71, 85, 105, 0.75)";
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
