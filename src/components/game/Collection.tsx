"use client";
import {useState} from "react";
import {QuestLink as Link} from "@/components/ui/QuestNavigation";
import {ArrowUpRight,BadgeCheck,LockKeyhole} from "lucide-react";
import Dialog from "@/components/ui/Dialog";
import {GameHeader,GameNav,SectionTitle} from "./GameShell";
import JournalDialog,{type PanelKind} from "./JournalDialog";
import Medallion from "./Medallion";
import Ending from "./Ending";
import {useVisitor} from "./VisitorContext";
import type {Reward} from "./visitor";

function BadgeState({owned}:{owned:boolean}) {
  return owned ? <><BadgeCheck size={15}/>已获得</> : <><LockKeyhole size={14}/>未解锁</>;
}
export default function Collection() {
  const {game,session,base,reset,progress}=useVisitor(),[selected,select]=useState<string|null>(null),[panel,open]=useState<PanelKind>(null);
  const badges=game.rewards.filter(r=>r.reward_type==="badge");
  const owned=(r:Reward)=>!!session?.reward_ids.includes(r.id);
  const selectedBadge=badges.find(r=>r.id===selected);
  const others=game.rewards.filter(r=>r.reward_type!=="badge" && owned(r));
  function medal(r:Reward){return ["gate","tower","spirits"][Math.max(0,badges.indexOf(r))%3];}
  function source(r:Reward){return game.missions.find(m=>m.key===r.source_task_key);}
  return <div data-quest-route={base+"/collection"} className="game-screen game-collection"><GameHeader section="徽章收藏"/><main className="game-frame game-inner">
    <div className="game-heading-row"><SectionTitle en="EXPLORER'S COLLECTION" title="徽章收藏册" description={session?"每一枚印记，都藏着古城的一段故事。":"选择入城身份后，即可积累探索印记。"}/><div className="game-tally"><b>{session?badges.filter(owned).length:"—"} <em>/ {badges.length}</em></b><small>已收录徽章</small></div></div>
    {session?<p className="quest-summary">{session.total_points} 积分 · 已完成 {session.completed_tasks}/{session.total_tasks} 项任务</p>:<Link className="game-inline" href={base+"/character?backpack=1"}>选择入城身份<ArrowUpRight size={15}/></Link>}
    <Ending/>
    <div className="badge-grid" id="badge-shelf">{badges.map((badge,i)=><button key={badge.id} className={"badge-card "+(owned(badge)?"is-collected":"is-locked")} onClick={()=>select(badge.id)} aria-label={`查看${badge.name}详情，${owned(badge)?"已获得":"未解锁"}`}>
      <span className="badge-lock"><BadgeState owned={owned(badge)}/></span><span className="badge-art"><Medallion id={medal(badge)}/></span><span className="badge-caption"><small>{["CITY GATE","PAGODA SHADOW","THREE SPIRITS"][i%3]}</small><strong>{badge.name}</strong></span><span className="badge-link">查看详情<ArrowUpRight size={14}/></span></button>)}</div>
    {session && <div className="quest-ledger"><h2>探索记录</h2><ul>{game.missions.map(m=><li key={m.id}><Link href={base+"/task/"+encodeURIComponent(m.id)}>{m.title}</Link><span>{m.is_completed?"已完成":m.is_locked?"未解锁":"进行中"}</span></li>)}</ul>{others.length>0 && <><h2>道具与称号</h2><ul>{others.map(r=><li key={r.id}><b>{r.name}</b><span>{r.description}</span></li>)}</ul></>}</div>}
    {session&&<section className="quest-ledger"><h2>已收集线索</h2>{progress?.clues.length?progress.clues.map(k=><p key={k}>{game.missions.find(m=>m.key===k)?.hint}</p>):<p>在地图查看地点或向同行者索取线索。</p>}<button className="game-inline" onClick={reset}>重新探索</button></section>}
    <GameNav current="collection" onNpc={()=>open("npc")} onMission={()=>open("missions")}/>
    {selectedBadge && <Dialog title={selectedBadge.name} label="EXPLORER'S COLLECTION" onClose={()=>select(null)}><div className={"badge-detail "+(owned(selectedBadge)?"is-collected":"is-locked")}><Medallion id={medal(selectedBadge)}/><p>{selectedBadge.description}</p><strong>获取条件</strong><p>{source(selectedBadge)?"完成「"+source(selectedBadge)?.title+"」":"完成主线探索"}</p><small><BadgeState owned={owned(selectedBadge)}/></small></div></Dialog>}
    {panel && <JournalDialog kind={panel} initial={0} close={()=>open(null)}/>}
  </main></div>;
}
