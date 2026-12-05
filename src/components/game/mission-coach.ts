import type { Game, Mission } from "./visitor";

type CoachGame = Pick<Game, "id" | "characters">;
type CoachTask = Pick<Mission, "key" | "mission_type" | "question" | "options" | "hint" | "is_locked" | "is_completed">;
type CoachInput = {
  game: CoachGame;
  task: CoachTask;
  selected?: readonly string[];
  lastAttemptWrong?: boolean;
  level?: number;
};

function wallHint(picked: string | undefined, level: number) {
  if (!picked) {
    if (level === 1) return "从屋顶一路看到墙脚。能在画面里各找到一处建筑细节吗？";
    if (level === 2) return "先数数头顶伸出来的檐，再描一遍入口上沿的弧线。哪张卡同时说到了这两个位置？";
    return "用两次观察筛选选项。先留下能说明屋顶轮廓的描述，再看它提到的入口能否在墙上找到。";
  }
  if (/玻璃|旋转/u.test(picked)) {
    if (level === 1) return "看看你选的这项。沿入口找一找，画面中有什么构件能让门扇旋转？";
    if (level === 2) return "你选的「" + picked + "」提到了现代门窗。看看门洞上沿，一块块材料怎样围出了弧形？";
    return "把视线从门洞的弧顶移到层层挑出的檐下，再点一次同时符合这两处观察的选项。";
  }
  if (/吊桥|钢架/u.test(picked)) {
    if (level === 1) return "你选的这项带有桥。先看看画面里，人是从什么地方穿过城墙的？";
    if (level === 2) return "「" + picked + "」需要桥面和承重构件。把这些轮廓跟城墙下可以直接穿过的入口相比较。";
    return "顺着拱起的入口往上看，找到第二处屋檐轮廓。选另一项时，把这两处证据都用上。";
  }
  if (level === 1) return "带着你选的这一项再看一遍。能分别指给我屋顶和入口的位置吗？";
  if (level === 2) return "把「" + picked + "」拆成两个构件，在门洞附近找一个，在屋顶找另一个。";
  return "核对入口上沿的曲线，再核对屋顶的层次。两处细节都对得上，就提交让守门人看一看。";
}

type DateCard = { text: string; period: string; year: number };

// Read the period printed on the visitor's card. Never use its position in the
// published options array as an ordering rule.
function printedDate(text: string): DateCard | undefined {
  const modern = /^\s*(\d{4}\s*年)/u.exec(text);
  if (modern) return { text, period: modern[1], year: Number.parseInt(modern[1], 10) };
  const dynasty = /^\s*(南朝梁天监年间)/u.exec(text);
  if (dynasty) return { text, period: dynasty[1], year: -Infinity };
}

