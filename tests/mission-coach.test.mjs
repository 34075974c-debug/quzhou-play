import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile(new URL("../src/components/game/mission-coach.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
const {getMissionCoachHint} = await import("data:text/javascript;base64," + Buffer.from(compiled.outputText).toString("base64"));

const game = {
  id:"demo",
  characters:[{name:"甲",role:"城门守护者"},{name:"乙",role:"塔影记事者"},{name:"丙",role:"传说引路人"}],
};
const [late, first, middle, early] = ["2015 年复建", "南朝梁天监年间建塔", "2013 年考古", "1952 年拆除"];
const tower = {
  key:"tower-time", mission_type:"ordering", question:"根据本关提供的四张演示线索卡，将天王塔事件从早到晚排列。",
  options:[late, first, middle, early], hint:"运营发布的线索",
  get answer_key() { throw Error("only public inputs are available"); },
};
const tip = (task, selected, level, lastAttemptWrong=false) => getMissionCoachHint({game,task,selected,level,lastAttemptWrong});

test("no task details are read before unlock or after completion", () => {
  const hidden = {get question(){throw Error("question read");},get options(){throw Error("options read");},get hint(){throw Error("hint read");}};
  assert.match(tip(Object.create(hidden,{is_locked:{value:true}}),[late],3),/先完成当前任务/u);
  assert.match(tip(Object.create(hidden,{is_completed:{value:true}}),[],2),/已经记入/u);
  assert.match(tip({key:"tower-time", options:["私有内容"]},[],3),/开启这道题/u);
});

test("timeline handles no selection, skipped earlier card and an increasing partial sequence", () => {
  assert.equal(new Set([1,2,3].map(level=>tip(tower,[],level))).size,3);
  assert.match(tip(tower,[middle],2),/南朝梁天监年间.*2013/u);
  assert.match(tip(tower,[first,late],3),/第 2 张.*1952/u);
  assert.match(tip(tower,[first,early],2),/已经选过的 2 张/u);
  assert.match(tip(tower,[first,early],3),/2013.*1952/u);
  assert.equal(tip(tower,[first,first,"不在题面"],2),tip(tower,[first],2));
});

test("an inversion gets one local correction even on a full row, based on printed dates", () => {
  const mixed = [first,middle,early,late];
  assert.match(tip(tower,mixed,1),/第 2 张.*第 3 张/u);
  assert.match(tip(tower,mixed,1,true),/2013.*1952/u);
  assert.match(tip(tower,mixed,3),/2013.*撤回.*1952/u);
  assert.doesNotMatch(tip(tower,mixed,3),/2015|南朝/u);
  assert.match(tip(tower,[first,early,middle,late],3),/提交时间线/u);
  const altered = {key:tower.key, mission_type:tower.mission_type, question:tower.question, options:[first,"2038 年续写","2021 年重访","2003 年整理"]};
  assert.match(tip(altered,[first,altered.options[1],altered.options[2]],2),/2038.*2021/u);
});

test("architecture feedback responds to the visible object the player picked", () => {
  const gate = {key:"ancient-wall", mission_type:"single_choice",question:"观察游戏里的水亭门模型，哪一组构件可以同时看到？", options:["门洞与屋檐","钢架吊桥","玻璃与旋转门"]};
  assert.equal(new Set([1,2,3].map(level=>tip(gate,[],level))).size,3);
  assert.match(tip(gate,[gate.options[1]],1,true),/钢架吊桥.*桥面/u);
  assert.match(tip(gate,[gate.options[2]],2),/玻璃与旋转门.*现代门窗/u);
  assert.match(tip(gate,[gate.options[0]],2),/两个构件/u);
});

test("companions are taken from the public roster and handle wrong, missed, and all selections", () => {
  const task = {key:"three-spirits",mission_type:"multiple_choice",question:"本作借民间传说创作的三位引路人有哪些？",options:["丙","甲","路灯","乙"]};
  assert.equal(new Set([1,2,3].map(level=>tip(task,[],level))).size,3);
  assert.match(tip(task,["甲","丙"],2),/塔影记事者/u);
  assert.match(tip(task,task.options,3),/路灯.*撤回/u);
  assert.match(tip(task,["路灯"],1,true),/路灯.*同行者名册/u);
  assert.match(tip(task,["乙","丙","甲"],3),/可以提交/u);
});

test("other games, changed questions, ambiguous dates, and all generic question types use published guidance", () => {
  const baseline = {key:tower.key,mission_type:tower.mission_type,options:tower.options,question:tower.question,hint:tower.hint};
  assert.equal(getMissionCoachHint({game:{...game,id:"another-game"},task:baseline}),baseline.hint);
  assert.equal(tip({...baseline,question:"谁先到达终点？"},[],1),baseline.hint);
  assert.equal(tip({...baseline,options:[first,early,"1952 年补写",late]},[],1),baseline.hint);
  for (const type of ["single_choice","multiple_choice","short_answer","ordering"]) {
    const custom = {key:"custom",mission_type:type,options:["甲","乙"],question:"根据线索作答",hint:"馆藏条目提供了记录。"};
    const levels = [1,2,3].map(level=>tip(custom,["甲"],level));
    assert.equal(new Set(levels).size,3);
    assert.ok(levels.every(text=>text.includes(custom.hint)));
    assert.notEqual(tip(custom,["甲"],1,true),levels[0]);
    assert.equal(new Set([1,2,3].map(level=>tip({...custom,hint:""},[],level))).size,3);
  }
});
