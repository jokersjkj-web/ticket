import { api } from "./api.js?v=20261209d";

const GAME_CODE = "clockwork-bird";
const W = 600;
const H = 400;

const SCENE_URLS = {
    act1: "./assets/scenes/act1-apartment.jpg?v=20261209d",
    act2: "./assets/scenes/act2-hospital.jpg?v=20261209d",
    act3: "./assets/scenes/act3-classroom.jpg?v=20261209d",
    act4: "./assets/scenes/act4-watchshop.jpg?v=20261209d",
    finale: "./assets/scenes/act1-apartment.jpg?v=20261209d"
};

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
            "坠落只有短短一秒。铁皮磕在木地板上，发出清脆得近乎解脱的一响。",
            "底座暗扣弹开了。一张被压了十五年、折痕早已发白的纸条，轻轻滑到林夕脚边。",
            "她愣了很久，指尖发抖地把纸摊开。昏黄的台灯光里，是爸爸早已褪色却依然工整的字：",
            "「发条总会走完的。可等你看到这句话的时候，你一定已经走得比我能陪你的路更远了。」",
            "林夕把纸条贴在胸口，哭着哭着，却慢慢笑出了声。她弯腰拾起已经彻底安静下来的蓝色铁皮鸟，用袖口擦净灰尘，端端正正摆上书架最高的那一层。",
            "窗外的暴雨不知什么时候停了。2026 年清晨的微光漫过窗台，齿轮不再转动，而她终于推开了那扇紧闭许久的窗。"
        ]
    },
    rewound: {
        title: "结局 II · 发条再响",
        tag: "隐藏真结局",
        lines: [
            "我拼尽最后半圈余力翻身跃下桌沿。铁皮撞上地板的瞬间，暗格弹开——除了那张折旧的字条，一页泛黄的手绘图纸也顺着缝隙滑了出来。",
            "林夕低头拾起图纸，眼泪大颗大颗砸在细密的齿轮线条上。而我的视野，正一点点沉进安静的墨黑里……",
            "不知道过了多久。也许是几个雨季，也许是一个刚转暖的春天。",
            "沉寂的黑暗深处，忽然响起了一声久违而清脆的——",
            "「咔哒。」",
            "微光重新漫开。眼前不再是逼仄阴冷的出租屋，而是一张被午后阳光晒得发暖的木桌。",
            "23 岁的林夕鼻梁上架着老修表铺里那副旧放大镜，手里小心捏着那根失而复得的蓝宝石游丝，眼眶还有些红，嘴角却扬得很高：",
            "「爸爸画的图，我花了一整个冬天才看懂。这一次，换我来修好你。」"
        ]
    },
    silent_witness: {
        title: "结局 III · 沉默的见证者",
        tag: "留白结局",
        lines: [
            "我没有去撞开底座的暗扣。只是用最后那点微弱的力气，轻轻抵住了桌边那盏摇摇欲坠的台灯。",
            "暖黄色的光稳稳停在桌面，没有熄灭。我对着伏在臂弯里的林夕，发出了生命里最后几声极轻的——咔哒、咔哒、咔哒。",
            "她始终不知道底座里藏着什么，却像是被这熟悉的节拍接住了似的，紧锁的眉头一点点松开，呼吸变得绵长而安稳。",
            "天亮以后，她发现我彻底停了。她没有大哭，只是把那封揉皱的信安静扔进废纸篓，把我摆在了窗台最晒得到太阳的地方。",
            "原来不是每一次告别都需要说出再见。陪一个人安稳睡过最难熬的夜，本身就已经足够了。"
        ]
    },
    zero_turn: {
        title: "结局 IV · 第 0 圈 · 擦肩",
        tag: "宿命支线结局",
        lines: [
            "那只未完工的银色铁皮鸟撞翻了桌边的催促病历。父亲神色一震，放下手里的镊子，提前被人扶上了去往医院的车。",
            "老修表铺的灯灭了。十五年的时间像被抽掉线头的毛衣，哗啦啦在风里散开、重写……",
            "等微弱的感知再次浮起时，已是 2026 年的午后。我从未被装上过主发条，静静躺在旧货市场积灰的玻璃柜里，连一声「咔哒」都未曾响过。",
            "橱窗外人来人往。23 岁的林夕挽着朋友的手臂走过，眉眼舒展，笑声清亮——她的人生里似乎从未有过那些独自吞咽泪水的雨夜。",
            "她在玻璃柜前随意扫了一眼，目光掠过我蓝色的铁皮翅膀，没有停顿半秒，转身汇入了阳光灿烂的街角。",
            "如果抹掉她所有的痛，代价是抹掉我们共同存在过的十五年……你会选哪一边？"
        ]
    }
};

