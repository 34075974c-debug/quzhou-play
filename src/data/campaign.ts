import {z} from "zod";
import {roles,npcs,badges} from "@/components/game/demo";
import {shuitingmenGuides} from "@/lib/shuitingmen-guide";
const keys=["ancient-wall","tower-time","three-spirits"] as const;
const text=z.string().trim().min(1).max(3000);
const chapter=z.object({key:z.enum(keys),title:text,story:text,npc:z.enum(["guardian","weaver","traveler"]),line:text,hint:text,question:text,options:z.array(text).min(2).max(10),answer:z.array(text).min(1),type:z.enum(["single_choice","ordering","multiple_choice"]),points:z.number().int().min(0).max(1000),badge:text,meaning:text,source:z.enum(keys)});
export const campaignSchema=z.object({id:z.enum(["demo","mystery"]),version:z.number().int().positive(),destination:z.literal("shuitingmen").default("shuitingmen"),player_roles:z.tuple([z.literal("scholar"),z.literal("ranger"),z.literal("seeker")]).default(["scholar","ranger","seeker"]),side_quests:z.array(z.object({key:text,title:text,unlocks_after:z.enum(keys)})).max(0,"此版本开放三章主线").default([]),title:text,style:text,premise:text,opening:text,ending:text,chapters:z.array(chapter).length(3)}).superRefine((doc,ctx)=>{
 doc.chapters.forEach((c,i)=>{
 const options=new Set(c.options),answers=new Set(c.answer);
 if(c.key!==keys[i] || c.source!==keys[i] || c.npc!==npcs[i].id || options.size!==c.options.length || answers.size!==c.answer.length || c.answer.some(a=>!options.has(a)) || (c.type==="ordering" && answers.size!==options.size) || (c.type==="single_choice" && answers.size!==1) || (c.type==="multiple_choice" && answers.size<2))
 ctx.addIssue({code:"custom",path:["chapters",i],message:"请检查关卡关联、选项与答案数量"});
 });
});
export type Campaign=z.infer<typeof campaignSchema>;
export const knowledge=shuitingmenGuides;
export const playerRoles=roles;
export const records=[
 ...keys.map(key=>({id:key,title:knowledge[key].title,content:knowledge[key].intro.split("\n\n街坊也讲")[0],sources:knowledge[key].sources,category:"景区导览",status:"VERIFIED" as const})),
 {id:"folk",title:"衢州三怪",content:"独角怪、白布怪、鸭怪是地方传说中的形象。",sources:knowledge["three-spirits"].sources.slice(0,1),category:"民间故事",status:"FOLKLORE" as const},
 {id:"journal",title:"记录员的手札",content:"手札、调查次序、人物对白与三枚印记为本作原创。",sources:[],category:"原创剧本",status:"FICTIONAL" as const},
 {id:"unknown",title:"未核实的守门人姓名",content:"现有材料无法确认。",sources:[],category:"待考",status:"PENDING" as const}
];
const tower=["1952 年 旧塔拆除","2013 年 考古队清理旧塔塔基","2015 年 项目表所列建设年限止于这一年","2016 年 1 月 15 日复建工程竣工"];
const stories=["独角怪将手札递给你。墙脚一道淡淡的水痕，把你的目光引向门洞。","白布怪在塔影里展开四页纸。墨迹有深有浅，一页记下遗址，一页写着工程日期。","鸭怪敲了敲篮沿。城墙印与塔影印并排落下，最后一页留给了街巷里的传说。"];
const hints=["试着沿水流从江边看进城内。门洞低于垛口，平日又得容人通行。","拆除、发掘、建设年限的终点、正式竣工，各是一件事。先找旧塔消失的那张。","传说常把钟声、庙里的形象和桥的模样讲得像活物。三位同行者的言行属于本作演绎。"];
const obs=knowledge["ancient-wall"].observation;
const common=keys.map((key,i)=>({key,title:["古城之门","千年塔影","三怪寻踪"][i],story:stories[i],npc:npcs[i].id,line:npcs[i].line,hint:hints[i],question:[obs.question,"按事件发生先后，为四张纸页编号。","把属于衢州三怪传说的三个形象印入手札。"][i],options:[obs.options,[tower[2],tower[0],tower[3],tower[1]],["独角怪","白布怪","石狮","鸭怪"]][i],answer:[[obs.options[obs.correctIndex]],tower,["独角怪","白布怪","鸭怪"]][i],type:["single_choice","ordering","multiple_choice"][i],points:[100,120,180][i],badge:badges[i].name,meaning:badges[i].text,source:key}));
const demo=campaignSchema.parse({id:"demo",version:3,title:"衢州古城：三怪寻踪",style:"东方志怪探索",premise:"入夜前，替三位引路人补全一册遗失印记的古城手札。",opening:"记录员在卷首写下：循江入城，先听砖石说话。",ending:"最后一枚印落在纸上，三位同行者隐入街巷。你合上手札，江上灯火恰好映出城门的轮廓。",chapters:common});
const mystery=campaignSchema.parse({...demo,id:"mystery",title:"古城秘闻：失落的记忆",style:"历史文化推理",premise:"一份匿名送回的地方档案混入了后人的批注。沿三站核对证词，找回散页的来处。",opening:"档案袋里夹着一张船票，背面写着：先查货物入城的方向。",ending:"你把见闻、考古记录和民间故事分别归档。失去署名的卷宗终于有了来处，最后一行留作你的签名。",chapters:common.map((c,i)=>({...c,title:["江岸来函","塔基疑卷","辨读街谈"][i],line:["船靠岸时，我在门内听见了卸货声。沿这条路替我查证。","证物会说话。砖墙有几个转角，和工程何时竣工，是两条线索。","嘿，别把我写进人物志！先看看哪些条目该归入传说卷。"][i],story:["缺页档案只留下码头和店铺两处地名。","袋中的纸签写着三道调查手续，却被誊错了次序。","把口述传说与带出处的工程记载分装进卷宗。"][i],question:["哪条路线符合旧时商货进城的方向？","按照卷首指令：先现场记录，再对照史料，最后归档。请复原调查次序。","哪两条应放入民间传说卷？"][i],hint:["商船在门外靠岸，商铺在门内。","看纸签的动词：观察先于比对，比对先于归档。","工程日期与塔基记录可查；会走动的怪物属于街谈。"][i],options:[knowledge["three-spirits"].observation.options,["归档调查结论","画出塔基轮廓","比对考古记录"],["钟楼独角怪的故事","旧塔塔基有六面","鸭怪的街巷传闻","复建工程竣工记录"]][i],answer:[[knowledge["three-spirits"].observation.options[0]],["画出塔基轮廓","比对考古记录","归档调查结论"],["钟楼独角怪的故事","鸭怪的街巷传闻"]][i]}))});
// Exact serialized edition used in Phase 02.2 saves.
export const previousDemoEdition=JSON.stringify(demo);
const pilotTower=[
 "南朝梁天监年间 据地方文献记载始建",
 tower[0],tower[1],
 "2015 年 项目表所列建设年限（2013—2015 年）止于这一年",
 tower[3],
];
const pilotDemo=campaignSchema.parse({...demo,version:4,chapters:demo.chapters.map(chapter=>
 chapter.key==="tower-time" ? {...chapter,
  story:"白布怪铺开五张时间签，一张写着朝代，一张夹着考古笔记。最后两张分别抄自项目表和竣工记录。",
  hint:"从古塔始建排起。建设年限跨了三年，请将这张签按止年排列，再找正式竣工日。",
  question:"从始建到竣工，依次点选五张时间签。跨年的项目表按建设年限的止年排列。",
  options:[pilotTower[3],pilotTower[1],pilotTower[4],pilotTower[0],pilotTower[2]],answer:pilotTower
 } : chapter)});
export const templates={demo:pilotDemo,mystery};
export const draftKey="qu-quest:studio:draft";
export function loadCampaign(id:string):Campaign {
 if(id==="preview"){const raw=localStorage.getItem("qu-quest:studio:preview");if(!raw)throw Error("请先在剧本工作台创建预览。");return campaignSchema.parse(JSON.parse(raw));}
 return id==="mystery"?mystery:pilotDemo;
}
