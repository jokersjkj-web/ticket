import { api } from "./api.js?v=20261209";

const GAME_CODE = "pixel-rpg";
const TILE = 32;
const COLS = 15;
const ROWS = 11;

// Tile codes:
// . grass, , dirt/road, ~ water, T tree, H house wall, R roof, F flower, B sign
// S stone floor, W ruins wall, P portal, C campfire
const MAPS = {
    village: {
        name: "晨露村",
        grid: [
            "TTTTT~~~TTTTTTT",
            "T..F.~.~.RRRT.T",
            "T....~.~.HHHT.T",
            "T.RRR..,,,....T",
            "T.HHH..,F,....T",
            "T....,,,.,....P",
            "T.B..,...,..F.T",
            "T....,C..,....T",
            "T..F.,,,,...F.T",
            "T.............T",
            "TTTTTTTTTTTTTTT"
        ],
        portals: [
            { x: 14, y: 5, toMap: "forest", toX: 1, toY: 5, label: "前往迷雾古林" }
        ],
        entities: [
            { id: "npc_elder", type: "npc", sprite: "elder", name: "村长老陈", x: 6, y: 4 },
            { id: "npc_smith", type: "npc", sprite: "smith", name: "铁匠阿铁", x: 3, y: 5 },
            { id: "npc_healer", type: "npc", sprite: "healer", name: "药师小苏", x: 10, y: 3 },
            { id: "sign_village", type: "sign", name: "村口告示牌", x: 2, y: 6 },
            { id: "chest_village", type: "chest", name: "隐藏木箱", x: 13, y: 1, gold: 25, potions: 1 }
        ]
    },
    forest: {
        name: "迷雾古林",
        grid: [
            "TTTTTTTTTTTTTTT",
            "T..F...T....F.P",
            "T..TT..T..TT..T",
            "T......T......T",
            "T..T,,,,,,T...T",
            "P,,,,,..,,,...T",
            "T..T..~~..T...T",
            "T.....~~....F.T",
            "T..TT....TT...T",
            "T..F..........T",
            "TTTTTTTTTTTTTTT"
        ],
        portals: [
            { x: 0, y: 5, toMap: "village", toX: 13, toY: 5, label: "返回晨露村" },
            { x: 14, y: 1, toMap: "ruins", toX: 1, toY: 9, reqItem: "遗迹钥匙", reqMsg: "遗迹结界紧锁，击败林地守卫夺取【遗迹钥匙】后才能进入。" }
        ],
        entities: [
            { id: "enemy_slime1", type: "enemy", sprite: "slime", name: "绿史莱姆", x: 5, y: 5, hp: 36, atk: 8, exp: 20, gold: 15 },
            { id: "enemy_slime2", type: "enemy", sprite: "slime", name: "森林史莱姆", x: 9, y: 3, hp: 44, atk: 10, exp: 26, gold: 20 },
            { id: "enemy_goblin", type: "enemy", sprite: "goblin", name: "哥布林斥候", x: 11, y: 7, hp: 58, atk: 12, exp: 35, gold: 28 },
            { id: "enemy_guardian", type: "enemy", sprite: "knight", name: "林地守卫", x: 12, y: 2, hp: 78, atk: 15, exp: 55, gold: 40, dropItem: "遗迹钥匙" },
            { id: "npc_traveler", type: "npc", sprite: "traveler", name: "受伤的旅人", x: 4, y: 9 },
            { id: "chest_forest", type: "chest", name: "古树宝箱", x: 1, y: 1, gold: 30, potions: 1 }
        ]
    },
    ruins: {
        name: "星尘遗迹",
        grid: [
            "WWWWWWWWWWWWWWW",
            "WSSSWSSSSSWSSSW",
            "WSSSWSSCSSWSSSW",
            "WSSSSSS.SSSSSSW",
            "WSSWWSS.SSWWSSW",
            "WSSSSSS.SSSSSSW",
            "WSSWWSS.SSWWSSW",
            "WSSSSSS.SSSSSSW",
            "WSSSWSSSSSWSSSW",
            "PSSSSSS.SSSSSSW",
            "WWWWWWWWWWWWWWW"
        ],
        portals: [
            { x: 0, y: 9, toMap: "forest", toX: 13, toY: 1, label: "返回迷雾古林" }
        ],
        entities: [
            { id: "sign_stele", type: "sign", name: "古代石碑", x: 7, y: 7 },
            { id: "enemy_gargoyle", type: "enemy", sprite: "gargoyle", name: "遗迹石像鬼", x: 7, y: 5, hp: 92, atk: 17, exp: 70, gold: 50 },
            { id: "boss_morris", type: "boss", sprite: "boss", name: "暗影账房·莫里斯", x: 7, y: 2, hp: 135, atk: 20, exp: 120, gold: 100 },
            { id: "chest_ruins", type: "chest", name: "祭坛宝箱", x: 13, y: 1, gold: 40, potions: 2 }
        ]
    }
};

const ENDINGS = {
    justice: {
        title: "结局 I · 星尘归位（真结局）",
        desc: "你将【星尘总账】归还晨露村，并公开了黑市账目。晨露村贸易重回正轨，村长为你立起一座像素纪念碑。"
    },
    shadow: {
        title: "结局 II · 暗影掌柜（隐藏结局）",
        desc: "凭着【暗影密信】，你与莫里斯达成秘密协议。从此每张流转的账单背后，都写着你的名字。"
    },
    wanderer: {
        title: "结局 III · 独行侠客（自由结局）",
        desc: "你一把火烧掉了引发纷争的总账，背起行囊与金币走向更远的像素大陆，传说才刚刚开始。"
    }
};

const SOLID_TILES = new Set(["T", "~", "H", "R", "W"]);

