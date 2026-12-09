import { api } from "./api.js?v=20261209c";

const GAME_CODE = "clockwork-bird";
const W = 600;
const H = 400;

const SCENE_URLS = {
    act1: "./assets/scenes/act1-apartment.jpg?v=20261209c",
    act2: "./assets/scenes/act2-hospital.jpg?v=20261209c",
    act3: "./assets/scenes/act3-classroom.jpg?v=20261209c",
    act4: "./assets/scenes/act4-watchshop.jpg?v=20261209c",
    finale: "./assets/scenes/act1-apartment.jpg?v=20261209c"
};

// Detailed 14x12 pixel matrix for the Blue Clockwork Bird
const BIRD_SPRITE = [
    "....kkkk......",
    "...kbbbbk.....",
    "..kbLLbbbk....",
    ".kbLLbbkwbkyy.",
    "yykbbbkkkkbyy.",
    "y.kbbbbLLbbk..",
    "yykbbLLbbbkk..",
    "...kbbbbbbk...",
    "....kkkkkk....",
    ".....k..k.....",
    "....kk..kk...."
];
const BIRD_PALETTE = {
    k: "#0f172a",
    b: "#2563eb",
    L: "#93c5fd",
    w: "#ffffff",
    y: "#facc15"
};
const SILVER_PALETTE = {
    k: "#0f172a",
    b: "#94a3b8",
    L: "#e2e8f0",
    w: "#ffffff",
    y: "#cbd5e1"
};

// Detailed 14x16 pixel matrix for portrait & characters
const PORTRAIT_LINXI = [
    "....kkkkkk....",
    "...khhhhhhk...",
    "..khhHhhhhhk..",
    "..khksssskhk..",
    "..khsEssEshk..",
    "..khsssssshk..",
    "..khspsssphk..",
    "..khksssskhk..",
    "...kkcccckk...",
    "..kccwwwwcck..",
    "..kcccccccck..",
    "..kcccccccck.."
];
const PORTRAIT_FATHER = [
    "....kkkkkk....",
    "...kggggggk...",
    "..kggGgggggk..",
    "..kgksssskgk..",
    "..kgsEssEsgk..",
    "..kgksssskgk..",
    "..kggmmmmggk..",
    "...kkmmmmkk...",
    "..kccwwwwcck..",
    "..kcccccccck..",
    "..kcccccccck..",
    "..kcccccccck.."
];

const RELICS = {
    notes: { name: "修表笔记残页", act: "2021 · 医院走廊" },
    hairspring: { name: "备用蓝宝石游丝", act: "2016 · 初一教室" },
    blueprint: { name: "蓝铁皮鸟维修图纸", act: "2011 · 老修表铺" }
};

const ENDINGS = {
    last_turn: {
        title: "结局 I · 最后一圈",
        tag: "真结局",
        lines: [
            "主发条里最后半圈余力，在撞上木地板的那一刻彻底耗尽。",
            "底座暗扣“啪”地弹开，一张被压了十五年的折叠字条滑到林夕脚边。",
            "她颤抖着展开字条，昏黄灯光下是父亲熟悉的字迹：",
            "「发条总会停，但你已经走得比我能陪你的路更远了。」",
            "林夕捂住嘴，眼泪终于落下来，却带着久违的松弛。她把静止的蓝色铁皮鸟轻轻擦干净，摆上书架最显眼的位置。",
            "暴雨停了。2026 年清晨的第一缕光漫进窗台，齿轮不再转动，而她终于准备好了走向明天。"
        ]
    },
    rewound: {
        title: "结局 II · 发条再响",
        tag: "隐藏真结局",
        lines: [
            "你拼尽最后半圈余力跃下桌沿。底座暗扣弹开的瞬间，字条与那张泛黄的《蓝铁皮鸟维修图纸》一同滑落到林夕手边。",
            "你的视野一点点暗下去。齿轮发出一声轻叹，彻底陷入无边的黑暗……",
            "……不知道过了多久。也许是几天，也许是一个春天。",
            "黑暗深处，突然传来一声极其清脆的——「咔哒。」",
            "微光重新亮起。眼前不再是暴雨夜的旧出租屋，而是一张洒满午后阳光的木桌。",
            "23 岁的林夕戴着老修表铺里那副放大镜，手里捏着你找回的那根蓝宝石游丝，眼眶微红却笑得灿烂：",
            "「笨蛋，爸爸留下的图纸我全都看懂了。这一次，换我来修好你。」"
        ]
    },
    silent_witness: {
        title: "结局 III · 沉默的见证者",
        tag: "留白结局",
        lines: [
            "你没有去撞开底座的暗扣，而是用最后半圈余力，轻轻顶住了桌边那盏快要滑落的台灯。",
            "灯光稳稳亮着。你对着趴在桌上的林夕，最后一次发出缓慢而熟悉的——咔哒、咔哒、咔哒。",
            "她没有发现暗格里的秘密，却在熟悉的声音里慢慢放松了紧皱的眉头，枕着手臂沉沉睡去。",
            "天亮后，她发现你彻底停了。她没有哭，只是把那封揉皱的信扔进废纸篓，把你轻轻摆在最晒得到太阳的窗台上。",
            "不是所有告别都需要惊天动地。安静地陪完最后一程，本身就已足够完整。"
        ]
    },
    zero_turn: {
        title: "结局 IV · 第 0 圈 · 擦肩",
        tag: "宿命支线结局",
        lines: [
            "在 2011 年的修表铺里，你把蓝宝石轴承推向了那只未完工的银色铁皮鸟。父亲被突然跌落的病历单打断，提前被送进了医院。",
            "时间线剧烈震颤，十五年的光阴如潮水般重写……",
            "再次恢复微弱意识时，已是 2026 年。你从未被装上主发条，静静躺在旧货市场角落的玻璃柜里，落满灰尘。",
            "橱窗外，23 岁的林夕和朋友有说有笑地走过。她的眼神轻松、没有背负过那些雨夜的眼泪。",
            "她在玻璃柜前停留了半秒，看了一眼这只蓝色铁皮鸟，却完全没有认出你，转身融入了人海。",
            "如果抹掉她所有的痛，代价是抹掉你们共同存在过的十五年……你会后悔吗？"
        ]
    }
};

