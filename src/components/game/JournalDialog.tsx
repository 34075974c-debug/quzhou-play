"use client";
import {useState} from "react";
import {QuestLink as Link} from "@/components/ui/QuestNavigation";
import {ArrowUpRight,ScrollText} from "lucide-react";
import Dialog from "@/components/ui/Dialog";
import NpcChat from "./NpcChat";
import {PlaceIntroduction,placeForMission} from "./ScenicGuide";
import {useVisitor} from "./VisitorContext";
import {missionType} from "./visitor";
export type PanelKind = "missions" | "npc" | null;
export default function JournalDialog({kind,initial,close,currentSelection}:{kind:Exclude<PanelKind,null>;initial:number;close:()=>void;currentSelection?:string[]}) {
  const {game,base,session}=useVisitor(), isNpc=kind==="npc";
  const items=isNpc ? game.characters.map(n=>n.name) : game.missions.map(m=>m.title);
  const [id,select]=useState(Math.max(0,Math.min(initial,items.length-1)));
  const task=game.missions[id], npc=game.characters[id];
  const place=!isNpc && task ? placeForMission(game,task) : undefined;
  return <Dialog label={isNpc?"FIELD COMPANIONS":"MISSION JOURNAL"} title={isNpc?"同行者手记":"任务手札"} onClose={close}>
    <div className="journal-tabs">{items.map((title,i)=><button key={i} aria-pressed={id===i} onClick={()=>select(i)}>{title}</button>)}</div>
    {isNpc && npc && <NpcChat key={npc.id} npc={npc} currentSelection={currentSelection}/>}
    {!isNpc && task && place && <div className="journal-mission">
      <PlaceIntroduction nested name={place.name} summary={place.summary}/>
      <small><ScrollText size={13}/>{missionType[task.mission_type]}{!place.summary && " · "+place.name}</small><h3>{task.title}</h3>
      {session && <p className="journal-hint">{task.is_completed?"已完成":task.is_locked?"等待前置任务":"已解锁"}</p>}
      <Link onClick={close} className="game-inline" href={base+"/task/"+encodeURIComponent(task.id)}>在图上查看<ArrowUpRight size={15}/></Link></div>}
    {!items.length && <p>当前游戏尚未配置{isNpc?"同行者":"任务"}。</p>}
  </Dialog>;
}