function defaultState(unlockedEndings = []) {
    return {
        mapId: "village",
        x: 6,
        y: 6,
        dir: "down",
        level: 1,
        exp: 0,
        nextExp: 40,
        hp: 80,
        maxHp: 80,
        mp: 20,
        maxMp: 20,
        atk: 12,
        gold: 20,
        potions: 2,
        weapon: "木剑",
        items: [],
        flags: {},
        openedChests: [],
        defeated: [],
        unlockedEndings: [...unlockedEndings],
        questText: "与村长老陈对话，了解失窃的【星尘总账】"
    };
}

export class PixelRpgGame {
    constructor(rootEl, { onBossKey, onToast, onSummaryChange }) {
        this.rootEl = rootEl;
        this.onBossKey = onBossKey;
        this.onToast = onToast;
        this.onSummaryChange = onSummaryChange;

        this.state = defaultState();
        this.active = false;
        this.animTick = 0;
        this.rafId = null;
        this.moveCooldown = 0;
        this.heldDir = null;
        this.dialog = null;
        this.battle = null;
        this.endingView = null;
        this.saving = false;

        this.canvas = rootEl.querySelector("#rpg-canvas");
        this.ctx = this.canvas.getContext("2d");
        this.ctx.imageSmoothingEnabled = false;

        this.dialogBox = rootEl.querySelector("#rpg-dialog");
        this.dialogSpeaker = rootEl.querySelector("#rpg-dialog-speaker");
        this.dialogText = rootEl.querySelector("#rpg-dialog-text");
        this.dialogChoices = rootEl.querySelector("#rpg-dialog-choices");

        this.battleBox = rootEl.querySelector("#rpg-battle");
        this.battleEnemyName = rootEl.querySelector("#rpg-battle-enemy-name");
        this.battleEnemyHpBar = rootEl.querySelector("#rpg-battle-enemy-hp");
        this.battleEnemyHpText = rootEl.querySelector("#rpg-battle-enemy-hp-text");
        this.battleLog = rootEl.querySelector("#rpg-battle-log");
        this.battleCanvas = rootEl.querySelector("#rpg-battle-sprite");
        this.battleCtx = this.battleCanvas.getContext("2d");
        this.battleCtx.imageSmoothingEnabled = false;

        this.endingBox = rootEl.querySelector("#rpg-ending");
        this.endingTitle = rootEl.querySelector("#rpg-ending-title");
        this.endingDesc = rootEl.querySelector("#rpg-ending-desc");
        this.endingList = rootEl.querySelector("#rpg-ending-list");

        this.saveStatusEl = rootEl.querySelector("#rpg-save-status");
        this.bindInputs();
    }

    async loadFromCloud() {
        try {
            const res = await api.loadGameSave(GAME_CODE);
            if (res && res.saveData) {
                const parsed = JSON.parse(res.saveData);
                this.state = { ...defaultState(parsed.unlockedEndings || []), ...parsed };
                this.setSaveStatus("已读取云端存档");
            } else {
                this.state = defaultState();
                this.setSaveStatus("新冒险");
            }
        } catch {
            this.state = defaultState();
            this.setSaveStatus("本地状态");
        }
        this.updateHud();
        this.emitSummary();
    }

    async saveToCloud(silent = true) {
        if (this.saving) return;
        this.saving = true;
        try {
            await api.saveGameSave(GAME_CODE, JSON.stringify(this.state));
            this.setSaveStatus("已云端同步");
            if (!silent) {
                this.onToast("游戏进度已同步到云端", "success");
            }
        } catch (err) {
            this.setSaveStatus("同步失败");
            if (!silent) {
                this.onToast(err.message || "存档失败", "error");
            }
        } finally {
            this.saving = false;
            this.emitSummary();
        }
    }

    emitSummary() {
        if (!this.onSummaryChange) return;
        const mapName = MAPS[this.state.mapId]?.name || "晨露村";
        const endings = (this.state.unlockedEndings || []).length;
        this.onSummaryChange({
            level: this.state.level,
            mapName,
            endings,
            totalEndings: Object.keys(ENDINGS).length
        });
    }

    setSaveStatus(text) {
        if (this.saveStatusEl) {
            this.saveStatusEl.textContent = text;
        }
    }

    start() {
        this.active = true;
        this.updateHud();
        if (!this.state.flags.introShown) {
            this.state.flags.introShown = true;
            this.openDialog("旁白", [
                "欢迎来到《星尘账簿》！你是晨露村的见习巡查员。",
                "听说村里最重要的【星尘总账】昨晚失窃了，快去找北边穿蓝袍的【村长老陈】问问情况吧！（WASD/方向键移动，空格/A键交互，Esc老板键秒切回台账）"
            ]);
            this.saveToCloud(true);
        }
        if (!this.rafId) {
            this.loop();
        }
    }

