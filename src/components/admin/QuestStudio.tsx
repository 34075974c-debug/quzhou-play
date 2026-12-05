"use client";
import {useEffect,useState} from "react";
import {QuestLink as Link} from "@/components/ui/QuestNavigation";
import StudioReadingPreview from "./StudioReadingPreview";
import {templates,campaignSchema,draftKey,records,type Campaign} from "@/data/campaign";
import {npcs} from "@/components/game/demo";
import "./quest-studio.css";
export default function QuestStudio(){
 const [d,set]=useState<Campaign>(templates.demo),[i,select]=useState(0),[msg,say]=useState(""),[mode,mark]=useState("默认剧本");
 useEffect(()=>{const frame=requestAnimationFrame(()=>{try{const raw=localStorage.getItem(draftKey);if(raw){set(campaignSchema.parse(JSON.parse(raw)));mark("本地草稿");}}catch{say("已保存的草稿无法读取，可导入备份。");}});return ()=>cancelAnimationFrame(frame);},[]);
 const c=d.chapters[i];
 function change(next:Campaign){set(next);mark("未保存编辑");say("");}
 function chapter(p:Partial<typeof c>){change({...d,chapters:d.chapters.map((x,j)=>j===i?{...x,...p}:x)});}
 function save(action:"draft"|"preview"|"export"){
 try{const valid=campaignSchema.parse(d),json=JSON.stringify(valid,null,2);
 if(action==="export"){const url=URL.createObjectURL(new Blob([json],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=d.id+"-quest.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
 else {localStorage.setItem(draftKey,json);if(action==="preview"){localStorage.setItem("qu-quest:studio:preview",json);}mark(action==="preview"?"当前预览":"本地草稿");}
 say(action==="export"?"剧本已导出":action==="preview"?"预览已就绪，可以进入游客端。":"草稿已保存到此浏览器。");return true;}catch{say("未能保存。请检查文字、唯一选项、答案关联和积分，或检查浏览器存储空间。");return false;}}
 function field(label:string,value:string,fn:(s:string)=>void){return <label>{label}<textarea rows={value.length>55?3:2} value={value} onChange={e=>fn(e.target.value)}/></label>;}
 return <main className="qs" data-quest-route="/admin"><header><Link href="/play/demo">衢境 / QU QUEST</Link><Link href="/admin/pilot/">实景试点工作台</Link><span>Quest Studio</span></header><div className="qs-title"><small>QUEST STUDIO</small><h1>文旅剧本工作台</h1></div><div className="qs-grid"><aside><h2>剧本模板</h2>{Object.values(templates).map(t=><button key={t.id} aria-pressed={t.id===d.id} onClick={()=>{if(mode==="未保存编辑"&&!confirm("放弃未保存的修改，切换模板？"))return;set(t);select(0);mark("默认剧本");say("");}}>{t.title}<small>{t.style}</small></button>)}<h2>景区资料</h2>{records.map(g=><details key={g.id}><summary>{g.title}</summary><small>{g.status} · {g.category}</small><p>{g.content}</p>{g.sources.map(s=><a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.publisher} ↗ </a>)}</details>)}</aside>
 <section><small>{mode}</small><h2>故事与关卡</h2>{field("游戏标题",d.title,title=>change({...d,title}))}{field("故事背景",d.premise,premise=>change({...d,premise}))}{field("开场剧情",d.opening,opening=>change({...d,opening}))}
 <nav>{d.chapters.map((m,j)=><button key={m.key} aria-pressed={i===j} onClick={()=>select(j)}>{m.title}</button>)}</nav>
 {field("任务名称",c.title,title=>chapter({title}))}{field("任务剧情",c.story,story=>chapter({story}))}{field(npcs[i].name+"对白",c.line,line=>chapter({line}))}{field("任务线索",c.hint,hint=>chapter({hint}))}{field("任务题目",c.question,question=>chapter({question}))}{field("选项（每行一项）",c.options.join("\n"),s=>chapter({options:s.split("\n")}))}{field("答案（每行一项，排序题按顺序）",c.answer.join("\n"),s=>chapter({answer:s.split("\n")}))}
 <label>任务积分<input type="number" min="0" max="1000" value={c.points} onChange={e=>chapter({points:Number(e.target.value)})}/></label>{field("徽章名称",c.badge,badge=>chapter({badge}))}{field("徽章含义",c.meaning,meaning=>chapter({meaning}))}{field("游戏结局",d.ending,ending=>change({...d,ending}))}
 <div className="qs-actions"><button onClick={()=>save("draft")}>保存本地草稿</button><button onClick={()=>save("export")}>导出游戏 JSON</button><label>导入游戏 JSON<input type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];e.target.value="";if(!file)return;try{if(file.size>200000)throw Error();change(campaignSchema.parse(JSON.parse(await file.text())));select(0);say("已载入剧本，可保存草稿。");}catch{say("导入失败，请核对文件格式、角色和答案关联。");}}}/></label><button onClick={()=>{if(confirm("恢复所选模板并覆盖本地草稿？")){const original=templates[d.id];localStorage.setItem(draftKey,JSON.stringify(original));set(original);mark("默认剧本");say("已恢复默认模板。");}}}>恢复默认模板</button></div></section>
 <aside className="qs-preview"><h2>游客端预览</h2><StudioReadingPreview draft={d} index={i}/><div className="qs-preview-actions"><button className="primary" onClick={()=>save("preview")}>创建探索剧本</button><Link href="/play/preview/" onClick={e=>{if(!save("preview"))e.preventDefault();}}>打开完整游客体验 ↗</Link></div><p role="status">{msg}</p></aside></div></main>;
}