import { api } from "./api.js?v=20261211";

const GAME_CODE = "cat-bakery";

const CATS = [
    {
        id: "pudding",
        name: "布丁",
        breed: "奶酪橘猫",
        img: "./assets/bakery/cat-pudding.png?v=20261211",
        cost: 0,
        pos: { left: "44%", bottom: "7%" },
        perk: "店长招牌：摸摸头掉落额外小费",
        lines: [
            "喵呜～今天也要开开心心的呀！",
            "布丁帮你把烦恼都踩踩软啦 🐾",
            "咕噜咕噜…再多摸两下好不好～",
            "刚才偷闻了一下草莓蛋糕，好香！"
        ]
    },
    {
        id: "marshmallow",
        name: "棉花糖",
        breed: "蓝眼布偶",
        img: "./assets/bakery/cat-marshmallow.png?v=20261211",
        cost: 80,
        pos: { left: "21%", bottom: "11%" },
        perk: "温柔迎宾：每单甜品收益 +8 金币",
        lines: [
            "阳光晒在毛毛上，暖呼呼的～",
            "你来啦，棉花糖一直在窗边等你哦",
            "蓝眼睛里装满了今天的云朵 ☁️",
            "累了就靠在棉花糖身上歇一会儿吧"
        ]
    },
    {
        id: "mochi",
        name: "年糕",
        breed: "草莓三花",
        img: "./assets/bakery/cat-mochi.png?v=20261211",
        cost: 160,
        pos: { left: "68%", bottom: "9%" },
        perk: "甜品学徒：制作速度更快，每单 +12 金币",
        lines: [
            "这个草莓小蛋糕是我亲手护送的！🍓",
            "圆滚滚不是胖，是装满了可爱！",
            "咔嚓咔嚓～今天也想吃甜滋滋的点心",
            "年糕觉得你比草莓奶油还要甜～"
        ]
    },
    {
        id: "sesame",
        name: "芝麻",
        breed: "丝绒黑猫",
        img: "./assets/bakery/cat-sesame.png?v=20261211",
        cost: 260,
        pos: { left: "81%", bottom: "16%" },
        perk: "幸运主厨：偶发双倍小费，每单 +16 金币",
        lines: [
            "戴上小领巾，我就是最酷的甜品主厨 ✨",
            "黑猫带来的是加倍的好运气！",
            "别看我酷酷的，其实超喜欢被你顺毛",
            "今晚的星星和你的眼睛一样亮"
        ]
    }
];

const RECIPES = [
    { id: "daifuku", name: "草莓云朵大福", icon: "🍓", baseCoins: 24, desc: "软糯外皮包着整颗甜草莓" },
    { id: "pudding", name: "焦糖烤布丁", icon: "🍮", baseCoins: 28, desc: "微苦焦糖配入口即化的奶香" },
    { id: "latte", name: "海盐焦糖拿铁", icon: "☕", baseCoins: 30, desc: "绵密奶泡上拉出一朵小猫爪" },
    { id: "souffle", name: "樱花舒芙蕾", icon: "🥞", baseCoins: 36, desc: "像云朵一样蓬松晃动" },
    { id: "matcha", name: "宇治抹茶生巧塔", icon: "🍵", baseCoins: 40, desc: "微苦回甘的午后小确幸" },
    { id: "cocoa", name: "棉花糖热可可", icon: "🍫", baseCoins: 34, desc: "喝一口整个人都暖起来" }
];