    pause() {
        this.active = false;
        this.heldDir = null;
        if (this.rafId) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    async resetRun(keepEndings = true) {
        const endings = keepEndings ? [...(this.state.unlockedEndings || [])] : [];
        this.state = defaultState(endings);
        this.dialog = null;
        this.battle = null;
        this.endingView = null;
        this.hideOverlays();
        this.updateHud();
        await this.saveToCloud(true);
        this.start();
        this.onToast("已重新开始冒险（已保留结局图鉴）", "success");
    }

    hideOverlays() {
        this.dialogBox.classList.add("hidden");
        this.battleBox.classList.add("hidden");
        this.endingBox.classList.add("hidden");
    }

    bindInputs() {
        window.addEventListener("keydown", e => {
            if (!this.active) return;

            if (e.key === "Escape") {
                e.preventDefault();
                this.pause();
                this.onBossKey();
                return;
            }

            if (this.endingView) return;

            if (this.battle) {
                if (e.key === "1") this.battleAction("attack");
                if (e.key === "2") this.battleAction("skill");
                if (e.key === "3") this.battleAction("potion");
                if (e.key === "4") this.battleAction("flee");
                return;
            }

            if (this.dialog) {
                if ((e.key === " " || e.key === "Enter" || e.key.toLowerCase() === "e") && !this.dialog.choices?.length) {
                    e.preventDefault();
                    this.advanceDialog();
                }
                return;
            }

            const keyMap = {
                ArrowUp: "up", w: "up", W: "up",
                ArrowDown: "down", s: "down", S: "down",
                ArrowLeft: "left", a: "left", A: "left",
                ArrowRight: "right", d: "right", D: "right"
            };
            if (keyMap[e.key]) {
                e.preventDefault();
                this.heldDir = keyMap[e.key];
                this.tryMove(this.heldDir);
            } else if (e.key === " " || e.key === "Enter" || e.key.toLowerCase() === "e") {
                e.preventDefault();
                this.interact();
            }
        });

        window.addEventListener("keyup", e => {
            const keyMap = {
                ArrowUp: "up", w: "up", W: "up",
                ArrowDown: "down", s: "down", S: "down",
                ArrowLeft: "left", a: "left", A: "left",
                ArrowRight: "right", d: "right", D: "right"
            };
            if (keyMap[e.key] && this.heldDir === keyMap[e.key]) {
                this.heldDir = null;
            }
        });

        // Virtual D-pad & Action buttons
        this.rootEl.querySelectorAll("[data-rpg-dir]").forEach(btn => {
            const dir = btn.dataset.rpgDir;
            btn.addEventListener("pointerdown", e => {
                e.preventDefault();
                if (!this.active || this.dialog || this.battle || this.endingView) return;
                this.heldDir = dir;
                this.tryMove(dir);
            });
            btn.addEventListener("pointerup", () => { this.heldDir = null; });
            btn.addEventListener("pointerleave", () => { this.heldDir = null; });
        });

        this.rootEl.querySelector("#rpg-btn-a")?.addEventListener("click", () => {
            if (!this.active || this.battle || this.endingView) return;
            if (this.dialog) {
                if (!this.dialog.choices?.length) this.advanceDialog();
            } else {
                this.interact();
            }
        });

        this.rootEl.querySelector("#rpg-btn-save")?.addEventListener("click", () => this.saveToCloud(false));
        this.rootEl.querySelector("#rpg-btn-reset")?.addEventListener("click", () => {
            if (confirm("确认重新开始本次冒险吗？（已解锁的结局图鉴会保留）")) {
                this.resetRun(true);
            }
        });
        this.rootEl.querySelector("#rpg-btn-boss")?.addEventListener("click", () => {
            this.pause();
            this.onBossKey();
        });
        this.rootEl.querySelector("#rpg-btn-potion")?.addEventListener("click", () => {
            if (this.battle || this.dialog || this.endingView) return;
            this.usePotionOutsideBattle();
        });

        // Battle action buttons
        this.rootEl.querySelectorAll("[data-battle-action]").forEach(btn => {
            btn.addEventListener("click", () => this.battleAction(btn.dataset.battleAction));
        });

        // Ending replay button
        this.rootEl.querySelector("#rpg-ending-replay")?.addEventListener("click", () => this.resetRun(true));
    }

    usePotionOutsideBattle() {
        if (this.state.potions <= 0) {
            this.onToast("背包里没有回复药水了，去晨露村找药师小苏买吧", "error");
            return;
        }
        if (this.state.hp >= this.state.maxHp) {
            this.onToast("当前生命值已满");
            return;
        }
        this.state.potions -= 1;
        this.state.hp = Math.min(this.state.maxHp, this.state.hp + 35);
        this.updateHud();
        this.saveToCloud(true);
        this.onToast("喝下回复药水，恢复 35 点生命值", "success");
    }

    tryMove(dir) {
        if (this.moveCooldown > 0 || this.dialog || this.battle || this.endingView) return;
        this.state.dir = dir;
        const dx = dir === "left" ? -1 : dir === "right" ? 1 : 0;
        const dy = dir === "up" ? -1 : dir === "down" ? 1 : 0;
        const nx = this.state.x + dx;
        const ny = this.state.y + dy;

        const map = MAPS[this.state.mapId];
        if (ny < 0 || ny >= ROWS || nx < 0 || nx >= COLS) return;

        // Portal check
        const portal = map.portals.find(p => p.x === nx && p.y === ny);
        if (portal) {
            if (portal.reqItem && !this.state.items.includes(portal.reqItem)) {
                this.openDialog("结界提示", [portal.reqMsg]);
                return;
            }
            this.state.mapId = portal.toMap;
            this.state.x = portal.toX;
            this.state.y = portal.toY;
            this.moveCooldown = 14;
            this.updateHud();
            this.saveToCloud(true);
            this.onToast(`进入 ${MAPS[portal.toMap].name}`);
            return;
        }

        const tile = map.grid[ny][nx];
        if (SOLID_TILES.has(tile)) return;

        const blocking = this.getActiveEntities(map).find(ent => ent.x === nx && ent.y === ny);
        if (blocking) {
            if (blocking.type === "enemy") {
                this.startBattle(blocking);
            }
            return;
        }

        this.state.x = nx;
        this.state.y = ny;
        this.moveCooldown = 8;
    }

    getActiveEntities(map) {
        return map.entities.filter(ent => !this.state.defeated.includes(ent.id));
    }

    interact() {
        const dx = this.state.dir === "left" ? -1 : this.state.dir === "right" ? 1 : 0;
        const dy = this.state.dir === "up" ? -1 : this.state.dir === "down" ? 1 : 0;
        const tx = this.state.x + dx;
        const ty = this.state.y + dy;
        const map = MAPS[this.state.mapId];
        const target = this.getActiveEntities(map).find(ent => ent.x === tx && ent.y === ty);
        if (!target) return;

        if (target.type === "chest") {
            this.handleChest(target);
        } else if (target.type === "enemy") {
            this.startBattle(target);
        } else if (target.type === "boss") {
            this.handleBossTalk(target);
        } else {
            this.handleNpcOrSign(target);
        }
    }

    handleChest(chest) {
        if (this.state.openedChests.includes(chest.id)) {
            this.openDialog(chest.name, ["宝箱已经空空如也。"]);
            return;
        }
        this.state.openedChests.push(chest.id);
        this.state.gold += chest.gold || 0;
        this.state.potions += chest.potions || 0;
        this.updateHud();
        this.saveToCloud(true);
        this.openDialog("发现宝箱！", [
            `你打开了【${chest.name}】，获得了 ${chest.gold} 金币 和 ${chest.potions} 瓶回复药水！`
        ]);
    }

    handleNpcOrSign(target) {
        if (target.id === "sign_village") {
            this.openDialog("村口告示牌", [
                "「东行即入迷雾古林，林中魔物出没。出发前记得先找铁匠阿铁领武器！」"
            ]);
            return;
        }
        if (target.id === "sign_stele") {
            this.state.flags.readStele = true;
            this.saveToCloud(true);
            this.openDialog("古代石碑", [
                "石碑刻着斑驳的文字：「星尘总账并非普通货单，它记录了历代领主与暗影商会的秘密交易。」",
                "「持账者，既可还公道于民，亦可执暗影之权柄。」"
            ]);
            return;
        }
        if (target.id === "npc_elder") {
            if (!this.state.flags.questAccepted) {
                this.state.flags.questAccepted = true;
                this.state.questText = "找铁匠领武器，前往东边【迷雾古林】夺取遗迹钥匙";
                this.updateHud();
                this.saveToCloud(true);
                this.openDialog("村长老陈", [
                    "哎呀，你总算来了！昨晚暗影账房莫里斯潜入村子，偷走了【星尘总账】！",
                    "没有总账，村里所有货物的进出数量全乱了套。听说他躲进了东边【迷雾古林】深处的【星尘遗迹】。",
                    "你先去找西边的铁匠阿铁拿把趁手的武器，再往东边传送阵出发吧！"
                ]);
            } else {
                this.openDialog("村长老陈", [
                    "切记小心林中的魔物，血量低了随时按下方「喝药水」按钮回复。拜托你把【星尘总账】带回来！"
                ]);
            }
            return;
        }
        if (target.id === "npc_smith") {
            if (!this.state.flags.gotIronSword) {
                this.state.flags.gotIronSword = true;
                this.state.weapon = "新手铁剑";
                this.state.atk += 5;
                this.updateHud();
                this.saveToCloud(true);
                this.openDialog("铁匠阿铁", [
                    "要去追回总账？拿好这把【新手铁剑】（攻击力 +5），算我赞助的！",
                    "以后攒够 40 金币可以再来找我，我帮你锻造更强的【星纹长剑】。"
                ]);
            } else if (!this.state.flags.gotStarSword) {
                this.openDialog("铁匠阿铁", [
                    `当前武器：${this.state.weapon}。花 40 金币可以把武器升级为【星纹长剑】（攻击力 +8），要锻造吗？`
                ], [
                    {
                        label: "锻造星纹长剑（40 金币）",
                        action: () => {
                            if (this.state.gold < 40) {
                                this.openDialog("铁匠阿铁", [`金币不够呀，你现在只有 ${this.state.gold} 金币，去林子里打怪攒点再来！`]);
                                return;
                            }
                            this.state.gold -= 40;
                            this.state.weapon = "星纹长剑";
                            this.state.atk += 8;
                            this.updateHud();
                            this.saveToCloud(true);
                            this.openDialog("铁匠阿铁", ["叮叮当当——成了！【星纹长剑】入手，攻击力大幅提升！"]);
                        }
                    },
                    { label: "下次再说", action: () => this.closeDialog() }
                ]);
            } else {
                this.openDialog("铁匠阿铁", ["【星纹长剑】已经是我最得意的作品了，祝你凯旋！"]);
            }
            return;
        }
        if (target.id === "npc_healer") {
            const choices = [
                {
                    label: "购买回复药水（20 金币）",
                    action: () => {
                        if (this.state.gold < 20) {
                            this.openDialog("药师小苏", ["金币不足 20，打败史莱姆就能掉金币哦。"]);
                            return;
                        }
                        this.state.gold -= 20;
                        this.state.potions += 1;
                        this.updateHud();
                        this.saveToCloud(true);
                        this.openDialog("药师小苏", ["给你一瓶新鲜熬制的回复药水，旅途保重！"]);
                    }
                },
                {
                    label: "免费休息（回满 HP/MP）",
                    action: () => {
                        this.state.hp = this.state.maxHp;
                        this.state.mp = this.state.maxMp;
                        this.updateHud();
                        this.saveToCloud(true);
                        this.openDialog("药师小苏", ["喝杯热茶歇口气吧——你的生命值与法力值已全部恢复！"]);
                    }
                },
                { label: "离开", action: () => this.closeDialog() }
            ];
            this.openDialog("药师小苏", ["欢迎来到小苏药铺！需要买药水还是歇脚回血？"], choices);
            return;
        }
        if (target.id === "npc_traveler") {
            if (this.state.flags.travelerResolved) {
                this.openDialog("受伤的旅人", [
                    this.state.flags.travelerHelped
                        ? "谢谢你的药水！记住，莫里斯在遗迹最北边，他惧怕连续的「重斩」。"
                        : "……你已经拿走了我的密信，快走吧。"
                ]);
                return;
            }
            this.openDialog("受伤的旅人", [
                "咳咳……我被林地守卫打伤了。我曾是莫里斯的手下，怀里藏着他的秘密。",
                "旅人虚弱地望着你，你打算怎么做？"
            ], [
                {
                    label: "送他 1 瓶药水救治（获得古老徽章）",
                    action: () => {
                        if (this.state.potions <= 0) {
                            this.openDialog("受伤的旅人", ["你身上好像没有药水……没关系，先保重你自己吧。"]);
                            return;
                        }
                        this.state.potions -= 1;
                        this.state.flags.travelerResolved = true;
                        this.state.flags.travelerHelped = true;
                        this.addItem("古老徽章");
                        this.updateHud();
                        this.saveToCloud(true);
                        this.openDialog("受伤的旅人", [
                            "大恩不言谢！这枚【古老徽章】送给你，它在遗迹里能证明你的清白与正义。",
                            "另外悄悄告诉你：林地守卫就在古林东北角，击败它就能拿到【遗迹钥匙】。"
                        ]);
                    }
                },
                {
                    label: "搜走他的包裹（获得暗影密信 + 30 金币）",
                    action: () => {
                        this.state.flags.travelerResolved = true;
                        this.state.flags.travelerRobbed = true;
                        this.state.gold += 30;
                        this.addItem("暗影密信");
                        this.updateHud();
                        this.saveToCloud(true);
                        this.openDialog("旁白", [
                            "你从他包里翻出了 30 金币与一封盖着黑印的【暗影密信】。",
                            "信里写着莫里斯愿意与掌握密信的人平分暗影商会的利润……"
                        ]);
                    }
                },
                { label: "暂时离开", action: () => this.closeDialog() }
            ]);
        }
    }

    handleBossTalk(boss) {
        const hasLetter = this.state.items.includes("暗影密信");
        const choices = [
            {
                label: "拔剑迎战！夺回星尘总账",
                action: () => {
                    this.closeDialog();
                    this.startBattle(boss);
                }
            }
        ];
        if (hasLetter) {
            choices.push({
                label: "出示【暗影密信】，与他达成暗影契约",
                action: () => {
                    this.closeDialog();
                    this.triggerEnding("shadow");
                }
            });
        }
        choices.push({ label: "暂退一步整顿状态", action: () => this.closeDialog() });

        this.openDialog("暗影账房·莫里斯", [
            "呵，居然有见习巡查员能一路杀进星尘遗迹。",
            "这本【星尘总账】可不只是村里的货单，它记录着整个领地的暗账。你真以为把它交回去就能天下太平？"
        ], choices);
    }

    addItem(name) {
        if (!this.state.items.includes(name)) {
            this.state.items.push(name);
        }
    }

    openDialog(speaker, pages, choices = null) {
        this.dialog = { speaker, pages, index: 0, choices };
        this.renderDialog();
        this.dialogBox.classList.remove("hidden");
    }

    renderDialog() {
        if (!this.dialog) return;
        this.dialogSpeaker.textContent = this.dialog.speaker;
        this.dialogText.textContent = this.dialog.pages[this.dialog.index];
        this.dialogChoices.innerHTML = "";

        const isLast = this.dialog.index >= this.dialog.pages.length - 1;
        if (isLast && this.dialog.choices && this.dialog.choices.length) {
            this.dialog.choices.forEach(choice => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "rpg-choice-btn";
                btn.textContent = choice.label;
                btn.addEventListener("click", () => choice.action());
                this.dialogChoices.appendChild(btn);
            });
        } else {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "rpg-choice-btn primary";
            btn.textContent = isLast ? "继续 (空格)" : "下一页 (空格)";
            btn.addEventListener("click", () => this.advanceDialog());
            this.dialogChoices.appendChild(btn);
        }
    }

