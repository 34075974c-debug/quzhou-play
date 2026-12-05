import {sitePath} from "@/lib/site-path";
export type Identity = { id: string; title: string; en: string; trait: string; text: string; portrait: string };
export const roles: Identity[] = [
  { id: "scholar", title: "古城书生", en: "THE SCHOLAR", trait: "博闻 · 考据", text: "你从旧书中读到三怪的传闻。这一次，你带着折扇与手札入城，想亲眼看清字里行间的风景。", portrait: sitePath("/art/game/scholar.jpg") },
  { id: "ranger", title: "江湖侠客", en: "THE WANDERER", trait: "敏察 · 寻踪", text: "你听过许多关于古城的故事。循着檐下的灯影，你打算从一块不起眼的石砖开始追寻。", portrait: sitePath("/art/game/ranger.jpg") },
  { id: "seeker", title: "寻宝人", en: "THE SEEKER", trait: "好奇 · 勘察", text: "你最珍惜的，是人们快要忘记的东西。带上罗盘，去街巷里收集那些尚未写进手记的见闻。", portrait: sitePath("/art/game/seeker.jpg") }
];
export type Npc = { name: string; id: string; role: string; portrait: string; description: string; artDirection: string; line: string };
export const npcs: Npc[] = [
  { id: "guardian", name: "独角怪", role: "古城守护者", portrait: sitePath("/art/game/guardian.jpg"), description: "守在城门旁的引路者，熟悉街巷的每一次转弯。", artDirection: "单角向上弯曲，墨绿粗布与青铜配饰，安静而威严。", line: "初来古城？站在门前抬头看一看。檐下的光，会替你照亮第一段路。" },
  { id: "weaver", name: "白布怪", role: "谜题引导者", portrait: sitePath("/art/game/weaver.jpg"), description: "随风现身的出谜人，爱把线索藏进短短几句诗里。", artDirection: "以回环的月白色布褶组织轮廓，藏起面容，以衣袖传达动作。", line: "塔影一层叠着一层，把不同的年月也叠在了一起。你能分辨它们的先后吗？" },
  { id: "traveler", name: "鸭怪", role: "地方文化探索者", portrait: sitePath("/art/game/traveler.jpg"), description: "沿街寻香的旅伴，随身带着一册地方食记。", artDirection: "拟人鸭形与赭色行装，手提装着麻饼的竹篮。", line: "我爱听街坊讲旧故事。一桩传闻，到了不同人的嘴里，竟会生出这么多模样。" }
];
export const missions = [
  { title: "古城之门", place: "水亭门古城墙", type: "建筑观察", brief: "从城门的轮廓开始，观察砖石、门洞与重檐之间的关系。", hint: "留意门洞上方，观察石块是怎样沿着弧线排列的。", mark: [28, 67], npc: 0 },
  { title: "千年塔影", place: "天王塔", type: "时间线排序", brief: "翻开塔影手记，读懂古塔与今日重建建筑之间的时间线。", hint: "古塔的创建与现塔的重建，属于不同的历史时间。", mark: [75, 32], npc: 1 },
  { title: "三怪寻踪", place: "线上传说章节", type: "传说解谜", brief: "翻阅三位同行者的手记，寻找志怪故事里彼此呼应的线索。", hint: "这段剧情在游戏内展开，三怪的形象和对白属于游戏创作。", mark: [72, 73], npc: 2 }
];
export const badges = [
  { id: "gate", name: "古城墙徽章", en: "CITY GATE", text: "重檐与券洞被刻进铜章，留下初入古城的印记。", condition: "完成「古城之门」建筑观察任务。" },
  { id: "tower", name: "塔影徽章", en: "PAGODA SHADOW", text: "以层叠塔檐和一弯新月，收录城中遥望塔影的瞬间。", condition: "完成「千年塔影」时间线排序任务。" },
  { id: "spirits", name: "三怪徽章", en: "THREE SPIRITS", text: "独角、白绫与飞羽，汇成属于三位同行者的传说图记。", condition: "完成「三怪寻踪」传说解谜任务。" }
];