const ACTS = {
    act1: {
        year: "2026 年 11 月",
        place: "暴雨夜 · 独居出租屋",
        ageHint: "林夕 · 23 岁",
        timeText: "04:00",
        goal: "房间太暗了，试着用鼠标点亮台灯，想办法让桌前崩溃的林夕停下撕信的手。",
        hint: "线索顺序：旧台灯开关 → 木笔筒 → 歪斜的旧闹钟 → 窗边蓝风铃。",
        intro: [
            "【2026 年 11 月 · 暴雨夜 · 23 岁的出租屋】",
            "窗外雷雨敲打着玻璃。一阵轻微的「咔哒、咔哒」声在耳边响起，我发现自己化作一团微弱的淡蓝光影，悬浮在房间里。",
            "书桌前，林夕正死死攥着一封揉皱的信。桌角停着一只生锈的蓝色发条铁皮鸟——不知为何，我离它越远，视线边缘就越昏暗。",
            "「……我大概是放不下她吧。」墙上的电子钟显示着 23:00，脑海里浮现出一个奇怪的倒计时：我还剩 4 分钟。"
        ]
    },
    act2: {
        year: "2021 年 7 月",
        place: "深夜医院走廊",
        ageHint: "林夕 · 18 岁",
        timeText: "04:00",
        goal: "18 岁的林夕正准备撕掉大学录取通知书。用鼠标拨动走廊里的物件，把她包里的蓝铁皮鸟送到她眼前。",
        hint: "线索顺序：长椅帆布包 → 散落的挂号纸 → 空调出风口 → 滚落的蓝铁皮鸟。（别忘了角落值班台的旧笔记本！）",
        intro: [
            "【2021 年 7 月 · 高三毕业季 · 深夜医院走廊】",
            "眼泪滴在旋钮上的瞬间，时间向后倒流了五年。苍白的日光灯嗡嗡作响，空气里全是消毒水的味道。",
            "18 岁的林夕独自坐在冰冷的长椅上，手里捏着刚寄到的大学录取通知书，指节发白。",
            "我听见自己体内又响起了规律的「咔哒」声——同样，只有 4 分钟。"
        ]
    },
    act3: {
        year: "2016 年 10 月",
        place: "初一雨夜空教室",
        ageHint: "林夕 · 13 岁",
        timeText: "04:00",
        goal: "13 岁的林夕正焦急地寻找被同桌藏起来的蓝铁皮鸟。用鼠标找到储物柜钥匙并打开后排 3 号柜。",
        hint: "线索顺序：吊扇开关 → 讲台粉笔盒 → 抽屉里的红绳钥匙 → 后排 3 号储物柜。（后排还有个旧铁皮文具盒！）",
        intro: [
            "【2016 年 10 月 · 初一晚自习后 · 雨夜空教室】",
            "挂钟指针疯狂倒转，又回到了五年前。晚自习早已散场，空荡荡的教室里只有雷声滚过。",
            "13 岁的林夕红着眼眶翻遍了课桌抽屉——同桌恶作剧把她最珍视的蓝铁皮鸟藏了起来。",
            "奇怪的是，虽然我还看不清自己是谁，但我比谁都清楚：绝不能让她在今晚弄丢它。"
        ]
    },
    act4: {
        year: "2011 年 5 月",
        place: "老修表铺 · 最后 4 分钟",
        ageHint: "林夕 · 8 岁",
        timeText: "04:00",
        goal: "帮病重的修表匠父亲完成工作台上的蓝色铁皮鸟。也许，一切的真相就在这里。",
        hint: "线索顺序：工作台灯 → 精密镊子 → 发条旋钮。（右侧表带下有泛黄折纸；抽屉深处还有一只银色铁皮鸟……）",
        intro: [
            "【2011 年 5 月 · 老修表铺 · 8 岁生日夜】",
            "温暖的灯光、满墙滴答作响的挂钟……我回到了十五年前的起点。",
            "工作台前，脸色苍白的修表匠父亲正压抑着咳嗽，争分夺秒地组装一只蓝色铁皮发条鸟。8 岁的小林夕趴在旁边的小板凳上睡着了。",
            "门外传来医院催促的电话铃声，只剩最后 4 分钟。"
        ]
    },
    finale: {
        year: "2026 年 11 月",
        place: "暴雨夜 · 最后半圈发条",
        ageHint: "林夕 · 23 岁",
        timeText: "00:30",
        goal: "你终于知道自己是谁。主发条只剩最后半圈余力——点击【桌沿】跳下撞开暗扣，或点击【快倒的台灯】安静稳住它。",
        hint: "现在由你决定最后一圈发条的去向：点桌沿触发结局 I/II，点台灯触发结局 III。",
        intro: [
            "【回到 2026 年 11 月 · 暴雨夜 · 剩余 00:30】",
            "一切终于串联起来。我不是幽灵，也不是什么守护神——我就是父亲在 2011 年那个夜晚拧紧的蓝色发条铁皮鸟。",
            "老式发条拧满一次，刚好只能走 4 分钟。这十五年里，每当她撑不下去拧紧我，我都用这短短 4 分钟陪她走过雨夜。",
            "现在，我的主发条已经断了，只剩下最后半圈余力。视野边缘正在迅速变暗……我还能为她做最后一件事。"
        ]
    }
};

function defaultSave(unlockedEndings = []) {
    return {
        act: "act1",
        step: 0,
        relics: [],
        flags: {},
        unlockedEndings: [...unlockedEndings],
        log: []
    };
}

export class PixelRpgGame {
    constructor(rootEl, { onBossKey, onToast, onSummaryChange }) {
        this.rootEl = rootEl;
        this.onBossKey = onBossKey;
        this.onToast = onToast;
        this.onSummaryChange = onSummaryChange;

        this.state = defaultSave();
        this.active = false;
        this.animTick = 0;
        this.rafId = null;
        this.saving = false;

        // Cursor & floating light position (pure mouse click-to-move)
        this.light = { x: 270, y: 210, tx: 270, ty: 210, pendingAction: null };
        this.mouse = { x: -1, y: -1 };
        this.hoveredObj = null;
        this.ripples = [];

        // Subtitle / Dialog state
        this.subtitle = null;
        this.typeIdx = 0;
        this.typeTimer = 0;
        this.endingData = null;

        this.canvas = rootEl.querySelector("#rpg-canvas");
        this.ctx = this.canvas.getContext("2d");
        this.ctx.imageSmoothingEnabled = false;

        this.portraitCanvas = rootEl.querySelector("#rpg-portrait");
        this.portraitCtx = this.portraitCanvas ? this.portraitCanvas.getContext("2d") : null;
        if (this.portraitCtx) this.portraitCtx.imageSmoothingEnabled = false;

        // Preload crisp 16-bit pixel art scene images
        this.sceneImages = {};
        for (const [key, url] of Object.entries(SCENE_URLS)) {
            const img = new Image();
            img.src = url;
            this.sceneImages[key] = img;
        }

        this.subBox = rootEl.querySelector("#rpg-dialog");
        this.subSpeaker = rootEl.querySelector("#rpg-dialog-speaker");
        this.subText = rootEl.querySelector("#rpg-dialog-text");
        this.subChoices = rootEl.querySelector("#rpg-dialog-choices");
        this.subContinueHint = rootEl.querySelector("#rpg-dialog-hint");

        this.endingBox = rootEl.querySelector("#rpg-ending");
        this.endingTitle = rootEl.querySelector("#rpg-ending-title");
        this.endingDesc = rootEl.querySelector("#rpg-ending-desc");
        this.endingList = rootEl.querySelector("#rpg-ending-list");
        this.saveStatusEl = rootEl.querySelector("#rpg-save-status");
        this.logEl = rootEl.querySelector("#rpg-story-log");

        this.bindMouseControls();
    }

    async loadFromCloud() {
        try {
            const res = await api.loadGameSave(GAME_CODE);
            if (res && res.saveData) {
                const parsed = JSON.parse(res.saveData);
                this.state = { ...defaultSave(parsed.unlockedEndings || []), ...parsed };
                this.setSaveStatus("已同步云端进度");
            } else {
                this.state = defaultSave();
                this.setSaveStatus("新篇章");
            }
        } catch {
            this.state = defaultSave();
            this.setSaveStatus("本地进度");
        }
        this.updateHud();
        this.emitSummary();
    }

    async saveToCloud(silent = true) {
        if (this.saving) return;
        this.saving = true;
        try {
            await api.saveGameSave(GAME_CODE, JSON.stringify(this.state));
            this.setSaveStatus("已云端存档");
            if (!silent) this.onToast("剧情进度已同步到云端", "success");
        } catch (err) {
            this.setSaveStatus("同步失败");
            if (!silent) this.onToast(err.message || "存档失败", "error");
        } finally {
            this.saving = false;
            this.emitSummary();
        }
    }

    emitSummary() {
        if (!this.onSummaryChange) return;
        const actInfo = ACTS[this.state.act] || ACTS.act1;
        this.onSummaryChange({
            actLabel: actInfo.year,
            endings: (this.state.unlockedEndings || []).length,
            totalEndings: Object.keys(ENDINGS).length
        });
    }

    setSaveStatus(text) {
        if (this.saveStatusEl) this.saveStatusEl.textContent = text;
    }

    start() {
        this.active = true;
        this.endingBox.classList.add("hidden");
        this.endingData = null;
        this.updateHud();

        const introFlag = `intro_${this.state.act}`;
        if (!this.state.flags[introFlag]) {
            this.state.flags[introFlag] = true;
            this.playSubtitles("旁白", ACTS[this.state.act].intro);
            this.saveToCloud(true);
        }

        if (!this.rafId) {
            this.loop();
        }
    }