    advanceDialog() {
        if (!this.dialog) return;
        if (this.dialog.index < this.dialog.pages.length - 1) {
            this.dialog.index += 1;
            this.renderDialog();
        } else {
            this.closeDialog();
        }
    }

    closeDialog() {
        this.dialog = null;
        this.dialogBox.classList.add("hidden");
    }

    // --- Turn-based Battle ---
    startBattle(enemy) {
        this.battle = {
            entity: enemy,
            hp: enemy.hp,
            maxHp: enemy.hp,
            shake: 0,
            busy: false
        };
        this.battleEnemyName.textContent = enemy.name;
        this.battleLog.textContent = `遭遇了 ${enemy.name}！选择你的行动：`;
        this.updateBattleView();
        this.battleBox.classList.remove("hidden");
    }

    updateBattleView() {
        if (!this.battle) return;
        const pct = Math.max(0, Math.round((this.battle.hp / this.battle.maxHp) * 100));
        this.battleEnemyHpBar.style.width = `${pct}%`;
        this.battleEnemyHpText.textContent = `HP ${Math.max(0, this.battle.hp)} / ${this.battle.maxHp}`;
        this.drawBattleSprite(this.battle.entity.sprite);
        this.updateHud();
    }

    battleAction(action) {
        if (!this.battle || this.battle.busy) return;
        const enemy = this.battle.entity;

        if (action === "flee") {
            if (enemy.type === "boss") {
                this.battleLog.textContent = "莫里斯封锁了退路，无法逃跑！";
                return;
            }
            this.battle = null;
            this.battleBox.classList.add("hidden");
            this.onToast("你灵活地撤退了");
            return;
        }

        if (action === "potion") {
            if (this.state.potions <= 0) {
                this.battleLog.textContent = "没有回复药水了！";
                return;
            }
            this.state.potions -= 1;
            this.state.hp = Math.min(this.state.maxHp, this.state.hp + 35);
            this.battleLog.textContent = "你喝下回复药水，恢复了 35 点生命值！";
            this.enemyTurn();
            return;
        }

        let dmg = 0;
        if (action === "skill") {
            if (this.state.mp < 5) {
                this.battleLog.textContent = "法力值不足（需要 5 MP）！";
                return;
            }
            this.state.mp -= 5;
            dmg = Math.round(this.state.atk * 1.8) + Math.floor(Math.random() * 5);
            this.battleLog.textContent = `你使出「星尘重斩」，对 ${enemy.name} 造成 ${dmg} 点暴击伤害！`;
        } else {
            dmg = this.state.atk + Math.floor(Math.random() * 4);
            this.battleLog.textContent = `你挥舞${this.state.weapon}攻击 ${enemy.name}，造成 ${dmg} 点伤害！`;
        }

        this.battle.hp -= dmg;
        this.updateBattleView();

        if (this.battle.hp <= 0) {
            this.handleBattleWin(enemy);
        } else {
            this.enemyTurn();
        }
    }