const ACTS = {
    act1: {
        year: "2026 年 11 月",
        place: "暴雨夜 · 独居出租屋",
        ageHint: "林夕 · 23 岁",
        durationSec: 240,
        goal: "屋里暗得让人透不过气。四处看看，别让她在这个雨夜撕掉那封信。",
        hint: "试试按顺序留意：书桌左边的旧台灯 → 木笔筒 → 双铃闹钟 → 窗边那串蓝风铃。",
        intro: [
            "雨下了一整夜，打在防盗窗铁皮上，闷闷地响个不停。",
            "我不知道自己是怎么醒过来的，只觉得身体轻得像一缕随时会散掉的淡蓝微光，浮在这间逼仄的出租屋里。",
            "书桌前，林夕把脸埋在手臂里，指缝间死死攥着一张揉得发皱的纸。桌上还静静停着一只掉了漆的蓝色铁皮小鸟。",
            "墙上的旧时钟指在 23:00。一种说不清的紧迫感压在胸口——留给我的时间，好像只有短短四分钟。"
        ]
    },
    act2: {
        year: "2021 年 7 月",
        place: "深夜医院走廊",
        ageHint: "林夕 · 18 岁",
        durationSec: 240,
        goal: "夏夜闷热的医院走廊。她手里捏着刚寄到的录取通知书，似乎正要做个让自己后悔的决定。",
        hint: "留意长椅下的帆布包、滑出来的挂号纸、墙上的空调出风口，还有自动感应门。（值班台上有个旧本子别错过）",
        intro: [
            "一滴滚烫的眼泪砸落下来。眼前的暴雨轰然倒流，等视线重新落稳时，空气里已经满是消毒水味。",
            "2021 年的盛夏。惨白的日光灯在头顶微微发颤，走廊空得能听见自己的心跳。",
            "18 岁的林夕缩在冰冷的木长椅上，膝盖上摊着一封红底金字的大学录取通知书，手指却捏得发白，随时要把它撕成两半。",
            "耳边又响起了极轻、极有规律的「咔哒」声。时间，还是四分钟。"
        ]
    },
    act3: {
        year: "2016 年 10 月",
        place: "初一雨夜空教室",
        ageHint: "林夕 · 13 岁",
        durationSec: 240,
        goal: "晚自习早已散场，13 岁的林夕一个人留在空教室里翻找被藏起来的蓝铁皮鸟。",
        hint: "风能吹开讲台上的东西：天花板吊扇 → 讲台粉笔盒 → 讲台抽屉里的钥匙 → 右侧 3 号储物柜。（课桌上还有个旧铁皮文具盒）",
        intro: [
            "白光散去，潮湿的粉笔灰味扑面而来。墙上挂钟倒退回了 2016 年的秋夜。",
            "晚自习放学很久了，教室里只剩一盏昏黄的顶灯亮着。窗外雷声滚过，雨帘把玻璃刷得模糊一片。",
            "13 岁的林夕穿着宽大的校服，眼眶红红的，一遍又一遍翻着空荡荡的课桌抽屉——同桌临走前笑着把她的蓝铁皮鸟藏进了教室某个角落。",
            "她咬着嘴唇没哭出声，只是不肯回家。"
        ]
    },
    act4: {
        year: "2011 年 5 月",
        place: "老修表铺",
        ageHint: "林夕 · 8 岁",
        durationSec: 240,
        goal: "满墙挂钟滴答作响。工作台前那位疲惫的修表匠，正在和门外的催促声赛跑。",
        hint: "帮他看清机芯：摇臂工作台灯 → 放大镜与精密镊子 → 工作台中央的蓝铁皮鸟。（左侧表带旁和右下角抽屉里也藏着东西）",
        intro: [
            "扑面而来的是陈年木头和机油的味道。满墙大大小小的挂钟齐声走着，把夜色切成了细碎的滴答声。",
            "2011 年 5 月。老修表铺里亮着一盏暖黄色的灯，脸色苍白的父亲伏在工作台前，强忍着喉咙里的咳嗽，手边是一只还没合盖的蓝色铁皮鸟。",
            "旁边小木凳上，8 岁的小林夕早就趴着睡着了，脸颊还沾着一点奶油。",
            "门外传来医院催促的电话铃声。他低头看了眼表，轻声念叨了一句：「……再给我四分钟，就四分钟。」"
        ]
    },
    finale: {
        year: "2026 年 11 月",
        place: "暴雨夜 · 最后半圈",
        ageHint: "林夕 · 23 岁",
        durationSec: 30,
        goal: "你终于看清了自己是谁。最后半圈发条正在一点点松开，去做出最后的选择吧。",
        hint: "点桌沿跃下撞开底座暗格（结局 I / II），或点快倒的台灯安静稳住它（结局 III）。",
        intro: [
            "潮水般的记忆退去，我又回到了 2026 年那个下着暴雨的深夜。",
            "只是这一次，视野低得刚好贴着木纹粗糙的桌面。台灯光落在我的蓝色铁皮翅膀上，斑驳的漆面映出十五年磕磕绊绊的痕迹。",
            "原来每次只能撑四分钟，是因为满弦的老式发条，原本就只能走这么久。",
            "主发条已经断了，只剩下最后半圈、不到三十秒的余力。面前的林夕依然伏在桌上——这一次，我想自己选怎么停下来。"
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

        // Live countdown timer (seconds remaining in current act)
        this.remainingSec = 240;
        this.lastFrameTs = 0;

        this.light = { x: 300, y: 220, tx: 300, ty: 220, pendingAction: null };
        this.mouse = { x: -1, y: -1 };
        this.hoveredObj = null;
        this.ripples = [];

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
        this.clockValEl = rootEl.querySelector("#rpg-hud-clock");
        this.clockRowEl = this.clockValEl?.closest(".rpg-clock-row");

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
        this.remainingSec = (ACTS[this.state.act] || ACTS.act1).durationSec;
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
        this.lastFrameTs = performance.now();
        this.endingBox.classList.add("hidden");
        this.endingData = null;
        if (this.remainingSec <= 0) {
            this.remainingSec = (ACTS[this.state.act] || ACTS.act1).durationSec;
        }
        this.updateHud();

        const introFlag = `intro_${this.state.act}`;
        if (!this.state.flags[introFlag]) {
            this.state.flags[introFlag] = true;
            this.playSubtitles("旁白", ACTS[this.state.act].intro);
            this.saveToCloud(true);
        }

        if (!this.rafId) {
            this.loop(performance.now());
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
        this.remainingSec = ACTS.act1.durationSec;
        this.subtitle = null;
        this.endingData = null;
        this.subBox.classList.add("hidden");
        this.endingBox.classList.add("hidden");
        this.light = { x: 300, y: 220, tx: 300, ty: 220, pendingAction: null };
        this.updateHud();
        await this.saveToCloud(true);
        this.start();
        this.onToast("已从 2026 序章重新开始（已保留结局图鉴）", "success");
    }

    bindMouseControls() {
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
            this.canvas.style.cursor = this.hoveredObj ? "pointer" : "default";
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
            this.ripples.push({ x: pos.x, y: pos.y, r: 4, alpha: 0.85 });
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

    getHotspots() {
        const { act, step, relics } = this.state;
        if (act === "act1") {
            return [
                { id: "lamp", label: "旧台灯", x: 140, y: 222, w: 54, h: 74 },
                { id: "penholder", label: "木笔筒", x: 186, y: 256, w: 24, h: 40 },
                { id: "clock", label: step >= 2 ? "歪斜的旧闹钟" : "双铃闹钟", x: 208, y: 256, w: 32, h: 40 },
                { id: "windchime", label: "窗边蓝风铃", x: 484, y: 40, w: 42, h: 74 },
                { id: "bird1", label: "蓝色铁皮鸟", x: 266, y: 274, w: 46, h: 36 },
                { id: "letter", label: "揉皱的信纸", x: 242, y: 298, w: 46, h: 24 },
                { id: "rainwin", label: "暴雨中的窗", x: 274, y: 34, w: 204, h: 118 },
                { id: "linxi1", label: "桌前的林夕", x: 170, y: 300, w: 66, h: 86 }
            ];
        }
        if (act === "act2") {
            return [
                { id: "bag", label: "旧帆布包", x: 162, y: 276, w: 58, h: 44 },
                { id: "slip", label: "医院挂号纸", x: 232, y: 298, w: 46, h: 26 },
                { id: "ac", label: "壁挂空调", x: 364, y: 80, w: 94, h: 38 },
                { id: "bird2", label: "蓝色铁皮鸟", x: 292, y: 288, w: 46, h: 36 },
                { id: "desk_note", label: relics.includes("notes") ? "值班台旧本子" : "黄色旧本子", x: 58, y: 174, w: 38, h: 24 },
                { id: "door", label: "自动玻璃门", x: 468, y: 86, w: 118, h: 190 },
                { id: "linxi2", label: "长椅上的林夕", x: 222, y: 190, w: 58, h: 86 }
            ];
        }
        if (act === "act3") {
            return [
                { id: "fan_switch", label: "头顶老吊扇", x: 208, y: 10, w: 102, h: 64 },
                { id: "chalk", label: "讲台粉笔盒", x: 162, y: 174, w: 32, h: 26 },
                { id: "key_red", label: "讲台抽屉", x: 174, y: 198, w: 46, h: 28 },
                { id: "locker3", label: "后排 3 号储物柜", x: 518, y: 150, w: 76, h: 194 },
                { id: "pencilbox", label: "旧铁皮文具盒", x: 314, y: 318, w: 44, h: 28 },
                { id: "blackboard", label: "教室黑板", x: 174, y: 76, w: 250, h: 92 },
                { id: "linxi3", label: "焦急的林夕", x: 244, y: 204, w: 56, h: 82 }
            ];
        }
        if (act === "act4") {
            return [
                { id: "worklamp", label: "摇臂工作台灯", x: 196, y: 148, w: 100, h: 120 },
                { id: "tweezers", label: "精密镊子与工具", x: 388, y: 260, w: 86, h: 42 },
                { id: "winding_key", label: "未合盖的蓝铁皮鸟", x: 310, y: 254, w: 58, h: 44 },
                { id: "folded_paper", label: "表带旁的折纸", x: 224, y: 268, w: 62, h: 36 },
                { id: "silver_bird", label: "抽屉里的银色鸟", x: 440, y: 318, w: 112, h: 66 },
                { id: "wall_clocks", label: "满墙挂钟", x: 242, y: 52, w: 236, h: 134 },
                { id: "linxi4", label: "打盹的小林夕", x: 56, y: 246, w: 76, h: 98 }
            ];
        }
        return [
            { id: "desk_edge", label: "桌沿 · 跃下撞开暗格", x: 266, y: 268, w: 86, h: 62 },
            { id: "steady_lamp", label: "摇晃的台灯 · 稳住它", x: 140, y: 222, w: 58, h: 76 },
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

    handleTimeout() {
        if (this.state.act === "finale") {
            this.triggerEnding("silent_witness");
            return;
        }
        const actInfo = ACTS[this.state.act] || ACTS.act1;
        this.remainingSec = actInfo.durationSec;
        this.state.step = 0;
        this.updateHud();
        this.playSubtitles("旁白", [
            "耳边那阵规律的「咔哒」声忽然慢了下来，接着彻底停住。",
            "视线像蒙上了一层冷雾。来不及了……下一秒，时间又轻轻弹回了四分钟前的起点。"
        ]);
    }

    interactWith(obj) {
        const { act, step } = this.state;

        // ACT 1: 2026 Rainy Apartment
        if (act === "act1") {
            if (obj.id === "lamp") {
                if (step === 0) {
                    this.state.step = 1;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("微光", [
                        "「啪嗒。」",
                        "暖黄色的光一下子漫开，把冰冷的雨夜挡在了窗外。木桌上的划痕、散落的文具、还有桌角那只蓝铁皮小鸟，都在光里显出了轮廓。",
                        "林夕的睫毛颤了颤，却没有抬头，只是把那张信纸攥得更紧了。"
                    ]);
                } else {
                    this.playSubtitles("微光", ["老台灯的灯罩有些发烫，发出极细微的电流嗡鸣。"]);
                }
                return;
            }
            if (obj.id === "penholder") {
                if (step < 1) {
                    this.playSubtitles("微光", ["屋里太黑了，连木头和阴影都分不清，还是先把灯点亮吧。"]);
                } else if (step === 1) {
                    this.state.step = 2;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("微光", [
                        "我贴着木笔筒轻轻一推——笔筒歪倒在地，几支圆珠笔骨碌碌滚过桌面，正好磕在双铃闹钟的铜脚上。",
                        "闹钟晃了两下，半个身子悬在了桌沿边，摇摇欲坠。"
                    ]);
                } else {
                    this.playSubtitles("微光", ["倒下的笔筒旁边，散着几支咬过笔帽的廉价圆珠笔。"]);
                }
                return;
            }
            if (obj.id === "clock") {
                if (step < 2) {
                    this.playSubtitles("微光", ["铜壳闹钟沉甸甸地压在桌面上，我这点轻飘飘的力气根本推不动它。"]);
                } else if (step === 2) {
                    this.state.step = 3;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("林夕（23 岁）", [
                        "悬空的闹钟磕在桌边，突兀地「叮——」了一声，像一声迟到的提醒。",
                        "林夕猛地抬起头，通红的眼睛茫然地扫过空荡荡的房间：「……连闹钟也坏了吗。」",
                        "她垂下眼，苦笑了一声，手指重新摸上了那张皱巴巴的纸。窗缝里钻进一阵穿堂风，角落里有什么东西轻轻晃了一下。"
                    ]);
                } else {
                    this.playSubtitles("微光", ["表盘指针卡在 23:00，秒针微微发抖，却再也迈不过去。"]);
                }
                return;
            }
            if (obj.id === "windchime") {
                if (step < 3) {
                    this.playSubtitles("微光", ["一串淡蓝色的玻璃风铃挂在窗框边，雨声太大了，此刻就算拨响，埋着头的她也未必听得见。"]);
                } else {
                    this.playSubtitles("林夕（23 岁）", [
                        "我顺着穿堂风轻轻一拂，玻璃相撞，漾开一串清亮得近乎透明的「叮铃——」。",
                        "林夕的手僵在了半空。她怔怔望着窗边，像是在雨声里听见了遥远的回音，缓缓松开那封信，转身把桌角那只冰凉的蓝铁皮鸟捧进了掌心。",
                        "「十五年了……原来连你也会停啊。」",
                        "一滴滚烫的泪砸在生锈的旋钮上。一声极清脆的「咔哒」陡然炸开，窗外坠落的雨线停在半空，房间开始向后急速褪色——"
                    ], null, () => this.enterAct("act2"));
                }
                return;
            }
            if (obj.id === "bird1") {
                this.playSubtitles("微光", [
                    "一只巴掌大的蓝色铁皮发条鸟，翅膀边沿的蓝漆已经磨得发白，露出底下灰亮的铁皮。",
                    "靠近它的时候，房间里的雨声似乎都变得清晰了些。"
                ]);
                return;
            }
            if (obj.id === "letter") {
                this.playSubtitles("揉皱的信纸", [
                    "纸面被泪水泡得起毛，字迹晕成模糊的一团，只勉强辨得出「辞职」「算了」几个零星字眼。"
                ]);
                return;
            }
            if (obj.id === "rainwin") {
                this.playSubtitles("暴雨中的窗", ["远处写字楼的霓虹在雨幕里化作一片片冷色的光斑。23 岁的冬天，这座城市大得连一声叹息都接不住。"]);
                return;
            }
            if (obj.id === "linxi1") {
                this.playSubtitles("微光", ["她把脸埋在袖子里，肩膀轻轻抖着，连哭都不敢发出太大的声音。"]);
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
                    this.playSubtitles("微光", [
                        "我费力地扯开了帆布包半掩的拉链。几张医院的挂号纸顺着包口滑了出来，下面隐约露出一截熟悉的蓝色铁皮。",
                        "帆布包里塞满了复习资料，沉得推不动。"
                    ]);
                } else {
                    this.playSubtitles("微光", ["洗得发白的帆布包敞着口，拉链头上还挂着褪色的晴天娃娃。"]);
                }
                return;
            }
            if (obj.id === "slip") {
                if (step < 1) {
                    this.playSubtitles("微光", ["那几张纸还被压在拉紧的帆布包里。"]);
                } else if (step === 1) {
                    this.state.step = 2;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("微光", [
                        "轻飘飘的挂号纸被我推到光滑的地砖上，打了个旋儿，刚好停在走廊中段。",
                        "头顶吹下来的风还差一点方向。"
                    ]);
                } else {
                    this.playSubtitles("微光", ["薄薄的挂号纸随着冷气微微起伏，像随时会飞起来的纸飞机。"]);
                }
                return;
            }
            if (obj.id === "ac") {
                if (step < 2) {
                    this.playSubtitles("微光", ["老式壁挂空调吐着冷气，把走廊吹得更冷清了。"]);
                } else if (step === 2) {
                    this.state.step = 3;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("旁白", [
                        "我拨斜了空调导风板。一股急促的气流卷着地上的挂号纸贴地滑行，直直掠过走廊尽头的感应区——",
                        "「嘀。」双开玻璃门应声滑开，夏夜带着栀子花与青草气的闷热晚风呼地灌了进来！",
                        "长椅下的帆布包被风扑倒，一只蓝色铁皮鸟骨碌碌滚出来，正好停在林夕脚边。"
                    ]);
                } else {
                    this.playSubtitles("微光", ["敞开的门外送来一阵阵夏夜的风，冲散了刺鼻的消毒水味。"]);
                }
                return;
            }
            if (obj.id === "bird2") {
                if (step < 3) {
                    this.playSubtitles("微光", ["它还埋在帆布包里，被厚厚的课本压着。"]);
                } else {
                    this.playSubtitles("林夕（18 岁）", [
                        "我轻轻碰了一下滚在砖面上的蓝铁皮鸟——它歪歪扭扭往前跳了两步，发出两声清脆的「咔哒、咔哒」。",
                        "林夕手里的通知书停在了撕开前的那一毫米。她低头愣了半晌，蹲下来把它捧进手心。",
                        "远处值班护士走过，隔着嗡嗡的灯光低声嘀咕了一句，像电流杂音般钻进我耳里：「……这么旧的物件，它怕是也撑不了几年了吧。」",
                        "林夕把通知书仔仔细细抚平折好，小声对着掌心说：「对不起，我差点忘了……要去看看外面的世界。」",
                        "她轻轻拧紧背上的旋钮。灯光如潮水般向后退去——"
                    ], null, () => this.enterAct("act3"));
                }
                return;
            }
            if (obj.id === "desk_note") {
                if (!this.state.relics.includes("notes")) {
                    this.state.relics.push("notes");
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("旧本子里的残页", [
                        "值班台角落的旧书页里，夹着一张手写修表笔记，边角已经卷了起来。",
                        "上面用蓝黑墨水工整记着：「老式铁皮鸟机芯，主发条偏硬，满弦走时约四分整。日后若游丝老化，须配 0.4mm 蓝宝石游丝替换。」"
                    ]);
                } else {
                    this.playSubtitles("修表笔记残页", ["「主发条偏硬，满弦走时约四分整。」你把这张字迹工整的残页记在了心里。"]);
                }
                return;
            }
            if (obj.id === "door") {
                this.playSubtitles("自动玻璃门", [
                    step >= 3
                        ? "玻璃门正敞开着，门外黑漆漆的小花园里，几盏路灯在树影间柔和地亮着。"
                        : "玻璃门关得严严实实，门楣上的红色感应灯一闪一闪，等着有人走近。"
                ]);
                return;
            }
            if (obj.id === "linxi2") {
                this.playSubtitles("微光", ["18 岁的她穿着洗得起球的夏季校服，瘦削的背影在长长的走廊里显得那么单薄。"]);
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
                    this.playSubtitles("微光", [
                        "老吊扇「嘎吱、嘎吱」转了起来，起初有些生涩，很快便带起一阵呼呼的凉风。",
                        "讲台上那摞没发完的随堂测验卷被吹得漫天翻飞，压在底下的讲台抽屉终于露了出来。"
                    ]);
                } else {
                    this.playSubtitles("微光", ["吊扇叶片在昏黄灯光里划出模糊的圆影，吹得墙角海报沙沙响。"]);
                }
                return;
            }
            if (obj.id === "chalk") {
                if (step < 1) {
                    this.playSubtitles("微光", ["讲台被厚厚一摞卷子埋住了，连粉笔盒都压在底下。"]);
                } else if (step === 1) {
                    this.state.step = 2;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("微光", [
                        "我撞翻了讲台边上的粉笔盒——「啪」地一声，沉甸甸的木盒正巧砸在松动的抽屉木栓上！",
                        "白粉笔滚了一地，半锁着的抽屉顺势滑开，里面静静躺着一把系着红绳的铜钥匙。"
                    ]);
                } else {
                    this.playSubtitles("微光", ["几截摔断的粉笔在木地板上滚出短短的白痕。"]);
                }
                return;
            }
            if (obj.id === "key_red") {
                if (step < 2) {
                    this.playSubtitles("微光", ["抽屉被老旧的木栓卡死了，得找点沉东西震松它。"]);
                } else if (step === 2) {
                    this.state.step = 3;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("林夕（13 岁）", [
                        "红绳钥匙从抽屉沿滑落，「当啷——」清脆地掉在空荡荡的过道上。",
                        "林夕立刻停下翻书包的动作，跑过来把钥匙捡起，眼睛一下子亮了：「……是后排柜子的备用钥匙！」",
                        "她攥着钥匙小跑向教室右侧的铁皮储物柜。"
                    ]);
                } else {
                    this.playSubtitles("微光", ["讲台抽屉里空荡荡的，只剩几张泛黄的粉笔盒垫纸。"]);
                }
                return;
            }
            if (obj.id === "locker3") {
                if (step < 3) {
                    this.playSubtitles("微光", ["一排冰冷的灰色铁皮储物柜，最边上那格挂着一把生锈的小锁。"]);
                } else {
                    this.playSubtitles("林夕（13 岁）", [
                        "钥匙插进锁孔却有些发涩。我贴着柜门内侧用力一顶，「咔嚓」一声，生锈的门闩弹开了！",
                        "角落里，那只蓝色铁皮鸟安安稳稳蹲在旧运动服上。13 岁的林夕一把将它抱进怀里，忍了整晚的眼泪终于噼里啪啦掉下来。",
                        "「他们笑它只是个旧铁皮……才不是呢，这是爸爸送我的。」",
                        "她用校服袖子擦干眼泪，小心拧动旋钮。熟悉的「咔哒」声在雨夜教室里荡开，记忆再次向更深的过去坠落——"
                    ], null, () => this.enterAct("act4"));
                }
                return;
            }
            if (obj.id === "pencilbox") {
                if (!this.state.relics.includes("hairspring")) {
                    this.state.relics.push("hairspring");
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("旧铁皮文具盒", [
                        "前排课桌上放着一个褪色的蓝色铁皮文具盒，底层的绒布里，细心裹着一根细如发丝的金属游丝。",
                        "旁边折着一张歪歪扭扭的小纸条：「爸爸说这是小鸟的备件，要收好。」"
                    ]);
                } else {
                    this.playSubtitles("旧铁皮文具盒", ["绒布里的那根备用游丝，已经被小心收在记忆里。"]);
                }
                return;
            }
            if (obj.id === "blackboard") {
                this.playSubtitles("教室黑板", ["黑板擦得并不干净，留着一圈圈白雾似的粉笔灰。右上角写着：2016 年 10 月 14 日。"]);
                return;
            }
            if (obj.id === "linxi3") {
                this.playSubtitles("微光", ["刚上初一的她个子还小小的，发梢沾着湿气，却倔强地不肯空手回家。"]);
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
                        "我轻轻压低了摇臂台灯。暖金色的光柱稳稳落在绿色切割垫上，连空气里浮动的微尘都清晰可见。",
                        "父亲压住一声低咳，扶了扶老花镜，唇边浮起一丝疲惫的笑：「咦，灯怎么亮了些……太好了，这下能看清最后一颗轴承了。」"
                    ]);
                } else {
                    this.playSubtitles("微光", ["温暖的灯光笼罩着整张工作台，像把外面的寒意和催促都隔在了门外。"]);
                }
                return;
            }
            if (obj.id === "tweezers") {
                if (step < 1) {
                    this.playSubtitles("微光", ["机芯里的零件比米粒还小，台灯太暗，他根本看不清。"]);
                } else if (step === 1) {
                    this.state.step = 2;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("修表匠父亲", [
                        "我把精密镊子轻轻推近他微颤的手边。他稳稳拈起那枚细小的蓝宝石轴承，屏住呼吸，精准地嵌进蓝色铁皮鸟的机芯里。",
                        "「好了，夕夕……」他把一张折得方方正正的小字条悄悄塞进铁皮鸟底座的暗格里，合上盖板，眼神温柔得近乎透明。",
                        "工作台中央，那只崭新的蓝色铁皮鸟静静卧在灯下，只剩最后那枚发条旋钮还没拧紧。"
                    ]);
                } else {
                    this.playSubtitles("微光", ["小小的轴承已经严丝合缝地落进机芯，整只蓝色铁皮鸟焕然一新。"]);
                }
                return;
            }
            if (obj.id === "winding_key") {
                if (step < 2) {
                    this.playSubtitles("微光", ["铁皮鸟的胸壳还敞开着，里面少了一颗最核心的轴承。"]);
                } else {
                    this.state.step = 3;
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("2011 年 5 月 · 最后的四分钟", [
                        "我轻轻搭上那枚黄铜旋钮，陪着父亲那双布满老茧的手，一圈、一圈，拧紧到尽头——",
                        "「咔哒。」",
                        "声音落下的瞬间，整间屋子的光猛地向工作台中央坍缩！漂浮的感觉骤然消失，我的视线猛地贴紧了粗糙的绿色切割垫。",
                        "我试着动了一下——眼角余光里，两只涂着崭新天蓝油漆的小铁皮翅膀，第一次轻轻震动起来。",
                        "……原来如此。",
                        "那些规律的咔哒声、永远只有四分钟的期限、还有护士口中那句「它快撑不住了」……",
                        "我从来不是什么放心不下她的幽灵。我就是这只蓝色铁皮鸟。",
                        "父亲把我温热的铁皮身子放进刚揉着眼睛醒来的 8 岁小林夕怀里，轻声说：「以后爸爸不在桌边的时候，拧紧它。它会替爸爸，陪你走过最难熬的四分钟。」",
                        "十五年的光阴在齿轮声里轰然合拢，记忆把我推回了 2026 年的暴雨夜……"
                    ], null, () => this.enterAct("finale"));
                }
                return;
            }
            if (obj.id === "folded_paper") {
                if (!this.state.relics.includes("blueprint")) {
                    this.state.relics.push("blueprint");
                    this.updateHud();
                    this.saveToCloud(true);
                    this.playSubtitles("表带旁的泛黄折纸", [
                        "旧皮表带下压着一张细密的手绘图，画的是这只蓝色铁皮鸟完整的机芯拆解与换发条步骤。",
                        "图纸背面有几行很轻的铅笔字：「要是有哪天小鸟走不动了，别难过。照着这张图，夕夕自己也能修好它。」",
                        "父亲顺手将这张图纸叠小，连同那张字条一起，悄悄塞进了铁皮鸟的底座暗格里。"
                    ]);
                } else {
                    this.playSubtitles("蓝铁皮鸟维修图纸", ["父亲已经将这张图纸折好，一起放进了底座暗格。"]);
                }
                return;
            }
            if (obj.id === "silver_bird") {
                this.playSubtitles("抽屉深处的银色铁皮鸟", [
                    "微开的木抽屉里，静静躺着一只还没装发条的银色铁皮鸟，下面压着一张盖着红章的紧急手术通知单。",
                    "如果现在撞翻通知单、把轴承推向这只银色鸟，父亲一定会被打断，立刻被送去医院……只是，那只蓝色的铁皮鸟，或许永远不会再被拧紧了。",
                    "要强行打断这个夜晚，改写 2011 年的时间线吗？"
                ], [
                    {
                        label: "撞翻通知单，强行改写 2011 年",
                        action: () => {
                            this.closeSubtitle();
                            this.triggerEnding("zero_turn");
                        }
                    },
                    {
                        label: "轻轻合上念头，留在这个夜晚",
                        action: () => this.closeSubtitle()
                    }
                ]);
                return;
            }
            if (obj.id === "wall_clocks") {
                this.playSubtitles("满墙挂钟", ["几十面老钟彼此应和着走过长夜。修表匠一生都在替别人拨准时间，却没法替自己多留一分钟。"]);
                return;
            }
            if (obj.id === "linxi4") {
                this.playSubtitles("8 岁的小林夕", ["她在温暖的滴答声里睡得很沉，丝毫不知道这个生日夜之后，桌边再也不会有人低头修表。"]);
                return;
            }
        }

        // FINALE: Back to 2026 (00:30 remaining)
        if (act === "finale") {
            if (obj.id === "desk_edge") {
                const hasAllRelics = Object.keys(RELICS).every(k => this.state.relics.includes(k));
                this.playSubtitles("蓝色铁皮鸟", [
                    "桌沿就在几寸之外。只要用尽这最后半圈发条跃下去，磕在地板上的力道就能弹开我底座的暗扣。",
                    hasAllRelics
                        ? "暗格里静静压着爸爸的字条，还有那张被折得整整齐齐的维修图纸……跳下去之后，我就再也动不了了。"
                        : "暗格里压着爸爸十五年前留给她的字条。跳下去之后，我就真的彻底停住了。"
                ], [
                    {
                        label: "跃下桌沿，用尽最后半圈发条撞开暗格",
                        action: () => {
                            this.closeSubtitle();
                            this.triggerEnding(hasAllRelics ? "rewound" : "last_turn");
                        }
                    },
                    { label: "再陪她多待几秒", action: () => this.closeSubtitle() }
                ]);
                return;
            }
            if (obj.id === "steady_lamp") {
                this.playSubtitles("蓝色铁皮鸟", [
                    "台灯底座在桌边有些歪斜。我也可以不去撞开暗格，只是安静顶住它，发出最后几声熟悉的咔哒声，守着这盏灯陪她睡着。"
                ], [
                    {
                        label: "稳住台灯，安静陪她走完最后几秒",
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
                this.playSubtitles("蓝色铁皮鸟", [
                    "从 8 岁到 23 岁，我听过她每一次躲在被窝里的抽泣，也见过她每一次抹干眼泪重新出门的背影。",
                    "最后半圈发条正在松开——我要怎么向她告别？"
                ]);
            }
        }
    }

    enterAct(nextAct) {
        this.state.act = nextAct;
        this.state.step = 0;
        this.remainingSec = (ACTS[nextAct] || ACTS.act1).durationSec;
        this.light = { x: 300, y: 220, tx: 300, ty: 220, pendingAction: null };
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

    playSubtitles(speaker, lines, choices = null, onDone = null) {
        this.subtitle = { speaker, lines, index: 0, choices, onDone };
        this.typeIdx = 0;
        this.typeTimer = 0;
        this.subChoices.innerHTML = "";
        this.subSpeaker.textContent = speaker;
        this.subText.textContent = "";
        this.drawPortrait(speaker);
        this.subBox.classList.remove("hidden");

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
            this.logEl.innerHTML = `<div class="rpg-log-empty">移动鼠标观察房间，左键点击物品开始探索…</div>`;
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
            this.subContinueHint.textContent = isLast ? "点击继续 ▶" : `点击下一页 (${this.subtitle.index + 1}/${this.subtitle.lines.length}) ▶`;
        }
    }

    closeSubtitle() {
        this.subtitle = null;
        this.subBox.classList.add("hidden");
        this.lastFrameTs = performance.now();
    }

    formatClock(sec) {
        const s = Math.max(0, Math.ceil(sec));
        const m = String(Math.floor(s / 60)).padStart(2, "0");
        const r = String(s % 60).padStart(2, "0");
        return `${m}:${r}`;
    }

    updateClockDisplay() {
        if (!this.clockValEl) return;
        this.clockValEl.textContent = this.formatClock(this.remainingSec);
        const urgent = this.remainingSec <= 45;
        if (this.clockRowEl) {
            this.clockRowEl.classList.toggle("urgent", urgent);
        }
    }

    updateHud() {
        const actInfo = ACTS[this.state.act] || ACTS.act1;
        this.rootEl.querySelector("#rpg-hud-year").textContent = actInfo.year;
        this.rootEl.querySelector("#rpg-hud-place").textContent = actInfo.place;
        this.rootEl.querySelector("#rpg-hud-age").textContent = actInfo.ageHint;
        this.updateClockDisplay();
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

    loop(now) {
        if (!this.active) return;
        const dt = this.lastFrameTs ? Math.min(0.2, (now - this.lastFrameTs) / 1000) : 0;
        this.lastFrameTs = now;
        this.animTick += 1;

        // Live countdown runs while actively exploring (pauses gently while reading subtitles or in ending)
        if (!this.subtitle && !this.endingData) {
            this.remainingSec = Math.max(0, this.remainingSec - dt);
            this.updateClockDisplay();
            if (this.remainingSec <= 0) {
                this.handleTimeout();
            }
        }

        // Smooth click-to-move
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

        for (let i = this.ripples.length - 1; i >= 0; i--) {
            this.ripples[i].r += 1.6;
            this.ripples[i].alpha -= 0.05;
            if (this.ripples[i].alpha <= 0) this.ripples.splice(i, 1);
        }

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
        this.rafId = requestAnimationFrame(ts => this.loop(ts));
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

        // Subtle, clean hover label ONLY when mouse is over an object (no intrusive boxes!)
        if (this.hoveredObj && !this.subtitle && !this.endingData) {
            this.drawHoverLabel(ctx, this.hoveredObj.label, this.hoveredObj.x + this.hoveredObj.w / 2, this.hoveredObj.y - 6);
        }

        for (const rp of this.ripples) {
            ctx.strokeStyle = `rgba(147, 197, 253, ${rp.alpha})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
            ctx.stroke();
        }

        if (this.state.act !== "finale") {
            const bob = Math.sin(this.animTick * 0.1) * 3;
            const lx = Math.round(this.light.x);
            const ly = Math.round(this.light.y + bob);
            ctx.fillStyle = "rgba(96, 165, 250, 0.22)";
            ctx.fillRect(lx - 10, ly - 10, 20, 20);
            ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
            ctx.fillRect(lx - 5, ly - 5, 10, 10);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(lx - 2, ly - 2, 4, 4);
        }

        // Subtle vignette that deepens gently as countdown gets low
        const urgency = this.remainingSec <= 45 ? (45 - this.remainingSec) / 45 : 0;
        const edgeAlpha = this.state.act === "finale" ? 0.68 : (0.34 + urgency * 0.28);
        const grad = ctx.createRadialGradient(W / 2, H / 2, 130, W / 2, H / 2, 360);
        grad.addColorStop(0, "rgba(0,0,0,0)");
        grad.addColorStop(1, `rgba(5, 8, 18, ${edgeAlpha.toFixed(2)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
    }

    drawHoverLabel(ctx, text, cx, y) {
        ctx.font = "600 12px -apple-system, sans-serif";
        const tw = ctx.measureText(text).width + 16;
        const bx = Math.max(8, Math.min(W - tw - 8, cx - tw / 2));
        const by = Math.max(12, y - 16);
        ctx.fillStyle = "rgba(10, 16, 28, 0.82)";
        ctx.fillRect(bx, by, tw, 22);
        ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
        ctx.fillRect(bx, by + 21, tw, 1);
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(text, bx + 8, by + 15);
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
        } else if (speaker.includes("铁皮鸟") || speaker.includes("最后") || speaker.includes("发条") || speaker.includes("残页") || speaker.includes("折纸") || speaker.includes("文具盒")) {
            this.drawMatrix(ctx, BIRD_SPRITE, BIRD_PALETTE, 2, 10, 3.6);
        } else {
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
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(x + 14, y + 44 + (headDown ? 8 : 0), 9, 22);
        ctx.fillRect(x + 28, y + 44 + (headDown ? 8 : 0), 9, 22);
    }

    drawRain(ctx, rx, ry, rw, rh) {
        ctx.fillStyle = "rgba(186, 230, 253, 0.42)";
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

        this.drawRain(ctx, 282, 42, 240, 108);

        if (!lit) {
            ctx.fillStyle = "rgba(8, 12, 26, 0.62)";
            ctx.fillRect(0, 0, W, H);
        } else {
            const glow = 0.14 + Math.sin(this.animTick * 0.06) * 0.03;
            const g = ctx.createRadialGradient(178, 252, 8, 178, 252, 130);
            g.addColorStop(0, `rgba(254, 240, 138, ${glow})`);
            g.addColorStop(1, "rgba(254, 240, 138, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(40, 120, 280, 260);
        }

        if (this.state.step >= 3) {
            const pulse = (Math.sin(this.animTick * 0.2) + 1) / 2;
            ctx.strokeStyle = `rgba(125, 211, 252, ${0.35 + pulse * 0.45})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(504, 72, 16 + pulse * 10, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(246, 302, 34, 14);
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(250, 306, 22, 2);
        ctx.fillRect(250, 310, 16, 2);
        this.drawBlueBird(ctx, 268, 272, isFinale);

        this.drawPerson(ctx, 178, 304, "#1e1b4b", "#475569", this.state.step < 3 && !isFinale);
    }

    drawAct2Hospital(ctx) {
        this.drawSceneBg(ctx, "act2");

        if (this.state.step >= 3) {
            ctx.fillStyle = "#0c241d";
            ctx.fillRect(482, 98, 92, 172);
            ctx.fillStyle = "rgba(110, 231, 183, 0.22)";
            ctx.fillRect(482, 98, 92, 172);
            ctx.fillStyle = "rgba(167, 243, 208, 0.65)";
            for (let i = 0; i < 8; i++) {
                const bx = 560 - ((this.animTick * 3 + i * 38) % 280);
                const by = 170 + Math.sin(this.animTick * 0.08 + i) * 35;
                ctx.fillRect(bx, by, 10, 2);
            }
        }

        this.drawPerson(ctx, 224, 198, "#1e1b4b", "#3b82f6", false);

        ctx.fillStyle = "#0f172a";
        ctx.fillRect(164, 282, 52, 34);
        ctx.fillStyle = "#d97706";
        ctx.fillRect(166, 284, 48, 30);
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(168, 294, 44, 4);

        const slipX = this.state.step >= 3 ? 446 : (this.state.step >= 2 ? 320 : 238);
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(slipX - 1, 303, 30, 16);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(slipX, 304, 28, 14);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(slipX + 4, 308, 18, 2);

        if (this.state.step >= 1) {
            this.drawBlueBird(ctx, this.state.step >= 3 ? 294 : 182, 286, this.state.step >= 3);
        }
    }

    drawAct3Classroom(ctx) {
        this.drawSceneBg(ctx, "act3");
        this.drawRain(ctx, 12, 60, 110, 190);

        if (this.state.step >= 1) {
            const spin = Math.sin(this.animTick * 0.45) * 44;
            ctx.fillStyle = "rgba(226, 232, 240, 0.65)";
            ctx.fillRect(256 - Math.abs(spin), 46, Math.abs(spin) * 2, 5);
        }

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

        if (this.state.step >= 3) {
            ctx.fillStyle = "#0f172a";
            ctx.fillRect(528, 174, 52, 92);
            ctx.fillStyle = "rgba(147, 197, 253, 0.25)";
            ctx.fillRect(528, 174, 52, 92);
            this.drawBlueBird(ctx, 534, 224, true);
        }

        this.drawPerson(ctx, this.state.step >= 3 ? 416 : 246, 206, "#1e1b4b", "#2563eb", false);
    }

    drawAct4WatchShop(ctx) {
        this.drawSceneBg(ctx, "act4");
        const lit = this.state.step >= 1;

        if (!lit) {
            ctx.fillStyle = "rgba(18, 12, 8, 0.45)";
            ctx.fillRect(0, 0, W, H);
        } else {
            ctx.fillStyle = "rgba(254, 240, 138, 0.6)";
            for (let i = 0; i < 12; i++) {
                const dx = 220 + ((i * 27 + Math.sin(this.animTick * 0.03 + i) * 18) % 200);
                const dy = 160 + ((i * 19 + this.animTick * 0.3) % 120);
                ctx.fillRect(dx, dy, 2, 2);
            }
        }

        this.drawBlueBird(ctx, 318, 254, this.state.step >= 3, false);
        this.drawBlueBird(ctx, 476, 330, false, true);
        this.drawPerson(ctx, 64, 256, "#1e1b4b", "#ec4899", true);
    }
}