    pause() {
        this.active = false;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    async resetRun(keepEndings = true) {
        const endings = keepEndings ? [...(this.state.unlockedEndings || [])] : [];
        this.state = defaultSave(endings);
        this.subtitle = null;
        this.endingData = null;
        this.subBox.classList.add("hidden");
        this.endingBox.classList.add("hidden");
        this.light = { x: 270, y: 210, tx: 270, ty: 210, pendingAction: null };
        this.updateHud();
        await this.saveToCloud(true);
        this.start();
        this.onToast("已从 2026 序章重新开始（已保留结局图鉴）", "success");
    }

    bindMouseControls() {
        // Right-click anywhere in stage = instant Boss Key back to Invoice Home!
        this.rootEl.addEventListener("contextmenu", e => {
            if (!this.active) return;
            e.preventDefault();
            this.pause();
            this.onBossKey();
        });

        this.canvas.addEventListener("mousemove", e => {
            if (!this.active || this.subtitle || this.endingData) {
                this.hoveredObj = null;
                this.canvas.style.cursor = "default";
                return;
            }
            const pos = this.canvasPos(e);
            this.mouse = pos;
            this.hoveredObj = this.findHotspotAt(pos.x, pos.y);
            this.canvas.style.cursor = this.hoveredObj ? "pointer" : "crosshair";
        });

        this.canvas.addEventListener("mouseleave", () => {
            this.hoveredObj = null;
        });

        this.canvas.addEventListener("click", e => {
            if (!this.active || this.endingData) return;
            if (this.subtitle) {
                if (!this.hasChoicesShowing()) this.advanceSubtitle();
                return;
            }
            const pos = this.canvasPos(e);
            this.ripples.push({ x: pos.x, y: pos.y, r: 4, alpha: 0.9 });
            const hit = this.findHotspotAt(pos.x, pos.y);
            if (hit) {
                this.light.tx = hit.x + hit.w / 2;
                this.light.ty = hit.y + hit.h / 2;
                this.light.pendingAction = () => this.interactWith(hit);
            } else {
                this.light.tx = Math.max(24, Math.min(W - 24, pos.x));
                this.light.ty = Math.max(24, Math.min(H - 24, pos.y));
                this.light.pendingAction = null;
            }
        });

        // Click anywhere on subtitle box to advance
        this.subBox.addEventListener("click", e => {
            if (e.target.closest("button")) return;
            if (!this.hasChoicesShowing()) {
                this.advanceSubtitle();
            }
        });

        this.rootEl.querySelector("#rpg-btn-save")?.addEventListener("click", () => this.saveToCloud(false));
        this.rootEl.querySelector("#rpg-btn-reset")?.addEventListener("click", () => {
            if (confirm("确认从头重玩剧情吗？（已解锁的 4 结局图鉴会保留）")) {
                this.resetRun(true);
            }
        });
        this.rootEl.querySelector("#rpg-btn-boss")?.addEventListener("click", () => {
            this.pause();
            this.onBossKey();
        });
        this.rootEl.querySelector("#rpg-btn-hint")?.addEventListener("click", () => {
            const act = ACTS[this.state.act] || ACTS.act1;
            this.onToast(act.hint);
        });
        this.rootEl.querySelector("#rpg-ending-replay")?.addEventListener("click", () => this.resetRun(true));
    }

    canvasPos(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: ((e.clientX - rect.left) / rect.width) * W,
            y: ((e.clientY - rect.top) / rect.height) * H
        };
    }

    // --- Interactive Hotspots per Act (aligned to 600x400 16-bit pixel backgrounds) ---
    getHotspots() {
        const { act, step, relics } = this.state;
        if (act === "act1") {
            return [
                { id: "lamp", label: "旧台灯开关", x: 140, y: 222, w: 54, h: 74, key: step === 0 },
                { id: "penholder", label: "木笔筒", x: 186, y: 256, w: 24, h: 40, key: step === 1 },
                { id: "clock", label: step >= 2 ? "歪斜的旧闹钟" : "双铃旧闹钟", x: 208, y: 256, w: 32, h: 40, key: step === 2 },
                { id: "windchime", label: "窗边蓝风铃", x: 484, y: 40, w: 42, h: 74, key: step === 3 },
                { id: "bird1", label: "静止的蓝铁皮鸟", x: 266, y: 274, w: 46, h: 36 },
                { id: "letter", label: "揉皱的信", x: 242, y: 298, w: 46, h: 24 },
                { id: "rainwin", label: "雨打湿的窗", x: 274, y: 34, w: 204, h: 118 },
                { id: "linxi1", label: "桌前的林夕", x: 170, y: 300, w: 66, h: 86 }
            ];
        }
        if (act === "act2") {
            return [
                { id: "bag", label: "长椅下的帆布包", x: 162, y: 276, w: 58, h: 44, key: step === 0 },
                { id: "slip", label: "散落的挂号纸", x: 232, y: 298, w: 46, h: 26, key: step === 1 },
                { id: "ac", label: "走廊空调出风口", x: 364, y: 80, w: 94, h: 38, key: step === 2 },
                { id: "bird2", label: "滚出的蓝铁皮鸟", x: 292, y: 288, w: 46, h: 36, key: step === 3 },
                { id: "desk_note", label: relics.includes("notes") ? "值班台旧本子 (已阅)" : "值班台上的旧本子", x: 58, y: 174, w: 38, h: 24 },
                { id: "door", label: "自动感应玻璃门", x: 468, y: 86, w: 118, h: 190 },
                { id: "linxi2", label: "18 岁的林夕", x: 222, y: 190, w: 58, h: 86 }
            ];
        }
        if (act === "act3") {
            return [
                { id: "fan_switch", label: "老吊扇", x: 208, y: 10, w: 102, h: 64, key: step === 0 },
                { id: "chalk", label: "讲台粉笔盒", x: 162, y: 174, w: 32, h: 26, key: step === 1 },
                { id: "key_red", label: "讲台抽屉 · 红绳钥匙", x: 174, y: 198, w: 46, h: 28, key: step === 2 },
                { id: "locker3", label: "后排 3 号储物柜", x: 518, y: 150, w: 76, h: 194, key: step === 3 },
                { id: "pencilbox", label: relics.includes("hairspring") ? "旧铁皮文具盒 (已阅)" : "课桌上的旧铁皮文具盒", x: 314, y: 318, w: 44, h: 28 },
                { id: "blackboard", label: "教室黑板", x: 174, y: 76, w: 250, h: 92 },
                { id: "linxi3", label: "13 岁的林夕", x: 244, y: 204, w: 56, h: 82 }
            ];
        }
        if (act === "act4") {
            return [
                { id: "worklamp", label: "摇臂工作台灯", x: 196, y: 148, w: 100, h: 120, key: step === 0 },
                { id: "tweezers", label: "放大镜与精密镊子", x: 388, y: 260, w: 86, h: 42, key: step === 1 },
                { id: "winding_key", label: "蓝铁皮鸟发条旋钮", x: 310, y: 254, w: 58, h: 44, key: step === 2 },
                { id: "folded_paper", label: relics.includes("blueprint") ? "泛黄折纸 (已收好)" : "表带旁的泛黄折纸", x: 224, y: 268, w: 62, h: 36 },
                { id: "silver_bird", label: "抽屉深处的银色铁皮鸟", x: 440, y: 318, w: 112, h: 66 },
                { id: "wall_clocks", label: "满墙滴答作响的挂钟", x: 242, y: 52, w: 236, h: 134 },
                { id: "linxi4", label: "打盹的 8 岁小林夕", x: 56, y: 246, w: 76, h: 98 }
            ];
        }
        // Finale (back to 2026, bird's POV)
        return [
            { id: "desk_edge", label: "桌沿 · 跳下撞开底座暗扣", x: 266, y: 268, w: 86, h: 62, key: true },
            { id: "steady_lamp", label: "歪斜的台灯 · 安静稳住它", x: 140, y: 222, w: 58, h: 76, key: true },
            { id: "linxi_final", label: "伏在桌前的林夕", x: 170, y: 298, w: 68, h: 86 }
        ];
    }