    enemyTurn() {
        if (!this.battle) return;
        this.battle.busy = true;
        const enemy = this.battle.entity;
        setTimeout(() => {
            if (!this.battle) return;
            const enemyDmg = Math.max(2, enemy.atk + Math.floor(Math.random() * 5) - Math.floor(this.state.level * 1.2));
            this.state.hp = Math.max(0, this.state.hp - enemyDmg);
            this.battleLog.textContent += ` ${enemy.name} 反击，造成 ${enemyDmg} 点伤害！`;
            this.battle.busy = false;
            this.updateBattleView();

            if (this.state.hp <= 0) {
                this.battle = null;
                this.battleBox.classList.add("hidden");
                this.state.mapId = "village";
                this.state.x = 6;
                this.state.y = 6;
                this.state.hp = this.state.maxHp;
                this.state.mp = this.state.maxMp;
                this.updateHud();
                this.saveToCloud(true);
                this.openDialog("战败送回", [
                    "你体力不支倒下了，药师小苏把你救回了晨露村并帮你恢复了状态。",
                    "先攒点金币买药水或升级武器再去挑战吧！"
                ]);
            }
        }, 320);
    }

    handleBattleWin(enemy) {
        this.battle = null;
        this.battleBox.classList.add("hidden");

        this.state.defeated.push(enemy.id);
        this.state.exp += enemy.exp;
        this.state.gold += enemy.gold;

        let levelUpMsg = "";
        while (this.state.exp >= this.state.nextExp) {
            this.state.exp -= this.state.nextExp;
            this.state.level += 1;
            this.state.nextExp = Math.round(this.state.nextExp * 1.5);
            this.state.maxHp += 18;
            this.state.maxMp += 5;
            this.state.atk += 4;
            this.state.hp = this.state.maxHp;
            this.state.mp = this.state.maxMp;
            levelUpMsg = ` 升级到 Lv.${this.state.level}！生命与攻击力全面提升！`;
        }

        let dropMsg = "";
        if (enemy.dropItem) {
            this.addItem(enemy.dropItem);
            dropMsg = ` 获得关键道具【${enemy.dropItem}】！`;
            if (enemy.dropItem === "遗迹钥匙") {
                this.state.questText = "通过古林东北角传送阵进入【星尘遗迹】击败莫里斯";
            }
        }

        this.updateHud();
        this.saveToCloud(true);

        if (enemy.type === "boss") {
            this.openFinalChoice();
        } else {
            this.openDialog("战斗胜利！", [
                `击败了 ${enemy.name}！获得 ${enemy.exp} 经验值、${enemy.gold} 金币。${dropMsg}${levelUpMsg}`
            ]);
        }
    }

