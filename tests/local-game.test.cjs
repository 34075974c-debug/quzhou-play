const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),ts=require("typescript");
const src=path.resolve(__dirname,"../src");
const cache=new Map();
function load(file){
 if(cache.has(file))return cache.get(file);
 const text=fs.readFileSync(file+".ts","utf8");
 const js=ts.transpileModule(text,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const exports={};cache.set(file,exports);
 const local=name=>name.startsWith("@/")?load(path.resolve(src,name.slice(2))):name.startsWith(".")?load(path.resolve(path.dirname(file),name)):require(name);
 new Function("exports","require",js)(exports,local);
 return exports;
}
const {templates,campaignSchema}=load(path.join(src,"data/campaign"));
const {begin,solve,restore,project,sessionFor}=load(path.join(src,"engine/local-game"));
const {speak,choices}=load(path.join(src,"data/dialogue"));
test("旧版标准剧本保留城墙印、对白、角色和完成时间，仅迁移已知版本",()=>{
 const old=JSON.parse(load(path.join(src,"data/campaign")).previousDemoEdition);
 const demo=templates.demo;
 const state=begin(old,"ranger");
 state.dialog.guardian="给我一点提示。";
 const first=old.chapters[0];
 const partial=solve(old,state,first.key,first.answer).progress;
 const migrated=restore(demo,JSON.stringify(partial));
 assert.deepEqual({...migrated,edition:partial.edition},partial);
 assert.equal(migrated.edition,JSON.stringify(demo));
 const tower=demo.chapters[1];
 assert.equal(tower.answer.length,5);
 assert.equal(solve(demo,migrated,tower.key,old.chapters[1].answer).correct,false);
 const cleared=solve(demo,migrated,tower.key,tower.answer).progress;
 assert.equal(sessionFor(project("demo",demo,cleared),cleared).total_points,220);
 let ended=partial;
 for(const c of old.chapters.slice(1))ended=solve(old,ended,c.key,c.answer).progress;
 const recovered=restore(demo,JSON.stringify(ended));
 assert.equal(recovered.end,ended.end);
 assert.equal(sessionFor(project("demo",demo,recovered),recovered).total_points,400);
 assert.throws(()=>restore(demo,JSON.stringify({...partial,edition:JSON.stringify({...old,title:"自编"})})));
 assert.throws(()=>restore(templates.mystery,JSON.stringify(partial)));
});
for(const doc of Object.values(templates))test(doc.title+" 锁定、答错、重复领奖、恢复与结局",()=>{
 let p=begin(doc,"ranger");const [first,second]=doc.chapters;
 assert.throws(()=>solve(doc,p,second.key,second.answer));
 for(let i=0;i<2;i++)p=solve(doc,p,first.key,[]).progress;
 assert.equal(p.done.length,0);assert.match(speak(doc,0,p,choices[3]),/拆开看/);
 for(const c of doc.chapters){
   p=solve(doc,p,c.key,c.answer).progress;
   const repeat=solve(doc,p,c.key,c.answer);assert.equal(repeat.already,true);assert.deepEqual(p,repeat.progress);
   p=restore(doc,JSON.stringify(p));
 }
 assert.ok(p.end);assert.equal(sessionFor(project(doc.id,doc,p),p).total_points,400);
 assert.throws(()=>restore({...doc,version:doc.version+1},JSON.stringify(p)));
});
test("导入拒绝未知角色、缺失答案及重复关联",()=>{
 for(const prop of [{npc:"other"},{answer:["未知"]},{key:"tower-time"}]){
  const d=structuredClone(templates.demo);Object.assign(d.chapters[0],prop);assert.equal(campaignSchema.safeParse(d).success,false);
 }
});
for (const doc of Object.values(templates)) {
  test(doc.title+" 本站提示、完成交接和通关回访",()=>{
    let progress=begin(doc,"ranger");
    const activeLines=[];
    for(const [index,chapter] of doc.chapters.entries()){
      const here=speak(doc,index,progress,choices[4]);
      assert.ok(here.includes(chapter.title));
      assert.doesNotMatch(here,/下一站|在那里等你/);
      activeLines.push(here);
      progress=solve(doc,progress,chapter.key,chapter.answer).progress;
      const handoff=speak(doc,index,progress,choices[5]);
      if(index<2){
        assert.ok(handoff.includes(doc.chapters[index+1].title));
        assert.ok(handoff.includes(["白布怪","鸭怪"][index]));
      }else assert.match(handoff,/收藏手札/);
    }
    assert.equal(new Set(activeLines).size,3);
    for(const index of [0,1,2])assert.match(speak(doc,index,progress,choices[4]),/最后一页|收藏手札/);
  });
}