function towerHint(cards: DateCard[], chosen: string[], level: number) {
  const row = chosen.map(text => cards.find(card => card.text === text)!);
  if (!row.length) {
    if (level === 1) return "先挑起点。四张卡里，有一张用朝代来记时，另外几张把年份直接写了出来。";
    if (level === 2) return "把带朝代的卡和带四位数年份的卡分开。题目要从早到晚，哪一组应该先出现？";
    return "先点写有朝代的那张卡。读剩下几张卡上的数字，把年份最小的一张接在后面。";
  }
  const reversed = row.findIndex((card, i) => i > 0 && row[i - 1].year > card.year);
  if (reversed > 0) {
    const left = row[reversed - 1], right = row[reversed];
    if (level === 1) return `从第 ${reversed} 张读到第 ${reversed + 1} 张，时间是在往前走，还是往回走？先只比这两张。`;
    if (level === 2) return `你把「${left.period}」放在了「${right.period}」前面。把这两个时段单独念一遍，哪一个更早？`;
    return `先点一下「${left.period}」撤回这张较晚的卡，让「${right.period}」往前移。继续比较相邻的卡，再把撤下的卡接回队列。`;
  }
  const remaining = cards.filter(card => !chosen.includes(card.text)).sort((a, b) => a.year - b.year);
  const next = remaining[0];
  if (next && next.year < row[row.length - 1].year) {
    const at = row.findIndex(card => card.year > next.year);
    if (level === 1) return `现在第 ${at + 1} 张写着「${row[at].period}」。先别往后接，未选的卡里还有比它更早的吗？`;
    if (level === 2) return `「${next.period}」还在桌上。把它跟已排在第 ${at + 1} 位的「${row[at].period}」相比，它该在这张卡前面还是后面？`;
    return `先把第 ${at + 1} 张及之后的卡点回桌面，给较早的「${next.period}」留出位置，再从剩余卡中继续挑。`;
  }
  if (remaining.length) {
    const last = row[row.length - 1];
    if (level === 1) return `你已排到「${last.period}」。现在看桌上的 ${remaining.length} 张卡，哪个时期紧接着它？`;
    if (level === 2) return `保留已经选过的 ${row.length} 张，从「${last.period}」往后看。在未选卡里比较年份，挑最早的一张继续。`;
    return `再看「${next.period}」这张。它是桌上剩下的卡中最早的一张，可以把它接在「${last.period}」后面。`;
  }
  if (level === 1) return "卡都排好了。从左向右读一遍日期，每迈一步，时间都变晚了吗？";
  if (level === 2) return `用两端做一次检查。第一张是「${row[0].period}」，末张是「${row[row.length - 1].period}」。再比较中间相邻的两张。`;
  return "从第一张到最后一张，卡面上的时间都在往后走。现在可以提交时间线。";
}

function spiritsHint(game: CoachGame, options: string[], chosen: string[], level: number) {
  const companions = game.characters.filter(npc => options.includes(npc.name));
  if (new Set(companions.map(npc => npc.name)).size !== 3) return;
  const extra = chosen.find(name => !companions.some(npc => npc.name === name));
  const missing = companions.find(npc => !chosen.includes(npc.name));
  if (extra) {
    if (level === 1) return `再想想「${extra}」。手记里哪一页记着它跟你说过的话？`;
    if (level === 2) return `把「${extra}」跟同行者名册对一遍。这一关问的是谁曾经引路，要给每个勾选的名字找到相应的人物页。`;
    return `名册中找不到叫「${extra}」的同行者。再点它一次就能撤回，然后逐页检查有没有漏选的人。`;
  }
  if (missing) {
    if (level === 1 && !chosen.length) return "回想这一路是谁迎接了你、谁陪你整理塔影。把人物手记里的名字与选项相对照。";
    if (level === 1) return `你已经记下 ${chosen.length} 位。继续翻手记，看看还有谁的名字没有勾上。`;
    if (level === 2) return `翻到「${missing.role}」的人物页，把页首的名字和未选的选项比一比。`;
    return `有位同行者的身份是「${missing.role}」。在剩下的选项中补上人物页上的名字，保留已勾选的同行者。`;
  }
  if (level === 1) return "把勾选的人物跟同行者手记逐页核对。每页都能对应到一个名字吗？";
  if (level === 2) return `你勾选了 ${chosen.length} 位。试着为每个名字回想一句开场白，再检查有没有把街景里的物件也算进来。`;
  return "你选的名字都能在同行者名册里找到，名册也已经翻完了。现在可以提交。";
}