    openFinalChoice() {
        const hasLetter = this.state.items.includes("暗影密信");
        const choices = [
            { label: "归还【星尘总账】给晨露村，公开真相", action: () => { this.closeDialog(); this.triggerEnding("justice"); } },
            { label: "烧毁总账，带走宝藏成为自由侠客", action: () => { this.closeDialog(); this.triggerEnding("wanderer"); } }
        ];
        if (hasLetter) {
            choices.splice(1, 0, {
                label: "用【暗影密信】接管暗影商会（隐藏结局）",
                action: () => { this.closeDialog(); this.triggerEnding("shadow"); }
            });
        }
        this.openDialog("终章抉择", [
            "莫里斯倒在了祭坛前，【星尘总账】静静地躺在石台上。",
            "你翻开账本，里面不仅记着村里的进出货单，还藏着庞大暗影商会的秘密。你决定如何处置它？"
        ], choices);
    }

    triggerEnding(endingKey) {
        if (!this.state.unlockedEndings.includes(endingKey)) {
            this.state.unlockedEndings.push(endingKey);
        }
        this.state.questText = "已通关！可点击重新开始收集全部 3 种结局";
        this.endingView = ENDINGS[endingKey];
        this.endingTitle.textContent = this.endingView.title;
        this.endingDesc.textContent = this.endingView.desc;

        this.endingList.innerHTML = Object.entries(ENDINGS).map(([key, info]) => {
            const unlocked = this.state.unlockedEndings.includes(key);
            return `<div class="rpg-ending-badge ${unlocked ? "unlocked" : ""}">${unlocked ? "★ " + info.title : "？ 未解锁结局"}</div>`;
        }).join("");

        this.endingBox.classList.remove("hidden");
        this.updateHud();
        this.saveToCloud(true);
    }

    updateHud() {
        const mapName = MAPS[this.state.mapId]?.name || "";
        this.rootEl.querySelector("#rpg-hud-map").textContent = mapName;
        this.rootEl.querySelector("#rpg-hud-lv").textContent = `Lv.${this.state.level}`;
        this.rootEl.querySelector("#rpg-hud-hp").textContent = `${this.state.hp}/${this.state.maxHp}`;
        this.rootEl.querySelector("#rpg-hud-mp").textContent = `${this.state.mp}/${this.state.maxMp}`;
        this.rootEl.querySelector("#rpg-hud-atk").textContent = `${this.state.atk} (${this.state.weapon})`;
        this.rootEl.querySelector("#rpg-hud-gold").textContent = `${this.state.gold}`;
        this.rootEl.querySelector("#rpg-hud-potions").textContent = `${this.state.potions}`;
        this.rootEl.querySelector("#rpg-hud-quest").textContent = this.state.questText;
        this.rootEl.querySelector("#rpg-hud-items").textContent =
            this.state.items.length ? this.state.items.join(" · ") : "无关键道具";
        this.rootEl.querySelector("#rpg-hud-endings").textContent =
            `${(this.state.unlockedEndings || []).length} / ${Object.keys(ENDINGS).length}`;
    }

    // --- Render Loop ---
    loop() {
        if (!this.active) return;
        this.animTick += 1;
        if (this.moveCooldown > 0) this.moveCooldown -= 1;
        if (this.heldDir && this.moveCooldown === 0 && !this.dialog && !this.battle && !this.endingView) {
            this.tryMove(this.heldDir);
        }
        this.renderMap();
        this.rafId = requestAnimationFrame(() => this.loop());
    }

