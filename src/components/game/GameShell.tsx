"use client";
import {QuestLink as Link} from "@/components/ui/QuestNavigation";
import Image from "next/image";
import {ChevronLeft, Map, ScrollText, BriefcaseBusiness, MessagesSquare, Compass} from "lucide-react";
import Brand from "@/components/ui/Brand";
import {roles} from "./demo";
import {useVisitor} from "./VisitorContext";
import "./game.css";

export function GameHeader({section}:{section:string}) {
  const {base,game}=useVisitor();
  return <header className="game-top"><Brand href={base}/><div className="game-top-right"><span>{game.game.title} <b>/</b> {section}</span><span className="game-demo-tag">数字体验模式</span></div></header>;
}
export function SectionTitle({en,title,description}:{en:string;title:string;description?:string}) {
  return <div className="game-title"><span className="game-kicker"><i/>{en}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>;
}
export function BackLink({href,label}:{href:string;label:string}) {
  return <Link className="game-back" href={href}><ChevronLeft size={15}/>{label}</Link>;
}
export function PlayerBar() {
  const {session,base}=useVisitor();
  if (!session) return <Link className="game-cta" href={base+"/character"}>选择入城身份</Link>;
  const role=roles.find(r=>r.id===session.player_role) ?? roles[0];
  return <div className="game-player"><div className="game-avatar"><Image src={role.portrait} width={60} height={90} alt=""/></div><div><small>探索者</small><strong>{role.title} <em>{session.total_points} 积分</em></strong></div><div className="game-progress"><small><Compass size={12}/>探索进度</small><strong>{session.completed_tasks} <em>/ {session.total_tasks}</em></strong></div></div>;
}
export function GameNav({current,onMission,onNpc}:{current:"explore"|"collection";onMission:()=>void;onNpc:()=>void}) {
  const {base}=useVisitor();
  return <nav className="game-nav" aria-label="游戏导航"><Link aria-current={current==="explore"?"page":undefined} href={base+"/explore"}><Map/>探索</Link><button onClick={onMission}><ScrollText/>任务</button><Link aria-current={current==="collection"?"page":undefined} href={base+"/collection"}><BriefcaseBusiness/>背包</Link><button onClick={onNpc}><MessagesSquare/>NPC</button></nav>;
}