const GUESTS = [
    {
        id: "shiba",
        name: "柴犬邮差 · 阿柴",
        avatar: "🐕",
        greeting: "汪！刚送完一整条街的明信片，好想吃口甜的充充电！",
        thanks: "太好吃啦！明天我还来帮你把樱花街的好消息都寄出去～",
        story: "阿柴每天清晨 6 点就会背着帆布邮包穿过樱花大道。他说，世界上最幸福的事，就是把远方的思念准时送到收件人手里。"
    },
    {
        id: "bunny",
        name: "垂耳兔画师 · 绒绒",
        avatar: "🐰",
        greeting: "画完绘本最后一页了～能给我来一份让人心情变粉红的甜品吗？",
        thanks: "哇，感觉灵感一下子冒出来了！我要把你和猫咪画进下一本书里。",
        story: "绒绒的画本里记录着小镇每一个温柔的午后。她说这家甜品屋窗台上的光线，是她调色盘里最难画出的颜色。"
    },
    {
        id: "redpanda",
        name: "小熊猫书店老板 · 团子",
        avatar: "🦊",
        greeting: "外面风好温柔，带本书来你这儿躲一会儿懒，点份招牌吧～",
        thanks: "甜度刚刚好！下次带几本绝版漫画来和你交换下午茶。",
        story: "团子在街角开着一家不怎么赚钱却永远亮着灯的旧书店。他说，好书和好甜品一样，都能接住疲惫的灵魂。"
    },
    {
        id: "hedgehog",
        name: "刺猬提琴手 · 莫里",
        avatar: "🦔",
        greeting: "刚排练完一首圆舞曲，手指酸酸的，需要一点温暖的味道。",
        thanks: "谢谢你的款待，下次黄昏我来窗边免费拉一首曲子给猫咪们听。",
        story: "莫里以前总害怕自己的刺会不小心扎到别人，直到有一天布丁不怕刺地蹭了蹭他的手背，他才明白温柔从来不会被外壳挡住。"
    },
    {
        id: "bear",
        name: "蜂蜜小熊 · 胖达",
        avatar: "🐻",
        greeting: "闻着香味一路找过来的！今天有没有刚出炉的软乎乎点心？",
        thanks: "幸福得快要飘起来啦！谢谢店长～",
        story: "胖达在山坡上种了一片向日葵花田。每次收获第一罐新蜂蜜，他都会先拎一小瓶放在甜品屋门口。"
    },
    {
        id: "starlight",
        name: "晚风少女 · 小满",
        avatar: "🌙",
        greeting: "今天稍微有点累，推开门看到这么多小猫，瞬间就被治愈了。",
        thanks: "吃完整个人都复活了！有这家小店在，真是太好了。",
        story: "小满常说，生活里不需要每天都有大事发生，只要下班后还能喝到一杯热甜饮、摸到一只软乎乎的小猫，就已经是很棒的一天。"
    }
];

const DECORS = [
    { id: "sunflower", name: "窗台向日葵", icon: "🌻", cost: 45, bonus: 4, pos: { left: "26%", top: "48%" }, desc: "每单 +4 金币" },
    { id: "chime", name: "樱花风铃", icon: "🎐", cost: 70, bonus: 6, pos: { left: "16%", top: "18%" }, desc: "每单 +6 金币" },
    { id: "vinyl", name: "复古唱片机", icon: "📻", cost: 110, bonus: 9, pos: { left: "86%", top: "46%" }, desc: "每单 +9 金币" },
    { id: "cake_tower", name: "草莓甜品架", icon: "🎂", cost: 150, bonus: 12, pos: { left: "63%", top: "53%" }, desc: "每单 +12 金币" },
    { id: "jar", name: "星光许愿瓶", icon: "✨", cost: 190, bonus: 15, pos: { left: "7%", top: "58%" }, desc: "每单 +15 金币" },
    { id: "cushion", name: "云朵小抱枕", icon: "🧸", cost: 230, bonus: 18, pos: { left: "34%", top: "73%" }, desc: "每单 +18 金币" }
];

function defaultBakeryState() {
    return {
        coins: 40,
        hearts: 0,
        servedCount: 0,
        ownedCats: ["pudding"],
        catAffinity: { pudding: 10 },
        ownedDecors: [],
        placedDecors: [],
        unlockedStories: [],
        notes: [
            {
                id: "welcome-1",
                author: "专属纸条",
                text: "欢迎来到你的云朵猫咪甜品屋 🍓 累的时候就点开摸摸小猫、做份甜品，所有温柔都留给你。",
                createdAt: "置顶"
            }
        ],
        lastVisitTs: Date.now()
    };
}