    renderMap() {
        const ctx = this.ctx;
        const map = MAPS[this.state.mapId];
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (let y = 0; y < ROWS; y++) {
            for (let x = 0; x < COLS; x++) {
                this.drawTile(ctx, map.grid[y][x], x * TILE, y * TILE);
            }
        }

        // Draw entities
        for (const ent of this.getActiveEntities(map)) {
            if (ent.type === "chest") {
                this.drawChest(ctx, ent.x * TILE, ent.y * TILE, this.state.openedChests.includes(ent.id));
            } else if (ent.type === "sign") {
                this.drawSign(ctx, ent.x * TILE, ent.y * TILE, ent.id === "sign_stele");
            } else {
                this.drawSprite(ctx, ent.sprite, ent.x * TILE, ent.y * TILE, 1);
            }
        }

        // Draw player
        this.drawPlayer(ctx, this.state.x * TILE, this.state.y * TILE, this.state.dir);
    }

    drawTile(ctx, code, px, py) {
        if (code === "." || code === "F" || code === "B" || code === "T") {
            ctx.fillStyle = "#5ba85a";
            ctx.fillRect(px, py, TILE, TILE);
            ctx.fillStyle = "#4d984c";
            ctx.fillRect(px + 4, py + 6, 4, 4);
            ctx.fillRect(px + 20, py + 22, 4, 4);
        }
        if (code === ",") {
            ctx.fillStyle = "#c9a875";
            ctx.fillRect(px, py, TILE, TILE);
            ctx.fillStyle = "#b89560";
            ctx.fillRect(px + 6, py + 8, 4, 4);
            ctx.fillRect(px + 20, py + 18, 4, 4);
        } else if (code === "~") {
            ctx.fillStyle = "#2b7ec1";
            ctx.fillRect(px, py, TILE, TILE);
            const wave = Math.floor(this.animTick / 20) % 2 === 0 ? 0 : 4;
            ctx.fillStyle = "#5aa9e6";
            ctx.fillRect(px + 4 + wave, py + 10, 10, 3);
            ctx.fillRect(px + 14 - wave, py + 22, 10, 3);
        } else if (code === "T") {
            ctx.fillStyle = "#5a3a22";
            ctx.fillRect(px + 12, py + 20, 8, 10);
            ctx.fillStyle = "#235c2a";
            ctx.fillRect(px + 4, py + 6, 24, 16);
            ctx.fillStyle = "#2f7a38";
            ctx.fillRect(px + 6, py + 2, 20, 12);
        } else if (code === "R") {
            ctx.fillStyle = "#9c3d32";
            ctx.fillRect(px, py, TILE, TILE);
            ctx.fillStyle = "#b84a3d";
            ctx.fillRect(px + 2, py + 4, TILE - 4, 6);
            ctx.fillRect(px + 2, py + 16, TILE - 4, 6);
        } else if (code === "H") {
            ctx.fillStyle = "#d8c4a0";
            ctx.fillRect(px, py, TILE, TILE);
            ctx.fillStyle = "#6e4b30";
            ctx.fillRect(px + 10, py + 10, 12, 12);
            ctx.fillStyle = "#8fd3ff";
            ctx.fillRect(px + 12, py + 12, 8, 8);
        } else if (code === "F") {
            ctx.fillStyle = "#f4d03f";
            ctx.fillRect(px + 8, py + 10, 4, 4);
            ctx.fillStyle = "#ff6b6b";
            ctx.fillRect(px + 20, py + 18, 4, 4);
            ctx.fillStyle = "#fff";
            ctx.fillRect(px + 14, py + 22, 4, 4);
        } else if (code === "S") {
            ctx.fillStyle = "#4d5263";
            ctx.fillRect(px, py, TILE, TILE);
            ctx.fillStyle = "#3f4454";
            ctx.fillRect(px + 1, py + 1, TILE - 2, 2);
            ctx.fillRect(px + 1, py + 1, 2, TILE - 2);
        } else if (code === "W") {
            ctx.fillStyle = "#2b2e3b";
            ctx.fillRect(px, py, TILE, TILE);
            ctx.fillStyle = "#3c4052";
            ctx.fillRect(px + 2, py + 2, 12, 10);
            ctx.fillRect(px + 18, py + 16, 12, 10);
        } else if (code === "P") {
            ctx.fillStyle = this.state.mapId === "ruins" ? "#4d5263" : "#5ba85a";
            ctx.fillRect(px, py, TILE, TILE);
            const pulse = Math.floor(this.animTick / 12) % 2 === 0;
            ctx.fillStyle = pulse ? "#52e5b7" : "#2db88c";
            ctx.fillRect(px + 4, py + 4, 24, 24);
            ctx.fillStyle = "#d4fff0";
            ctx.fillRect(px + 10, py + 10, 12, 12);
        } else if (code === "C") {
            ctx.fillStyle = this.state.mapId === "ruins" ? "#4d5263" : "#c9a875";
            ctx.fillRect(px, py, TILE, TILE);
            ctx.fillStyle = "#5a3a22";
            ctx.fillRect(px + 8, py + 20, 16, 6);
            const flick = Math.floor(this.animTick / 8) % 2 === 0;
            ctx.fillStyle = "#ff6b35";
            ctx.fillRect(px + 10, py + (flick ? 8 : 10), 12, 12);
            ctx.fillStyle = "#ffd166";
            ctx.fillRect(px + 13, py + (flick ? 12 : 14), 6, 8);
        }
    }

    drawChest(ctx, px, py, opened) {
        ctx.fillStyle = opened ? "#6b5038" : "#a86b2d";
        ctx.fillRect(px + 5, py + 10, 22, 16);
        ctx.fillStyle = opened ? "#3b2a1c" : "#f4c430";
        ctx.fillRect(px + 5, py + 14, 22, 4);
        ctx.fillRect(px + 14, py + 12, 4, 8);
    }