    findHotspotAt(x, y) {
        const list = this.getHotspots();
        for (let i = list.length - 1; i >= 0; i--) {
            const h = list[i];
            if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
                return h;
            }
        }
        return null;
    }

    // --- Story & Puzzle Interactions ---
    interactWith(obj) {
        const { act, step } = this.state;

        // ACT 1: 2026 Rainy Apartment
        if (act === "act1") {
            if (obj.id === "lamp") {
                if (step === 0) {
                    this.state.step = 1;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("微光（我）", [
                        "我轻轻碰了一下台灯开关——「啪嗒」，暖黄色的灯光瞬间铺满了书桌。",
                        "林夕微微动了一下，但还是没有抬头。桌角那只蓝色铁皮鸟在灯光下泛着冷冷的金属光泽。",
                        "奇怪，灯光照亮它的那一刻，我四周原本发黑的视野突然清楚了许多。下一步，试试碰响桌上的东西引起她注意吧。"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["台灯已经亮着了，暖黄色的光把雨夜隔在了窗外。"]);
                }
                return;
            }
            if (obj.id === "penholder") {
                if (step < 1) {
                    this.playSubtitles("微光（我）", ["房间里太黑了，我几乎看不清桌上的轮廓。先去点亮【旧台灯开关】吧。"]);
                } else if (step === 1) {
                    this.state.step = 2;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("微光（我）", [
                        "我用力推了一下摇晃的木笔筒——哗啦一声，几支圆珠笔滚落出来，正好撞歪了旁边的旧闹钟！",
                        "闹钟在桌沿晃悠着，只要再轻轻推它一下，就能发出声音。"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["笔筒已经倒在桌面上，圆珠笔滚了一地。"]);
                }
                return;
            }
            if (obj.id === "clock") {
                if (step < 2) {
                    this.playSubtitles("微光（我）", ["旧闹钟稳稳压在桌面上，我这点微弱的力气推不动它，得借点东西撞松它。"]);
                } else if (step === 2) {
                    this.state.step = 3;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("林夕（23 岁）", [
                        "歪斜的闹钟跌在桌沿，发出一声短促的「叮铃——」！",
                        "林夕猛地惊醒抬起头，通红的眼眶盯着桌角：「……连闹钟也坏了吗。」",
                        "她叹了口气，手指重新捏住了那封揉皱的告别信。还差一点——窗边那串【蓝风铃】正随风轻晃！"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["闹钟停在 23:00，像卡住了一样一动不动。"]);
                }
                return;
            }
            if (obj.id === "windchime") {
                if (step < 3) {
                    this.playSubtitles("微光（我）", ["窗边挂着一串蓝色风铃。此刻她趴在桌上听不见，得先让她抬起头来。"]);
                } else {
                    this.playSubtitles("林夕（23 岁）", [
                        "我顺着穿堂风拨响了窗边的蓝风铃——「叮铃、叮铃……」",
                        "林夕整个人僵住了。她像是听见了什么久违的回音，缓缓放下手里的信，伸手握紧了桌角那只彻底停转的蓝铁皮鸟。",
                        "「十五年了……连你最后也停了。」一滴滚烫的眼泪落在铁皮鸟生锈的发条旋钮上。",
                        "咔哒——！一声震耳欲聋的齿轮回响炸开，窗外的雨滴突然悬停在半空，时钟开始疯狂倒转……"
                    ], null, () => this.enterAct("act2"));
                }
                return;
            }
            if (obj.id === "bird1") {
                this.playSubtitles("微光（我）", [
                    "一只漆面斑驳的蓝色铁皮发条鸟，胸口刻着极小的「2011.05」。",
                    "奇怪的是，每次我靠近它，耳边那阵「咔哒、咔哒」的错觉声就格外清晰。"
                ]);
                return;
            }
            if (obj.id === "letter") {
                this.playSubtitles("揉皱的信", [
                    "纸上字迹被水渍晕开，我竟然只能勉强认出几个零散的词：「辞职」「回老家」「撑不下去了」。",
                    "（奇怪……为什么太长的句子，在我眼里总是模糊的？）"
                ]);
                return;
            }
            if (obj.id === "rainwin") {
                this.playSubtitles("暴雨之窗", ["冷雨拍打在玻璃上，倒映出城市一片模糊的霓虹。23 岁独居的夜晚，总是格外漫长。"]);
                return;
            }
            if (obj.id === "linxi1") {
                this.playSubtitles("微光（我）", ["23 岁的林夕把脸埋在臂弯里，肩膀微微发抖。我必须做点什么，别让她在这个雨夜彻底放弃。"]);
                return;
            }
        }

        // ACT 2: 2021 Hospital Corridor
        if (act === "act2") {
            if (obj.id === "bag") {
                if (step === 0) {
                    this.state.step = 1;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("微光（我）", [
                        "我费力地拉开了长椅下旧帆布包的拉链——里面露出了一角蓝色铁皮尾巴，还有几张散落的医院挂号纸。",
                        "包太沉了，我推不倒它，但也许可以借走廊的风帮忙。"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["帆布包拉链已经敞开，蓝色铁皮鸟就在包口。"]);
                }
                return;
            }
            if (obj.id === "slip") {
                if (step < 1) {
                    this.playSubtitles("微光（我）", ["挂号纸还夹在拉链闭合的帆布包里，先去拉开【长椅下的帆布包】吧。"]);
                } else if (step === 1) {
                    this.state.step = 2;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("微光（我）", [
                        "我把一张轻飘飘的挂号纸推到走廊地板中央。",
                        "抬头看去，走廊上方正对着【空调出风口】——只要调一下叶片风向，就能把纸吹到尽头的自动感应门！"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["挂号纸正停在风口下方，随时能起飞。"]);
                }
                return;
            }
            if (obj.id === "ac") {
                if (step < 2) {
                    this.playSubtitles("微光（我）", ["走廊空调正呼呼吹着冷风，但地上还没有轻巧的东西可以借风力。"]);
                } else if (step === 2) {
                    this.state.step = 3;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("旁白", [
                        "我拨动空调叶片，一股强劲的斜风呼地卷起挂号纸，直直飘向尽头的玻璃感应门——",
                        "「嘀——」自动门缓缓滑开！夏夜温热的风裹着栀子花香灌进死寂的走廊，吹翻了长椅下的帆布包！",
                        "蓝色铁皮鸟从包里滚了出来，正好停在林夕鞋尖前。快去碰响【滚出的蓝铁皮鸟】！"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["夏夜的晚风正顺着敞开的感应门涌进走廊。"]);
                }
                return;
            }
            if (obj.id === "bird2") {
                if (step < 3) {
                    this.playSubtitles("微光（我）", ["它还埋在帆布包深处，等晚风把包吹翻再说。"]);
                } else {
                    this.playSubtitles("林夕（18 岁）", [
                        "我轻轻碰了一下滚到脚边的蓝铁皮鸟——「咔哒、咔哒」，它竟然自己往前跳了两小步。",
                        "18 岁的林夕愣住了，停下正要撕碎大学录取通知书的手，弯腰把它捧进掌心。",
                        "走廊尽头路过的护士小声嘀咕了一句，信号夹杂着噪点传进我耳中：「那老旧的……（滋滋）……它/他早就快撑不住了吧。」",
                        "林夕吸了吸鼻子，把通知书折好放回口袋，轻轻拧紧了发条旋钮：「对不起，我差点忘了答应过要去看看外面的世界。」",
                        "齿轮声再次响起，走廊在白光中倒退回五年前……"
                    ], null, () => this.enterAct("act3"));
                }
                return;
            }
            if (obj.id === "desk_note") {
                if (!this.state.relics.includes("notes")) {
                    this.state.relics.push("notes");
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("发现隐藏遗物 ① ·《修表笔记残页》", [
                        "值班台缝隙里夹着一页泛黄的便签，好像是林夕从旧书里不小心掉出来的。",
                        "上面画着几个精密齿轮草图，角落写着：「小鸟主发条偏硬，拧满一次刚好走四分钟。若以后老化，需换 0.4mm 游丝。」",
                        "（我心里莫名一震——四分钟？和我每次能停留的时间，一模一样？）"
                    ]);
                } else {
                    this.playSubtitles("修表笔记残页", ["「小鸟主发条偏硬，拧满一次刚好走四分钟。」你已收好这份重要线索。"]);
                }
                return;
            }
            if (obj.id === "door") {
                this.playSubtitles("自动感应玻璃门", [
                    step >= 3
                        ? "感应门正敞开着，走廊外的栀子花香冲淡了消毒水的刺鼻气味。"
                        : "玻璃门紧闭着，顶部的红外感应器闪烁着微弱红点，需要有东西从下方掠过才会打开。"
                ]);
                return;
            }
            if (obj.id === "linxi2") {
                this.playSubtitles("微光（我）", ["18 岁的她穿着洗得发白的校服外套，手里攥着崭新的录取通知书，却满脸无助。"]);
                return;
            }
        }

        // ACT 3: 2016 Middle School Classroom (13 years old)
        if (act === "act3") {
            if (obj.id === "fan_switch") {
                if (step === 0) {
                    this.state.step = 1;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("微光（我）", [
                        "我按下了墙边的吊扇开关——生锈的扇叶「嘎吱、嘎吱」转了起来！",
                        "呼呼的风瞬间把讲台上一叠空白考卷吹飞，露出了讲台抽屉卡死的小木栓。旁边正好放着沉甸甸的【粉笔盒】。"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["头顶的老吊扇正慢悠悠地转着，吹得黑板报沙沙作响。"]);
                }
                return;
            }
            if (obj.id === "chalk") {
                if (step < 1) {
                    this.playSubtitles("微光（我）", ["讲台被一大摞考卷盖得严严实实，先把考卷吹开吧。"]);
                } else if (step === 1) {
                    this.state.step = 2;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("微光（我）", [
                        "我把粉笔盒推下讲台边缘——「啪！」粉笔盒正好砸在抽屉卡扣上，半锁着的抽屉顺势滑开了一截！",
                        "抽屉里面安静地躺着一把系着红绳的【储物柜备用钥匙】。"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["白色粉笔滚落了一地，讲台抽屉已经滑开了。"]);
                }
                return;
            }
            if (obj.id === "key_red") {
                if (step < 2) {
                    this.playSubtitles("微光（我）", ["抽屉卡住了，得先想办法震开讲台抽屉。"]);
                } else if (step === 2) {
                    this.state.step = 3;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("林夕（13 岁）", [
                        "我把红绳钥匙从抽屉边推落，「当啷——！」清脆的金属撞击声在空教室里回荡。",
                        "13 岁的林夕立刻跑过来捡起钥匙，眼睛亮了起来：「这是后排储物柜的备用钥匙！」",
                        "她快步走向后排 3 号柜。快去帮她从里面顶松【3 号储物柜】生锈的门闩！"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["红绳钥匙已经被 13 岁的林夕拿在手里了。"]);
                }
                return;
            }
            if (obj.id === "locker3") {
                if (step < 3) {
                    this.playSubtitles("微光（我）", ["后排 3 号储物柜锁着。离这里越近，我心里的共鸣就越强烈——蓝铁皮鸟一定被藏在里面！"]);
                } else {
                    this.playSubtitles("林夕（13 岁）", [
                        "林夕插进钥匙转动，我趁机从柜子内侧用力顶松卡死的门闩——「咔嚓」，柜门弹开了！",
                        "蓝色铁皮鸟安安静静地躺在角落里。13 岁的林夕一把将它抱进怀里，眼泪噼里啪啦往下掉：",
                        "「他们笑它是个破铁皮……才不是呢，这是爸爸修给我的。」",
                        "她轻轻拧动旋钮，熟悉的「咔哒、咔哒」声在雨夜教室里响起。时间再一次向更遥远的 2011 年坠落……"
                    ], null, () => this.enterAct("act4"));
                }
                return;
            }
            if (obj.id === "pencilbox") {
                if (!this.state.relics.includes("hairspring")) {
                    this.state.relics.push("hairspring");
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("发现隐藏遗物 ② ·《备用蓝宝石游丝》", [
                        "教室后排课桌里躺着林夕小时候的旧铁皮文具盒，夹层里用绒布包着一根细如发丝的蓝宝石金属游丝。",
                        "小纸条上写着歪歪扭扭的拼音和汉字：「爸爸留给小鸟的备件，不许弄丢。」",
                        "（你悄悄将它牢记在记忆中——也许在未来某一天，林夕会需要它。）"
                    ]);
                } else {
                    this.playSubtitles("备用蓝宝石游丝", ["那根细如发丝的蓝宝石游丝已经记在心底。"]);
                }
                return;
            }
            if (obj.id === "blackboard") {
                this.playSubtitles("教室黑板", ["黑板右上角写着「初一（3）班 · 2016 年 10 月 14 日」，值日生一栏写着林夕的名字。"]);
                return;
            }
            if (obj.id === "linxi3") {
                this.playSubtitles("微光（我）", ["13 岁的她刚升入初中，个子还小小的，眼眶红红的却倔强地不肯回家。"]);
                return;
            }
        }

        // ACT 4: 2011 Watch Repair Shop (THE BIG REVEAL)
        if (act === "act4") {
            if (obj.id === "worklamp") {
                if (step === 0) {
                    this.state.step = 1;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("修表匠父亲", [
                        "我轻轻调亮了工作台上的可调式台灯，一束温暖而集中的光落在精密的发条机芯上。",
                        "父亲轻咳了两声，扶正老花镜，嘴角微微弯起：「咦，灯光好像亮了些……还好，眼睛还能看清这最后一颗轴承。」"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["台灯稳稳照亮着工作台中央那只尚未合盖的蓝色铁皮鸟。"]);
                }
                return;
            }
            if (obj.id === "tweezers") {
                if (step < 1) {
                    this.playSubtitles("微光（我）", ["工作台太暗了，先去调亮【可调式工作台灯】吧。"]);
                } else if (step === 1) {
                    this.state.step = 2;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("修表匠父亲", [
                        "我将精密镊子轻轻推到父亲颤抖的手边。他稳稳夹起那枚蓝宝石主轴承，嵌入蓝色铁皮鸟的心脏位置。",
                        "「好了，夕夕……爸爸把最后一张纸条藏在底座暗格里。等你长到不再需要爸爸的时候，一定会看见的。」",
                        "现在，只差最后一步——去拧紧工作台中央那枚【发条旋钮】。（如果还想探索桌上其他物品，建议在拧紧发条前点完！）"
                    ]);
                } else {
                    this.playSubtitles("微光（我）", ["蓝宝石主轴承已经精准落位，就差拧紧最后的发条。"]);
                }
                return;
            }
            if (obj.id === "winding_key") {
                if (step < 2) {
                    this.playSubtitles("微光（我）", ["机芯里的主轴承还没装上，先帮父亲调亮台灯并递上镊子吧。"]);
                } else {
                    this.state.step = 3;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("真相揭晓 · 2011 年的最后四分钟", [
                        "我伸出微光，帮父亲一同拧紧了发条旋钮的最后一圈——",
                        "「咔哒——！」",
                        "那一瞬间，整个房间的微光猛地被吸入工作台中央！我的视野骤然变低、彻底锁死在木桌之上。",
                        "我低头看见——两只小小的蓝色铁皮翅膀，正在我身侧第一次微微震动起来！",
                        "【闪回】为什么每次移动都有咔哒声？那是我的发条在走。",
                        "【闪回】为什么每次停留不多不少刚好 4 分钟？因为老式发条拧满一次，只能走 4 分钟。",
                        "【闪回】为什么离蓝铁皮鸟越远世界就越暗？因为——我从来不是什么幽灵，我就是这只蓝色发条铁皮鸟本身！",
                        "父亲把温热的我放进 8 岁小林夕怀里，轻声说：「以后爸爸不在的时候，拧紧它，它会替爸爸陪你走过最难熬的四分钟。」",
                        "记忆的潮水猛然将我推回 2026 年的暴雨夜……我的主发条，还剩最后半圈。"
                    ], null, () => this.enterAct("finale"));
                }
                return;
            }
            if (obj.id === "folded_paper") {
                if (!this.state.relics.includes("blueprint")) {
                    this.state.relics.push("blueprint");
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("发现隐藏遗物 ③ ·《蓝铁皮鸟维修图纸》", [
                        "压在旧表带下的泛黄折纸展开了——那是父亲一笔一划画给未来林夕的《铁皮鸟拆解与换发条图纸》。",
                        "图纸背面写着：「要是有一天小鸟停了，别难过，照着这张图，夕夕也能亲手修好它。」",
                        "父亲顺手将这张图纸和那张秘密字条，一并压进了蓝色铁皮鸟的底座暗格里……"
                    ]);
                } else {
                    this.playSubtitles("蓝铁皮鸟维修图纸", ["父亲已将这张图纸悄悄压进了底座暗格里。"]);
                }
                return;
            }
            if (obj.id === "silver_bird") {
                this.playSubtitles("抽屉深处的银色铁皮鸟", [
                    "抽屉里静静躺着一只未完工的银色铁皮鸟，旁边压着一张医院的紧急手术催促单。",
                    "如果我此刻把蓝宝石轴承推向这只银色鸟、撞翻催促单打断父亲，也许他会立刻被送去医院……但那只蓝色铁皮鸟，将永远不会被拧紧第一圈发条。",
                    "要强行改写 2011 年的时间线吗？"
                ], [
                    {
                        label: "推向银色鸟，强行打断父亲改写时间线",
                        action: () => {
                            this.closeSubtitle();
                            this.triggerEnding("zero_turn");
                        }
                    },
                    {
                        label: "不，不要抹掉那十五年，回到工作台",
                        action: () => this.closeSubtitle()
                    }
                ]);
                return;
            }
            if (obj.id === "wall_clocks") {
                this.playSubtitles("满墙挂钟", ["十几面老挂钟齐声滴答作响。修表匠一生都在替别人校准时间，却留不住自己的最后四分钟。"]);
                return;
            }
            if (obj.id === "linxi4") {
                this.playSubtitles("8 岁的小林夕", ["她趴在板凳上睡得很香，手里还攥着半块生日蛋糕的丝带，完全不知道今晚将是最后一次见爸爸修表。"]);
                return;
            }
        }

        // FINALE: Back to 2026 (00:30 remaining)
        if (act === "finale") {
            if (obj.id === "desk_edge") {
                const hasAllRelics = Object.keys(RELICS).every(k => this.state.relics.includes(k));
                this.playSubtitles("最后的抉择", [
                    "只要用尽这最后半圈发条跃下桌沿，撞击力就能弹开底座暗格——把父亲十五年前藏下的东西交给她。",
                    hasAllRelics
                        ? "（底座暗格里不仅有字条，还静静躺着你集齐的线索所指向的《蓝铁皮鸟维修图纸》……）"
                        : "（底座暗格里藏着父亲十五年前留给她的字条。撞开之后，我的发条就会彻底停转。）"
                ], [
                    {
                        label: "跃下桌沿，用尽最后半圈发条撞开暗格",
                        action: () => {
                            this.closeSubtitle();
                            this.triggerEnding(hasAllRelics ? "rewound" : "last_turn");
                        }
                    },
                    { label: "再看她一眼", action: () => this.closeSubtitle() }
                ]);
                return;
            }
            if (obj.id === "steady_lamp") {
                this.playSubtitles("最后的抉择", [
                    "桌边那盏暖黄的台灯有些歪斜。我可以不撞开暗格，只是安静地顶住台灯，用最后几声熟悉的咔哒声陪她睡着。"
                ], [
                    {
                        label: "稳住台灯，安静陪她走完最后半圈",
                        action: () => {
                            this.closeSubtitle();
                            this.triggerEnding("silent_witness");
                        }
                    },
                    { label: "再想想", action: () => this.closeSubtitle() }
                ]);
                return;
            }
            if (obj.id === "linxi_final") {
                this.playSubtitles("蓝色铁皮鸟（我）", [
                    "十五年，从 8 岁到 23 岁，我听过她每一次偷偷哭泣，也见过她每一次擦干眼泪重新往前走。",
                    "现在，该由我来决定最后一圈发条的意义了。"
                ]);
            }
        }
    }

    enterAct(nextAct) {
        this.state.act = nextAct;
        this.state.step = 0;
        this.light = { x: 270, y: 210, tx: 270, ty: 210, pendingAction: null };
        this.updateHud();
        this.state.flags[`intro_${nextAct}`] = true;
        this.playSubtitles("旁白", ACTS[nextAct].intro);
        this.saveToCloud(true);
    }

    triggerEnding(key) {
        if (!this.state.unlockedEndings.includes(key)) {
            this.state.unlockedEndings.push(key);
        }
        const info = ENDINGS[key];
        this.endingData = { key, info };
        this.updateHud();
        this.saveToCloud(true);

        // First play the full emotional ending subtitles, then open the ending collection screen
        this.playSubtitles(`${info.tag} · ${info.title}`, info.lines, null, () => {
            this.endingTitle.textContent = `${info.title}（${info.tag}）`;
            this.endingDesc.textContent = info.lines[info.lines.length - 1];
            this.endingList.innerHTML = Object.entries(ENDINGS).map(([k, item]) => {
                const unlocked = this.state.unlockedEndings.includes(k);
                return `<div class="rpg-ending-badge ${unlocked ? "unlocked" : ""}">${unlocked ? "★ " + item.title + " · " + item.tag : "？ 未解锁结局"}</div>`;
            }).join("");
            this.endingBox.classList.remove("hidden");
        });
    }

    // --- Subtitle Engine (Typewriter + History Log) ---
    playSubtitles(speaker, lines, choices = null, onDone = null) {
        this.subtitle = { speaker, lines, index: 0, choices, onDone };
        this.typeIdx = 0;
        this.typeTimer = 0;
        this.subChoices.innerHTML = "";
        this.subSpeaker.textContent = speaker;
        this.subText.textContent = "";
        this.drawPortrait(speaker);
        this.subBox.classList.remove("hidden");

        // Record into story log
        const preview = lines[0] || "";
        this.appendLog(speaker, preview);
    }

    appendLog(speaker, text) {
        if (!text) return;
        this.state.log = this.state.log || [];
        this.state.log.unshift({ speaker, text: text.slice(0, 80) });
        if (this.state.log.length > 18) this.state.log.length = 18;
        this.renderLog();
    }

    renderLog() {
        if (!this.logEl) return;
        const list = this.state.log || [];
        if (!list.length) {
            this.logEl.innerHTML = `<div class="rpg-log-empty">点击画面里的任意物品开始探索…</div>`;
            return;
        }
        this.logEl.innerHTML = list.map(item =>
            `<div class="rpg-log-item"><strong>${item.speaker}：</strong>${item.text}</div>`
        ).join("");
    }

    hasChoicesShowing() {
        return Boolean(
            this.subtitle &&
            this.subtitle.choices &&
            this.subtitle.choices.length &&
            this.subtitle.index >= this.subtitle.lines.length - 1 &&
            this.typeIdx >= this.subtitle.lines[this.subtitle.index].length
        );
    }

    advanceSubtitle() {
        if (!this.subtitle) return;
        const curLine = this.subtitle.lines[this.subtitle.index];
        if (this.typeIdx < curLine.length) {
            this.typeIdx = curLine.length;
            this.subText.textContent = curLine;
            this.renderSubtitleFooter();
            return;
        }
        if (this.subtitle.index < this.subtitle.lines.length - 1) {
            this.subtitle.index += 1;
            this.typeIdx = 0;
            this.subText.textContent = "";
            this.subChoices.innerHTML = "";
            this.appendLog(this.subtitle.speaker, this.subtitle.lines[this.subtitle.index]);
        } else {
            const done = this.subtitle.onDone;
            this.closeSubtitle();
            if (done) done();
        }
    }

    renderSubtitleFooter() {
        if (!this.subtitle) return;
        const isLast = this.subtitle.index >= this.subtitle.lines.length - 1;
        this.subChoices.innerHTML = "";
        if (isLast && this.subtitle.choices && this.subtitle.choices.length) {
            this.subContinueHint.textContent = "请点击选择：";
            this.subtitle.choices.forEach(c => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "rpg-choice-btn primary";
                btn.textContent = c.label;
                btn.addEventListener("click", () => c.action());
                this.subChoices.appendChild(btn);
            });
        } else {
            this.subContinueHint.textContent = isLast ? "点击鼠标继续 ▶" : `点击鼠标下一页 (${this.subtitle.index + 1}/${this.subtitle.lines.length}) ▶`;
        }
    }

    closeSubtitle() {
        this.subtitle = null;
        this.subBox.classList.add("hidden");
    }

    updateHud() {
        const actInfo = ACTS[this.state.act] || ACTS.act1;
        this.rootEl.querySelector("#rpg-hud-year").textContent = actInfo.year;
        this.rootEl.querySelector("#rpg-hud-place").textContent = actInfo.place;
        this.rootEl.querySelector("#rpg-hud-age").textContent = actInfo.ageHint;
        this.rootEl.querySelector("#rpg-hud-clock").textContent = actInfo.timeText;
        this.rootEl.querySelector("#rpg-hud-quest").textContent = actInfo.goal;
        this.rootEl.querySelector("#rpg-hud-endings").textContent =
            `${(this.state.unlockedEndings || []).length} / ${Object.keys(ENDINGS).length}`;

        const relicListEl = this.rootEl.querySelector("#rpg-hud-relics");
        if (relicListEl) {
            relicListEl.innerHTML = Object.entries(RELICS).map(([k, info]) => {
                const got = this.state.relics.includes(k);
                return `<div class="rpg-relic-item ${got ? "got" : ""}">${got ? "◆ " + info.name : "◇ 未发现遗物 (" + info.act + ")"}</div>`;
            }).join("");
        }
        this.renderLog();
    }

    // --- Animation & Pixel Rendering Loop ---
    loop() {
        if (!this.active) return;
        this.animTick += 1;

        // Smooth click-to-move for floating light
        const dx = this.light.tx - this.light.x;
        const dy = this.light.ty - this.light.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 3) {
            const speed = Math.min(dist, 7);
            this.light.x += (dx / dist) * speed;
            this.light.y += (dy / dist) * speed;
        } else if (this.light.pendingAction) {
            const fn = this.light.pendingAction;
            this.light.pendingAction = null;
            fn();
        }

        // Update click ripples
        for (let i = this.ripples.length - 1; i >= 0; i--) {
            this.ripples[i].r += 1.6;
            this.ripples[i].alpha -= 0.05;
            if (this.ripples[i].alpha <= 0) this.ripples.splice(i, 1);
        }

        // Subtitle typewriter tick
        if (this.subtitle) {
            const curLine = this.subtitle.lines[this.subtitle.index];
            if (this.typeIdx < curLine.length) {
                this.typeTimer += 1;
                if (this.typeTimer >= 2) {
                    this.typeTimer = 0;
                    this.typeIdx += 1;
                    this.subText.textContent = curLine.slice(0, this.typeIdx);
                    if (this.typeIdx >= curLine.length) {
                        this.renderSubtitleFooter();
                    }
                }
            }
        }

        this.renderScene();
        this.rafId = requestAnimationFrame(() => this.loop());
    }

    renderScene() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, W, H);

        if (this.state.act === "act1" || this.state.act === "finale") {
            this.drawAct1Apartment(ctx, this.state.act === "finale");
        } else if (this.state.act === "act2") {
            this.drawAct2Hospital(ctx);
        } else if (this.state.act === "act3") {
            this.drawAct3Classroom(ctx);
        } else if (this.state.act === "act4") {
            this.drawAct4WatchShop(ctx);
        }

        // Subtle interactive pulse for hotspots & hover label
        const hotspots = this.getHotspots();
        const pulse = (Math.sin(this.animTick * 0.08) + 1) / 2;
        for (const h of hotspots) {
            const isHover = this.hoveredObj && this.hoveredObj.id === h.id;
            if (isHover) {
                ctx.strokeStyle = "#fde047";
                ctx.lineWidth = 2;
                ctx.strokeRect(h.x - 2, h.y - 2, h.w + 4, h.h + 4);
                this.drawHoverLabel(ctx, h.label, h.x + h.w / 2, h.y - 8);
            } else if (h.key && !this.subtitle && !this.endingData) {
                ctx.fillStyle = `rgba(125, 211, 252, ${0.35 + pulse * 0.5})`;
                ctx.fillRect(h.x + h.w / 2 - 3, h.y - 6, 6, 6);
            }
        }

        // Draw click ripples
        for (const rp of this.ripples) {
            ctx.strokeStyle = `rgba(147, 197, 253, ${rp.alpha})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Draw floating pale-blue spirit / clockwork aura (hidden in finale where POV is the bird itself)
        if (this.state.act !== "finale") {
            const bob = Math.sin(this.animTick * 0.1) * 3;
            const lx = Math.round(this.light.x);
            const ly = Math.round(this.light.y + bob);
            ctx.fillStyle = "rgba(96, 165, 250, 0.25)";
            ctx.fillRect(lx - 12, ly - 12, 24, 24);
            ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
            ctx.fillRect(lx - 6, ly - 6, 12, 12);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(lx - 3, ly - 3, 6, 6);
        }

        // Vignette (foreshadowing: darker edges when far from the blue bird or in finale)
        const grad = ctx.createRadialGradient(W / 2, H / 2, 110, W / 2, H / 2, 340);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, this.state.act === "finale" ? "rgba(5, 8, 18, 0.72)" : "rgba(6, 10, 22, 0.42)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
    }

    drawHoverLabel(ctx, text, cx, y) {
        ctx.font = "bold 12px -apple-system, sans-serif";
        const tw = ctx.measureText(text).width + 14;
        const bx = Math.max(8, Math.min(W - tw - 8, cx - tw / 2));
        const by = Math.max(24, y - 16);
        ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
        ctx.fillRect(bx, by, tw, 22);
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, tw, 22);
        ctx.fillStyle = "#fef9c3";
        ctx.fillText(text, bx + 7, by + 15);
    }

    drawMatrix(ctx, matrix, palette, x, y, scale) {
        for (let r = 0; r < matrix.length; r++) {
            const row = matrix[r];
            for (let c = 0; c < row.length; c++) {
                const ch = row[c];
                if (ch === ".") continue;
                const col = palette[ch];
                if (!col) continue;
                ctx.fillStyle = col;
                ctx.fillRect(Math.round(x + c * scale), Math.round(y + r * scale), scale, scale);
            }
        }
    }

    drawPortrait(speaker) {
        if (!this.portraitCtx) return;
        const ctx = this.portraitCtx;
        ctx.clearRect(0, 0, 56, 56);
        ctx.fillStyle = "#162033";
        ctx.fillRect(0, 0, 56, 56);

        if (speaker.includes("林夕")) {
            this.drawMatrix(ctx, PORTRAIT_LINXI, {
                k: "#0f172a", h: "#1e1b4b", H: "#4338ca", s: "#f6cfa6",
                E: "#0f172a", p: "#fca5a5", c: "#3b82f6", w: "#f8fafc"
            }, 0, 8, 4);
        } else if (speaker.includes("父亲")) {
            this.drawMatrix(ctx, PORTRAIT_FATHER, {
                k: "#0f172a", g: "#94a3b8", G: "#e2e8f0", s: "#f0c29a",
                E: "#0f172a", m: "#cbd5e1", c: "#92400e", w: "#fef3c7"
            }, 0, 8, 4);
        } else if (speaker.includes("铁皮鸟") || speaker.includes("真相") || speaker.includes("发条") || speaker.includes("遗物")) {
            this.drawMatrix(ctx, BIRD_SPRITE, BIRD_PALETTE, 2, 10, 3.6);
        } else {
            // Glowing clockwork aura icon
            ctx.fillStyle = "rgba(96, 165, 250, 0.3)";
            ctx.fillRect(10, 10, 36, 36);
            ctx.fillStyle = "#93c5fd";
            ctx.fillRect(18, 18, 20, 20);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(23, 23, 10, 10);
        }
    }

    drawBlueBird(ctx, x, y, moving = false, silver = false) {
        const bob = moving ? (Math.floor(this.animTick / 8) % 2 === 0 ? -2 : 0) : 0;
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.fillRect(x + 4, y + 26, 30, 5);
        this.drawMatrix(ctx, BIRD_SPRITE, silver ? SILVER_PALETTE : BIRD_PALETTE, x, y + bob, 2.8);
    }

    drawPerson(ctx, x, y, hairColor, coatColor, headDown = false) {
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.fillRect(x + 8, y + 66, 38, 8);
        const pal = {
            k: "#0f172a", h: hairColor, H: "#475569", s: "#f6cfa6",
            E: headDown ? "#f6cfa6" : "#0f172a", p: "#fca5a5", c: coatColor, w: "#f8fafc"
        };
        this.drawMatrix(ctx, PORTRAIT_LINXI, pal, x, y + (headDown ? 8 : 0), 3.6);
        // Legs
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(x + 14, y + 44 + (headDown ? 8 : 0), 9, 22);
        ctx.fillRect(x + 28, y + 44 + (headDown ? 8 : 0), 9, 22);
    }

    drawRain(ctx, rx, ry, rw, rh) {
        ctx.fillStyle = "rgba(186, 230, 253, 0.45)";
        for (let i = 0; i < 22; i++) {
            const x = rx + ((i * 23 + this.animTick * 2) % rw);
            const y = ry + ((i * 29 + this.animTick * 5) % rh);
            ctx.fillRect(x, y, 2, 8);
        }
    }

    drawSceneBg(ctx, key) {
        const img = this.sceneImages[key];
        if (img && img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, 0, 0, W, H);
            return true;
        }
        ctx.fillStyle = "#111827";
        ctx.fillRect(0, 0, W, H);
        return false;
    }

    drawAct1Apartment(ctx, isFinale) {
        this.drawSceneBg(ctx, "act1");
        const lit = isFinale || this.state.step >= 1;

        // Animated rain streaks across window
        this.drawRain(ctx, 282, 42, 240, 108);

        // If lamp not yet turned on, dim the room dramatically
        if (!lit) {
            ctx.fillStyle = "rgba(8, 12, 26, 0.62)";
            ctx.fillRect(0, 0, W, H);
        } else {
            // Soft warm pulsing lamp aura
            const glow = 0.14 + Math.sin(this.animTick * 0.06) * 0.03;
            const g = ctx.createRadialGradient(178, 252, 8, 178, 252, 130);
            g.addColorStop(0, `rgba(254, 240, 138, ${glow})`);
            g.addColorStop(1, "rgba(254, 240, 138, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(40, 120, 280, 260);
        }

        // Windchime shimmer when rung
        if (this.state.step >= 3) {
            const pulse = (Math.sin(this.animTick * 0.2) + 1) / 2;
            ctx.strokeStyle = `rgba(125, 211, 252, ${0.4 + pulse * 0.5})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(504, 72, 16 + pulse * 10, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Crumpled letter & Blue Clockwork Bird on right side of desk
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(246, 302, 34, 14);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(250, 306, 22, 2);
        ctx.fillRect(250, 310, 16, 2);
        this.drawBlueBird(ctx, 268, 272, isFinale);

        // Lin Xi (23) sitting at desk
        this.drawPerson(ctx, 178, 304, "#1e1b4b", "#475569", this.state.step < 3 && !isFinale);
    }

    drawAct2Hospital(ctx) {
        this.drawSceneBg(ctx, "act2");

        // Sliding glass door open effect when AC wind triggers sensor
        if (this.state.step >= 3) {
            ctx.fillStyle = "#0c241d";
            ctx.fillRect(482, 98, 92, 172);
            ctx.fillStyle = "rgba(110, 231, 183, 0.22)";
            ctx.fillRect(482, 98, 92, 172);
            // Floating summer night breeze particles
            ctx.fillStyle = "rgba(167, 243, 208, 0.7)";
            for (let i = 0; i < 8; i++) {
                const bx = 560 - ((this.animTick * 3 + i * 38) % 280);
                const by = 170 + Math.sin(this.animTick * 0.08 + i) * 35;
                ctx.fillRect(bx, by, 10, 2);
            }
        }

        // Lin Xi (18) on wooden bench
        this.drawPerson(ctx, 224, 198, "#1e1b4b", "#3b82f6", false);

        // Canvas bag under bench
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(164, 282, 52, 34);
        ctx.fillStyle = "#d97706";
        ctx.fillRect(166, 284, 48, 30);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(168, 294, 44, 4);

        // Registration slip blowing toward door
        const slipX = this.state.step >= 3 ? 446 : (this.state.step >= 2 ? 320 : 238);
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(slipX - 1, 303, 30, 16);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(slipX, 304, 28, 14);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(slipX + 4, 308, 18, 2);

        // Blue bird peeking/rolling out
        if (this.state.step >= 1) {
            this.drawBlueBird(ctx, this.state.step >= 3 ? 294 : 182, 286, this.state.step >= 3);
        }
    }

    drawAct3Classroom(ctx) {
        this.drawSceneBg(ctx, "act3");
        // Rain on far-left classroom windows
        this.drawRain(ctx, 12, 60, 110, 190);

        // Spinning ceiling fan effect when turned on
        if (this.state.step >= 1) {
            const spin = Math.sin(this.animTick * 0.45) * 44;
            ctx.fillStyle = "rgba(226, 232, 240, 0.65)";
            ctx.fillRect(256 - Math.abs(spin), 46, Math.abs(spin) * 2, 5);
        }

        // Red-string key appearing when drawer opens
        if (this.state.step >= 2) {
            const kx = this.state.step >= 3 ? 228 : 190;
            const ky = this.state.step >= 3 ? 256 : 210;
            ctx.fillStyle = "#ef4444";
            ctx.fillRect(kx - 10, ky + 3, 12, 4);
            ctx.fillStyle = "#facc15";
            ctx.fillRect(kx, ky, 18, 10);
            ctx.fillStyle = "#0f172a";
            ctx.fillRect(kx + 3, ky + 3, 4, 4);
        }

        // Back locker #3 opened showing the blue bird
        if (this.state.step >= 3) {
            ctx.fillStyle = "#0f172a";
            ctx.fillRect(528, 174, 52, 92);
            ctx.fillStyle = "rgba(147, 197, 253, 0.25)";
            ctx.fillRect(528, 174, 52, 92);
            this.drawBlueBird(ctx, 534, 224, true);
        }

        // Lin Xi (13) in classroom aisle
        this.drawPerson(ctx, this.state.step >= 3 ? 416 : 246, 206, "#1e1b4b", "#2563eb", false);
    }

    drawAct4WatchShop(ctx) {
        this.drawSceneBg(ctx, "act4");
        const lit = this.state.step >= 1;

        if (!lit) {
            ctx.fillStyle = "rgba(18, 12, 8, 0.45)";
            ctx.fillRect(0, 0, W, H);
        } else {
            // Floating golden dust motes in warm lamp beam
            ctx.fillStyle = "rgba(254, 240, 138, 0.65)";
            for (let i = 0; i < 12; i++) {
                const dx = 220 + ((i * 27 + Math.sin(this.animTick * 0.03 + i) * 18) % 200);
                const dy = 160 + ((i * 19 + this.animTick * 0.3) % 120);
                ctx.fillRect(dx, dy, 2, 2);
            }
        }

        // Blue clockwork bird right on the green cutting mat
        this.drawBlueBird(ctx, 318, 254, this.state.step >= 3, false);

        // Silver unfinished bird inside the open lower-right drawer
        this.drawBlueBird(ctx, 476, 330, false, true);

        // Sleeping 8-year-old Lin Xi near the small wooden stool on the left
        this.drawPerson(ctx, 64, 256, "#1e1b4b", "#ec4899", true);
    }
}
