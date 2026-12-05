import {z} from "zod";
import {type Campaign,knowledge,playerRoles,previousDemoEdition,templates} from "@/data/campaign";
import {npcs} from "@/components/game/demo";
import type {Game,Session} from "@/components/game/visitor";
export const saveKey=(id:string)=>"qu-quest:v3:save:"+id;
const state=z.object({schema:z.literal(1),edition:z.string(),role:z.string(),start:z.string(),end:z.string().nullable(),done:z.array(z.string()),errors:z.record(z.string(),z.number()),dialog:z.record(z.string(),z.string()),clues:z.array(z.string()),visited:z.array(z.string())});
export type Progress=z.infer<typeof state>;
export function begin(doc:Campaign,role:string):Progress{
 if(!playerRoles.some(r=>r.id===role))throw Error("未知的入城身份");
 return {schema:1,edition:JSON.stringify(doc),role,start:new Date().toISOString(),end:null,done:[],errors:{},dialog:{},clues:[],visited:[]};
}
export function restore(doc:Campaign,raw:string|null){
 if(!raw)return null;
 const p=state.parse(JSON.parse(raw)), edition=JSON.stringify(doc);
 if(p.edition===edition)return p;
 if(doc===templates.demo && p.edition===previousDemoEdition)return {...p,edition};
 throw Error("剧本内容已更新");
}
export function current(doc:Campaign,p:Progress){return doc.chapters.find(c=>!p.done.includes(c.key));}
export function solve(doc:Campaign,p:Progress,key:string,answer:string[]){
 const c=doc.chapters.find(c=>c.key===key);if(!c)throw Error("任务不存在");
 if(p.done.includes(key))return {progress:p,correct:true,already:true};
 if(current(doc,p)?.key!==key)throw Error("请先完成前一站");
 const correct=answer.length===c.answer.length && new Set(answer).size===answer.length && (c.type==="ordering"?answer.every((a,i)=>a===c.answer[i]):answer.every(a=>c.answer.includes(a)));
 if(!correct)return {progress:{...p,errors:{...p.errors,[key]:(p.errors[key]||0)+1}},correct,already:false};
 const done=[...p.done,key];return {progress:{...p,done,end:done.length===doc.chapters.length?new Date().toISOString():null},correct,already:false};
}
export function project(id:string,doc:Campaign,p:Progress|null):Game{
 const active=p && current(doc,p)?.key;
 return {id,version:doc.version,game:{title:doc.title,subtitle:doc.style,premise:doc.premise,opening_story:doc.opening,ending_story:doc.ending,estimated_minutes:20,final_title:"衢州古城探索者"},
 locations:doc.chapters.map((c,i)=>({id:["gate","tower","market"][i],destination_id:"shuitingmen",name:knowledge[c.source].place,description:knowledge[c.source].summary})),
 characters:doc.chapters.map(c=>{const n=npcs.find(n=>n.id===c.npc)!;return {id:n.id,key:n.id,name:n.name,role:n.role,opening_line:c.line,task_keys:[c.key]};}),
 missions:doc.chapters.map((c,i)=>({id:c.key,key:c.key,title:c.title,description:c.question,narrative:c.story,mission_type:c.type,location_id:["gate","tower","market"][i],factual_status:i===2?"folklore":doc.id==="mystery"&&i===1?"fictional":"verified",unlock_order:i+1,points:c.points,is_online_only:true,is_locked:!p?.done.includes(c.key)&&active!==c.key,is_completed:p?.done.includes(c.key)??false,question:c.question,options:c.options,hint:c.hint})),
 rewards:doc.chapters.map(c=>({id:c.key,key:c.key,name:c.badge,description:c.meaning,reward_type:"badge",source_task_key:c.key}))};
}
export function sessionFor(game:Game,p:Progress):Session{
 return {id:game.id,game_id:game.id,player_role:p.role,total_points:game.missions.reduce((n,m)=>n+(m.is_completed?m.points:0),0),completed_tasks:p.done.length,total_tasks:game.missions.length,current_task_id:game.missions.find(m=>!m.is_locked&&!m.is_completed)?.key??null,completed_at:p.end,completed_task_ids:p.done,reward_ids:p.done,game};
}