function publishedHint(task: CoachTask, chosen: string[], level: number, wrong: boolean) {
  const count = chosen.length, total = task.options?.length ?? 0;
  const hint = task.hint?.trim();
  if (level === 1) {
    const first: Record<string, string> = {
      ordering: "先看题干要求按什么顺序排，再找能确定的起点。",
      multiple_choice: "先找题干里的筛选条件。符合条件的选项可能有好几项。",
      short_answer: "先想一想，题干要你写的是哪个名字、现象或细节？",
      single_choice: "先圈出题干最重要的条件。几个选项中，只需选一个。",
    };
    return hint || (Object.hasOwn(first, task.mission_type) ? first[task.mission_type] : "从题干里找一条可以观察或对照的线索。");
  }
  let action: string;
  if (level === 3) {
    const next: Record<string, string> = {
      ordering: count
        ? `单看排在首位的「${chosen[0]}」。哪条线索让它排在其他卡前面？从最先需要调整的位置起撤回，再把其余卡逐张接回。`
        : "从选项中挑两张。先确定这两张的相对顺序，再把其他卡放到它们之前、之间或之后。",
      multiple_choice: "从最不确定的一项开始。读出选择或跳过它的理由，再检查下一项。点一下可以勾选，再点一下可以撤回。",
      short_answer: "把题干的要求拆成几个词，在回答中逐个对照。若题目问名称，留意用字。若问细节，把观察到的特征写清楚。",
      single_choice: "挑出最难区分的两项，找出它们不同的那一处细节。回到线索核对这处差别，再选要提交的一项。",
    };
    action = Object.hasOwn(next, task.mission_type) ? next[task.mission_type] : "把最拿不准的一处与题干对照，调整后再提交。";
  } else switch (task.mission_type) {
    case "ordering":
      action = count ? `从当前第 1 张开始，两张两张地比较题目要求的顺序。已排 ${count} 张，共 ${total} 张。点一下已排的卡可以撤回。` : "先找一张适合作为起点的卡。接着按题目要求的次序点选，全部排好后再提交。";
      break;
    case "multiple_choice":
      action = count ? `你勾选了 ${count} 项。为每一项在题干或线索里找一条依据，再检查未选项有没有遗漏。再点一次可取消选择。` : "这道题可以选多项。逐项对照题干，把能找到依据的选项勾起来。";
      break;
    case "short_answer":
      action = count ? "读一遍刚写下的回答。题干问到的对象和细节，在你的回答里都能找到吗？" : "在输入框里先写下你观察到的关键词，再按题目要求补充回答。";
      break;
    case "single_choice":
      action = count ? `你正考虑「${chosen[0]}」。把它与另一项分别代入题干，看看哪项更符合线索。点另一项就能更换。` : "这道题只选一项。找出题干描述的对象，再逐项核对它的细节。";
      break;
    default:
      action = "回到题干，找出要观察的对象，再对照本关线索作答。";
  }
  return (wrong ? "上次核对后，可以换个角度。 " : "") + (hint ? hint + " " : "") + action;
}

export function getMissionCoachHint({game, task, selected = [], lastAttemptWrong = false, level = 1}: CoachInput): string {
  if (task.is_locked) return "先完成当前任务，等这一页手记打开后，我再陪你一起看。";
  if (task.is_completed) return "这一关已经记入你的手记。可以继续出发了。";
  if (!task.question?.trim()) return "开启这道题后，我可以陪你看题目里的线索。";
  const depth = level >= 3 ? 3 : level >= 2 || lastAttemptWrong ? 2 : 1;
  const options = task.options ?? [];
  const chosen = task.mission_type === "short_answer" ? selected.filter(s => s.trim()) : [...new Set(selected.filter(s => options.includes(s)))];
  // Match the public question as well as the key. An operator may reuse a key
  // in a later version while changing what visitors are being asked to find.
  if (game.id === "demo") {
    if (task.key === "ancient-wall" && task.mission_type === "single_choice" && task.question === "观察游戏里的水亭门模型，哪一组构件可以同时看到？") {
      if (options.some(s => s.includes("屋檐")) && options.some(s => s.includes("门洞"))) return wallHint(chosen[0], depth);
    }
    if (task.key === "tower-time" && task.mission_type === "ordering" && task.question === "根据本关提供的四张演示线索卡，将天王塔事件从早到晚排列。") {
      const cards = options.map(printedDate).filter((card): card is DateCard => !!card);
      if (cards.length === 4 && options.length === 4 && cards.some(card => card.year === -Infinity) && new Set(cards.map(card => card.year)).size === 4) return towerHint(cards, chosen, depth);
    }
    if (task.key === "three-spirits" && task.mission_type === "multiple_choice" && task.question === "本作借民间传说创作的三位引路人有哪些？") {
      const tip = spiritsHint(game, options, chosen, depth);
      if (tip) return tip;
    }
  }
  return publishedHint(task, chosen, depth, lastAttemptWrong);
}