export class CatBakeryGame {
    constructor(rootEl, { onToast, onSummaryChange }) {
        this.rootEl = rootEl;
        this.onToast = onToast;
        this.onSummaryChange = onSummaryChange;

        this.state = defaultBakeryState();
        this.activeTab = "counter";
        this.currentOrder = null;
        this.baking = false;
        this.saving = false;
        this.loaded = false;

        this.bindStaticEvents();
    }

    async loadFromCloud() {
        try {
            const res = await api.loadGameSave(GAME_CODE);
            if (res && res.saveData) {
                const parsed = JSON.parse(res.saveData);
                this.state = { ...defaultBakeryState(), ...parsed };
                if (!this.state.ownedCats?.length) this.state.ownedCats = ["pudding"];
                if (!this.state.catAffinity) this.state.catAffinity = { pudding: 10 };
                if (!this.state.notes) this.state.notes = defaultBakeryState().notes;
            } else {
                this.state = defaultBakeryState();
            }
        } catch {
            this.state = defaultBakeryState();
        }
        this.loaded = true;
        this.claimOfflineTips();
        this.ensureOrder();
        this.renderAll();
        this.emitSummary();
    }

    claimOfflineTips() {
        const now = Date.now();
        const last = Number(this.state.lastVisitTs || now);
        const mins = Math.floor((now - last) / 60000);
        this.state.lastVisitTs = now;
        if (mins >= 3) {
            const rate = 2 + this.state.ownedCats.length * 2 + this.state.placedDecors.length;
            const bonus = Math.min(180, Math.floor((mins / 3) * rate));
            if (bonus > 0) {
                this.state.coins += bonus;
                this.saveToCloud(true);
                setTimeout(() => {
                    this.onToast(`小猫们在你离开时攒了 +${bonus} 金币小费 🐾`, "success");
                }, 400);
            }
        }
    }

