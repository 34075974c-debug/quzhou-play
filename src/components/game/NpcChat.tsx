"use client";
import {useEffect,useState} from "react";
import Image from "next/image";
import {QuestLink as Link} from "@/components/ui/QuestNavigation";
import {choices,speak} from "@/data/dialogue";
import {useVisitor} from "./VisitorContext";
import {portrait,type Character} from "./visitor";
function Line({text}:{text:string}){
 const [count,setCount]=useState(0);
 useEffect(()=>{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const timer=setInterval(()=>setCount(n=>{if(n+2>=text.length)clearInterval(timer);return n+2;}),28);
 return ()=>clearInterval(timer);},[text]);
 return <button className="story-line" aria-label={text} onClick={()=>setCount(text.length)}><span aria-hidden="true">{count>=text.length?text:text.slice(0,count)}</span><span className="reduced-line">{text}</span></button>;
}
export default function NpcChat({npc}:{npc:Character;currentSelection?:string[]}){
 const {doc,game,session,progress,note,base}=useVisitor(),index=game.characters.findIndex(n=>n.id===npc.id),c=doc.chapters[index];
 const locked=!progress||game.missions[index].is_locked, selected=progress?.dialog[c.key]??"";
 const complete=progress?.done.includes(c.key),next=game.missions.find(m=>m.key===session?.current_task_id);
 const target=complete?(next?base+"/task/"+next.key:base+"/collection"):base+"/task/"+c.key;
 const action=complete?(next?"前往「"+next.title+"」":"查看最终收藏手札"):selected===choices[5]?"接受任务，翻开手札":"翻开这一站的手札";
 const line=progress?speak(doc,index,progress,selected):"在城门选定身份，再来这里与我相见。";
 return <article className="story-stage"><div className="story-art"><Image src={portrait(game,npc)} alt={npc.name+"立绘"} fill sizes="(max-width:650px) 80vw, 320px"/></div><div className="story-script"><small>{npc.role} · 传说演绎</small><h3>{npc.name}</h3><Line key={line} text={line}/>
 {!locked&&<div className="story-choices">{choices.map(s=><button key={s} aria-pressed={s===selected} onClick={()=>note(c.key,s)}>{s}</button>)}</div>}
 {session&&!locked&&<Link className="game-inline" href={target}>{action} ↗</Link>}</div></article>;
}