    drawSign(ctx, px, py, isStele) {
        if (isStele) {
            ctx.fillStyle = "#8a94a8";
            ctx.fillRect(px + 8, py + 4, 16, 24);
            ctx.fillStyle = "#52e5b7";
            ctx.fillRect(px + 11, py + 9, 10, 3);
            ctx.fillRect(px + 11, py + 15, 8, 3);
        } else {
            ctx.fillStyle = "#6e4b30";
            ctx.fillRect(px + 14, py + 18, 4, 10);
            ctx.fillStyle = "#b8844c";
            ctx.fillRect(px + 5, py + 7, 22, 12);
            ctx.fillStyle = "#54371d";
            ctx.fillRect(px + 8, py + 10, 16, 2);
            ctx.fillRect(px + 8, py + 14, 12, 2);
        }
    }

    drawPlayer(ctx, px, py, dir) {
        const bob = Math.floor(this.animTick / 16) % 2 === 0 ? 0 : 1;
        // Shadow
        ctx.fillStyle = "rgba(0,0,0,0.25)";
        ctx.fillRect(px + 8, py + 26, 16, 4);
        // Body / cloak
        ctx.fillStyle = "#1d6f42";
        ctx.fillRect(px + 8, py + 14 - bob, 16, 12);
        // Head
        ctx.fillStyle = "#f6cfa6";
        ctx.fillRect(px + 9, py + 5 - bob, 14, 10);
        // Hair
        ctx.fillStyle = "#3c2a21";
        ctx.fillRect(px + 8, py + 3 - bob, 16, 5);
        // Eyes by direction
        ctx.fillStyle = "#1b1b1b";
        if (dir === "down") {
            ctx.fillRect(px + 11, py + 10 - bob, 3, 3);
            ctx.fillRect(px + 18, py + 10 - bob, 3, 3);
        } else if (dir === "left") {
            ctx.fillRect(px + 10, py + 10 - bob, 3, 3);
        } else if (dir === "right") {
            ctx.fillRect(px + 19, py + 10 - bob, 3, 3);
        }
        // Boots
        ctx.fillStyle = "#3c2a21";
        ctx.fillRect(px + 9, py + 25, 5, 4);
        ctx.fillRect(px + 18, py + 25, 5, 4);
    }

    drawSprite(ctx, kind, px, py, scale = 1) {
        const s = scale;
        const bob = Math.floor(this.animTick / 14) % 2 === 0 ? 0 : 2 * s;
        ctx.save();
        ctx.translate(px, py);

        if (kind === "slime") {
            ctx.fillStyle = "#2ecc71";
            ctx.fillRect(6 * s, (12 + bob / s) * s, 20 * s, 14 * s);
            ctx.fillStyle = "#58e68f";
            ctx.fillRect(9 * s, (9 + bob / s) * s, 14 * s, 6 * s);
            ctx.fillStyle = "#111";
            ctx.fillRect(10 * s, (16 + bob / s) * s, 3 * s, 3 * s);
            ctx.fillRect(19 * s, (16 + bob / s) * s, 3 * s, 3 * s);
        } else if (kind === "goblin") {
            ctx.fillStyle = "#6b8e23";
            ctx.fillRect(8 * s, 5 * s, 16 * s, 10 * s);
            ctx.fillRect(4 * s, 8 * s, 4 * s, 4 * s);
            ctx.fillRect(24 * s, 8 * s, 4 * s, 4 * s);
            ctx.fillStyle = "#7b4b2a";
            ctx.fillRect(8 * s, 15 * s, 16 * s, 12 * s);
            ctx.fillStyle = "#ff4d4d";
            ctx.fillRect(11 * s, 9 * s, 3 * s, 3 * s);
            ctx.fillRect(18 * s, 9 * s, 3 * s, 3 * s);
        } else if (kind === "knight" || kind === "gargoyle") {
            ctx.fillStyle = kind === "gargoyle" ? "#6c7486" : "#4b5563";
            ctx.fillRect(7 * s, 4 * s, 18 * s, 24 * s);
            ctx.fillStyle = kind === "gargoyle" ? "#e11d48" : "#f59e0b";
            ctx.fillRect(10 * s, 10 * s, 4 * s, 3 * s);
            ctx.fillRect(18 * s, 10 * s, 4 * s, 3 * s);
        } else if (kind === "boss") {
            ctx.fillStyle = "#2e1065";
            ctx.fillRect(5 * s, 4 * s, 22 * s, 24 * s);
            ctx.fillStyle = "#6d28d9";
            ctx.fillRect(8 * s, 2 * s, 16 * s, 10 * s);
            ctx.fillStyle = "#f43f5e";
            ctx.fillRect(10 * s, 10 * s, 4 * s, 3 * s);
            ctx.fillRect(18 * s, 10 * s, 4 * s, 3 * s);
            ctx.fillStyle = "#fbbf24";
            ctx.fillRect(12 * s, 17 * s, 8 * s, 6 * s);
        } else {
            // NPCs: elder, smith, healer, traveler
            const coatMap = { elder: "#2563eb", smith: "#92400e", healer: "#059669", traveler: "#7c3aed" };
            ctx.fillStyle = coatMap[kind] || "#3b82f6";
            ctx.fillRect(8 * s, 14 * s, 16 * s, 13 * s);
            ctx.fillStyle = "#f6cfa6";
            ctx.fillRect(9 * s, 5 * s, 14 * s, 10 * s);
            ctx.fillStyle = kind === "elder" ? "#e5e7eb" : "#2d1f16";
            ctx.fillRect(8 * s, 3 * s, 16 * s, 4 * s);
            if (kind === "elder") {
                ctx.fillRect(11 * s, 13 * s, 10 * s, 4 * s);
            }
            ctx.fillStyle = "#111";
            ctx.fillRect(11 * s, 9 * s, 3 * s, 3 * s);
            ctx.fillRect(18 * s, 9 * s, 3 * s, 3 * s);
        }

        ctx.restore();
    }

    drawBattleSprite(kind) {
        const ctx = this.battleCtx;
        ctx.clearRect(0, 0, this.battleCanvas.width, this.battleCanvas.height);
        this.drawSprite(ctx, kind, 16, 12, 2.5);
    }
}