    async saveToCloud(silent = true) {
        if (this.saving) return;
        this.saving = true;
        this.state.lastVisitTs = Date.now();
        try {
            await api.saveGameSave(GAME_CODE, JSON.stringify(this.state));
            const status = this.rootEl.querySelector("#bakery-save-status");
            if (status) status.textContent = "已云端同步";
            if (!silent) this.onToast("甜品屋进度已同步到云端", "success");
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
            cats: this.state.ownedCats.length,
            totalCats: CATS.length,
            coins: this.state.coins,
            stories: this.state.unlockedStories.length,
            totalStories: GUESTS.length
        });
    }

    open() {
        if (!this.loaded) {
            this.loadFromCloud();
        } else {
            this.ensureOrder();
            this.renderAll();
        }
    }

    ensureOrder() {
        if (this.currentOrder) return;
        const guest = GUESTS[Math.floor(Math.random() * GUESTS.length)];
        const recipe = RECIPES[Math.floor(Math.random() * RECIPES.length)];
        this.currentOrder = { guest, recipe, done: false };
    }

    calcOrderReward(recipe) {
        let total = recipe.baseCoins;
        if (this.state.ownedCats.includes("marshmallow")) total += 8;
        if (this.state.ownedCats.includes("mochi")) total += 12;
        if (this.state.ownedCats.includes("sesame")) total += 16;
        for (const id of this.state.placedDecors) {
            const d = DECORS.find(item => item.id === id);
            if (d) total += d.bonus;
        }
        // Small affinity bonus
        const affinitySum = Object.values(this.state.catAffinity || {}).reduce((a, b) => a + b, 0);
        total += Math.floor(affinitySum / 25);
        return total;
    }

    bindStaticEvents() {
        this.rootEl.querySelectorAll("[data-bakery-tab]").forEach(btn => {
            btn.addEventListener("click", () => {
                this.activeTab = btn.dataset.bakeryTab;
                this.rootEl.querySelectorAll("[data-bakery-tab]").forEach(b => {
                    b.classList.toggle("active", b.dataset.bakeryTab === this.activeTab);
                });
                this.renderTabPanel();
            });
        });

        this.rootEl.querySelector("#bakery-btn-notes")?.addEventListener("click", () => {
            this.activeTab = "notes";
            this.rootEl.querySelectorAll("[data-bakery-tab]").forEach(b => {
                b.classList.toggle("active", b.dataset.bakeryTab === "notes");
            });
            this.renderTabPanel();
        });

        this.rootEl.querySelector("#bakery-btn-save")?.addEventListener("click", () => this.saveToCloud(false));
    }

    renderAll() {
        this.renderTopStats();
        this.renderRoomStage();
        this.renderTabPanel();
    }

    renderTopStats() {
        this.rootEl.querySelector("#bakery-coins").textContent = this.state.coins;
        this.rootEl.querySelector("#bakery-hearts").textContent = this.state.hearts;
        this.rootEl.querySelector("#bakery-served").textContent = this.state.servedCount;
        this.rootEl.querySelector("#bakery-cats-count").textContent = `${this.state.ownedCats.length}/${CATS.length}`;
    }

    renderRoomStage() {
        const layer = this.rootEl.querySelector("#bakery-sprites-layer");
        if (!layer) return;

        // Placed decor badges
        const decorHtml = this.state.placedDecors.map(id => {
            const d = DECORS.find(x => x.id === id);
            if (!d) return "";
            return `
                <div class="bakery-decor-item" style="left:${d.pos.left};top:${d.pos.top}" title="${d.name} (${d.desc})">
                    <span class="bakery-decor-icon">${d.icon}</span>
                </div>
            `;
        }).join("");

        // Owned cats on the cafe floor
        const catsHtml = this.state.ownedCats.map((catId, idx) => {
            const cat = CATS.find(c => c.id === catId);
            if (!cat) return "";
            return `
                <button type="button" class="bakery-cat-sprite" data-pet-cat="${cat.id}"
                    style="left:${cat.pos.left};bottom:${cat.pos.bottom};animation-delay:${idx * 0.6}s"
                    title="点击摸摸 ${cat.name}">
                    <img src="${cat.img}" alt="${cat.name}" draggable="false">
                    <span class="bakery-cat-name">${cat.name}</span>
                </button>
            `;
        }).join("");

        layer.innerHTML = decorHtml + catsHtml;

        layer.querySelectorAll("[data-pet-cat]").forEach(btn => {
            btn.addEventListener("click", e => {
                const catId = btn.dataset.petCat;
                this.petCat(catId, btn);
            });
        });
    }

    petCat(catId, btnEl) {
        const cat = CATS.find(c => c.id === catId);
        if (!cat) return;

        btnEl.classList.remove("hop");
        void btnEl.offsetWidth;
        btnEl.classList.add("hop");

        const reward = catId === "pudding" ? 3 : 2;
        this.state.coins += reward;
        this.state.hearts += 1;
        this.state.catAffinity[catId] = (this.state.catAffinity[catId] || 0) + 1;

        const line = cat.lines[Math.floor(Math.random() * cat.lines.length)];
        this.showSpeechBubble(btnEl, `${line} (+${reward}💰)`);
        this.spawnFloatingHeart(btnEl);
        this.renderTopStats();
        if (this.activeTab === "cats") this.renderTabPanel();
        this.saveToCloud(true);
    }

    showSpeechBubble(anchorEl, text) {
        const stage = this.rootEl.querySelector("#bakery-room-stage");
        if (!stage) return;
        stage.querySelector(".bakery-speech")?.remove();
        const bubble = document.createElement("div");
        bubble.className = "bakery-speech";
        bubble.textContent = text;
        stage.appendChild(bubble);
        setTimeout(() => bubble.remove(), 2600);
    }

    spawnFloatingHeart(anchorEl) {
        const heart = document.createElement("span");
        heart.className = "bakery-float-heart";
        heart.textContent = "💗";
        anchorEl.appendChild(heart);
        setTimeout(() => heart.remove(), 950);
    }

    renderTabPanel() {
        const panel = this.rootEl.querySelector("#bakery-tab-panel");
        if (!panel) return;

        if (this.activeTab === "counter") {
            this.renderCounterTab(panel);
        } else if (this.activeTab === "cats") {
            this.renderCatsTab(panel);
        } else if (this.activeTab === "shop") {
            this.renderShopTab(panel);
        } else if (this.activeTab === "notes") {
            this.renderNotesTab(panel);
        }
    }

    renderCounterTab(panel) {
        this.ensureOrder();
        const { guest, recipe } = this.currentOrder;
        const reward = this.calcOrderReward(recipe);
        const unlocked = this.state.unlockedStories.includes(guest.id);

        panel.innerHTML = `
            <div class="bakery-order-card">
                <div class="bakery-guest-row">
                    <div class="bakery-guest-avatar">${guest.avatar}</div>
                    <div class="bakery-guest-info">
                        <div class="bakery-guest-name">${guest.name} ${unlocked ? `<span class="bakery-badge-soft">熟客</span>` : `<span class="bakery-badge-new">新客人</span>`}</div>
                        <p class="bakery-guest-quote">“${guest.greeting}”</p>
                    </div>
                </div>
                <div class="bakery-recipe-box">
                    <div class="bakery-recipe-icon">${recipe.icon}</div>
                    <div class="bakery-recipe-info">
                        <div class="bakery-recipe-title">点单：${recipe.name}</div>
                        <div class="bakery-recipe-sub">${recipe.desc} · 预计收益 <strong>+${reward} 金币</strong></div>
                    </div>
                    <button type="button" id="btn-bake-order" class="btn btn-bakery-primary" ${this.baking ? "disabled" : ""}>
                        ${this.baking ? "烘焙中..." : "✨ 制作甜品"}
                    </button>
                </div>
                <div id="bakery-bake-progress-wrap" class="bakery-progress-wrap ${this.baking ? "" : "hidden"}">
                    <div id="bakery-bake-progress" class="bakery-progress-bar"></div>
                </div>
            </div>
        `;

        panel.querySelector("#btn-bake-order")?.addEventListener("click", () => this.bakeCurrentOrder());
    }

    bakeCurrentOrder() {
        if (this.baking || !this.currentOrder) return;
        this.baking = true;
        const btn = this.rootEl.querySelector("#btn-bake-order");
        const wrap = this.rootEl.querySelector("#bakery-bake-progress-wrap");
        const bar = this.rootEl.querySelector("#bakery-bake-progress");
        if (btn) {
            btn.disabled = true;
            btn.textContent = "烘焙香气飘出中…";
        }
        if (wrap) wrap.classList.remove("hidden");

        const duration = this.state.ownedCats.includes("mochi") ? 950 : 1350;
        const start = performance.now();
        const step = now => {
            const pct = Math.min(100, ((now - start) / duration) * 100);
            if (bar) bar.style.width = `${pct}%`;
            if (pct < 100) {
                requestAnimationFrame(step);
            } else {
                this.finishOrder();
            }
        };
        requestAnimationFrame(step);
    }

    finishOrder() {
        const { guest, recipe } = this.currentOrder;
        let reward = this.calcOrderReward(recipe);
        let lucky = false;
        if (this.state.ownedCats.includes("sesame") && Math.random() < 0.25) {
            reward *= 2;
            lucky = true;
        }

        this.state.coins += reward;
        this.state.hearts += 3;
        this.state.servedCount += 1;

        let newStory = false;
        if (!this.state.unlockedStories.includes(guest.id)) {
            this.state.unlockedStories.push(guest.id);
            newStory = true;
        }

        this.baking = false;
        this.currentOrder = null;
        this.ensureOrder();
        this.renderAll();
        this.saveToCloud(true);

        const luckyTag = lucky ? "（芝麻触发双倍幸运小费！）" : "";
        const storyTag = newStory ? " · 解锁了新的客人手账 📖" : "";
        this.showSpeechBubble(null, `${guest.name}：“${guest.thanks}” +${reward}💰${luckyTag}`);
        this.onToast(`完成 ${recipe.name} +${reward} 金币${storyTag}`, "success");
    }

    renderCatsTab(panel) {
        panel.innerHTML = `
            <div class="bakery-grid">
                ${CATS.map(cat => {
                    const owned = this.state.ownedCats.includes(cat.id);
                    const aff = this.state.catAffinity[cat.id] || 0;
                    const lv = Math.floor(aff / 15) + 1;
                    return `
                        <article class="bakery-item-card ${owned ? "owned" : ""}">
                            <img src="${cat.img}" alt="${cat.name}" class="bakery-item-thumb">
                            <div class="bakery-item-body">
                                <div class="bakery-item-title">${cat.name} <span class="bakery-item-sub">${cat.breed}</span></div>
                                <div class="bakery-item-desc">${cat.perk}</div>
                                ${owned
                                    ? `<div class="bakery-item-foot">
                                           <span class="bakery-aff">亲密 Lv.${lv} (${aff}💗)</span>
                                           <button type="button" class="btn btn-xs btn-bakery-soft" data-feed-cat="${cat.id}">喂小鱼干 (15💰)</button>
                                       </div>`
                                    : `<div class="bakery-item-foot">
                                           <button type="button" class="btn btn-xs btn-bakery-primary" data-adopt-cat="${cat.id}">领养 (${cat.cost}💰)</button>
                                       </div>`
                                }
                            </div>
                        </article>
                    `;
                }).join("")}
            </div>
        `;

        panel.querySelectorAll("[data-adopt-cat]").forEach(btn => {
            btn.addEventListener("click", () => {
                const cat = CATS.find(c => c.id === btn.dataset.adoptCat);
                if (!cat) return;
                if (this.state.coins < cat.cost) {
                    this.onToast(`金币还差 ${cat.cost - this.state.coins}，多做两份甜品就能领养 ${cat.name} 啦`, "error");
                    return;
                }
                this.state.coins -= cat.cost;
                this.state.ownedCats.push(cat.id);
                this.state.catAffinity[cat.id] = 5;
                this.renderAll();
                this.saveToCloud(true);
                this.onToast(`欢迎新成员「${cat.name}」住进甜品屋 🐾`, "success");
            });
        });

        panel.querySelectorAll("[data-feed-cat]").forEach(btn => {
            btn.addEventListener("click", () => {
                const cat = CATS.find(c => c.id === btn.dataset.feedCat);
                if (!cat) return;
                if (this.state.coins < 15) {
                    this.onToast("金币不足 15，先去吧台做份甜品吧", "error");
                    return;
                }
                this.state.coins -= 15;
                this.state.hearts += 5;
                this.state.catAffinity[cat.id] = (this.state.catAffinity[cat.id] || 0) + 10;
                this.renderAll();
                this.saveToCloud(true);
                const line = cat.lines[Math.floor(Math.random() * cat.lines.length)];
                this.showSpeechBubble(null, `${cat.name}吃得好开心：“${line}” (+10💗)`);
            });
        });
    }

    renderShopTab(panel) {
        panel.innerHTML = `
            <div class="bakery-grid">
                ${DECORS.map(d => {
                    const owned = this.state.ownedDecors.includes(d.id);
                    const placed = this.state.placedDecors.includes(d.id);
                    return `
                        <article class="bakery-item-card ${placed ? "owned" : ""}">
                            <div class="bakery-decor-thumb">${d.icon}</div>
                            <div class="bakery-item-body">
                                <div class="bakery-item-title">${d.name}</div>
                                <div class="bakery-item-desc">${d.desc}</div>
                                <div class="bakery-item-foot">
                                    ${owned
                                        ? `<button type="button" class="btn btn-xs ${placed ? "btn-ghost" : "btn-bakery-soft"}" data-toggle-decor="${d.id}">${placed ? "已摆放（收起）" : "摆进小屋"}</button>`
                                        : `<button type="button" class="btn btn-xs btn-bakery-primary" data-buy-decor="${d.id}">购买 (${d.cost}💰)</button>`
                                    }
                                </div>
                            </div>
                        </article>
                    `;
                }).join("")}
            </div>
        `;

        panel.querySelectorAll("[data-buy-decor]").forEach(btn => {
            btn.addEventListener("click", () => {
                const d = DECORS.find(x => x.id === btn.dataset.buyDecor);
                if (!d) return;
                if (this.state.coins < d.cost) {
                    this.onToast(`金币还差 ${d.cost - this.state.coins}`, "error");
                    return;
                }
                this.state.coins -= d.cost;
                this.state.ownedDecors.push(d.id);
                this.state.placedDecors.push(d.id);
                this.renderAll();
                this.saveToCloud(true);
                this.onToast(`已买下并摆上「${d.name}」✨`, "success");
            });
        });

        panel.querySelectorAll("[data-toggle-decor]").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.toggleDecor;
                if (this.state.placedDecors.includes(id)) {
                    this.state.placedDecors = this.state.placedDecors.filter(x => x !== id);
                } else {
                    this.state.placedDecors.push(id);
                }
                this.renderAll();
                this.saveToCloud(true);
            });
        });
    }

    renderNotesTab(panel) {
        const storiesHtml = GUESTS.map(g => {
            const unlocked = this.state.unlockedStories.includes(g.id);
            return `
                <div class="bakery-story-item ${unlocked ? "unlocked" : ""}">
                    <div class="bakery-story-head">${g.avatar} <strong>${unlocked ? g.name : "？？？"}</strong></div>
                    <p>${unlocked ? g.story : "在吧台招待这位小客人后解锁暖心故事…"}</p>
                </div>
            `;
        }).join("");

        const notesHtml = (this.state.notes || []).map(n => `
            <div class="bakery-note-card">
                <div class="bakery-note-head">
                    <span>💌 ${this.escape(n.author || "悄悄话")}</span>
                    <button type="button" class="bakery-note-del" data-del-note="${this.escape(n.id)}" title="撕下纸条">&times;</button>
                </div>
                <p>${this.escape(n.text)}</p>
            </div>
        `).join("");

        panel.innerHTML = `
            <div class="bakery-notes-layout">
                <div class="bakery-notes-col">
                    <h4 class="bakery-sub-heading">💌 悄悄话便利贴墙（云端同步）</h4>
                    <form id="bakery-note-form" class="bakery-note-form">
                        <input type="text" name="text" placeholder="写一句想对 TA 说的话或今日奶茶愿望…" maxlength="160" required>
                        <button type="submit" class="btn btn-xs btn-bakery-primary">贴上</button>
                    </form>
                    <div class="bakery-notes-list">${notesHtml || "<div class='bakery-empty'>还没有贴纸条呢～</div>"}</div>
                </div>
                <div class="bakery-notes-col">
                    <h4 class="bakery-sub-heading">📖 客人手账 (${this.state.unlockedStories.length}/${GUESTS.length})</h4>
                    <div class="bakery-stories-list">${storiesHtml}</div>
                </div>
            </div>
        `;

        panel.querySelector("#bakery-note-form")?.addEventListener("submit", e => {
            e.preventDefault();
            const input = e.currentTarget.elements.text;
            const text = input.value.trim();
            if (!text) return;
            this.state.notes = this.state.notes || [];
            this.state.notes.unshift({
                id: "n-" + Date.now(),
                author: new Date().toLocaleDateString("zh-CN"),
                text
            });
            if (this.state.notes.length > 20) this.state.notes.length = 20;
            input.value = "";
            this.renderTabPanel();
            this.saveToCloud(true);
            this.onToast("悄悄话已贴到墙上 💌", "success");
        });

        panel.querySelectorAll("[data-del-note]").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.delNote;
                this.state.notes = (this.state.notes || []).filter(n => n.id !== id);
                this.renderTabPanel();
                this.saveToCloud(true);
            });
        });
    }

    escape(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }
}
