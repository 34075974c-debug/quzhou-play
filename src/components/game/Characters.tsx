"use client";
import {sitePath} from "@/lib/site-path";
import {useState} from "react";
import {beginNavigation} from "@/components/ui/QuestNavigation";
import {useRouter} from "next/navigation";
import Image from "next/image";
import {ArrowRight,Check,Feather} from "lucide-react";
import {roles} from "./demo";
import {BackLink,GameHeader,SectionTitle} from "./GameShell";
import {useVisitor} from "./VisitorContext";
import {messageOf} from "./visitor";

export default function Characters({taskId,backpack=false,scan,test}:{taskId?:string;backpack?:boolean;scan?:string;test?:boolean}) {
  const {base,session,start}=useVisitor();
  const [picked,pick]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const router=useRouter();
  const selected=session ? Math.max(0,roles.findIndex(r=>r.id===session.player_role)) : picked;
  const role=roles[selected];
  async function enter() {
    if(busy)return;
    setBusy(true);setError("");
    try {
      if (!session) {
        start(role.id);
      }
      if(scan){location.replace(sitePath(base+"/?station="+encodeURIComponent(scan)+(test?"&test=1":"")));return;}
      const target=taskId ? base+"/task/"+encodeURIComponent(taskId) : base+(backpack?"/collection":"/explore");
      beginNavigation(target);router.push(target);
    } catch(e) {setError(messageOf(e));setBusy(false);}
  }
  return <div data-quest-route={base+"/character"} className={`game-screen game-character character-${role.id}`}><GameHeader section="选择身份"/><main className="game-frame">
    <BackLink href={base} label="返回城门"/>
    <SectionTitle en="CHARACTER SELECTION" title={session?"你的入城身份":"选择你的入城身份"} description={session?"手札已恢复，继续上一次的探索。":"同一座古城，从不同的目光里展开。"}/>
    <div className="game-role-grid" role="group" aria-label="可选角色">{roles.map((item,i)=><button key={item.id} disabled={busy || !!session} className={`game-role ${selected===i?"is-picked":""}`} aria-pressed={selected===i} onClick={()=>pick(i)}>
      <Image src={item.portrait} alt={item.title+"立绘"} fill sizes="(max-width: 650px) 36vw, 30vw" priority={i===0}/>
      <span className="role-check">{selected===i && <Check size={15}/>}</span><span className="role-caption"><small>{item.en}</small><strong>{item.title}</strong><span>{item.trait}</span></span>
    </button>)}</div>
    <div className="game-role-info" aria-live="polite"><Feather aria-hidden="true"/><div><b>{role.title}</b><p>{role.text}</p></div><button className="game-cta" disabled={busy} onClick={enter}>{busy?"正在进入…":session?"继续探索":"以此身份入城"}<ArrowRight size={17}/></button></div>
    {error && <p className="game-feedback" role="alert">{error}</p>}
  </main></div>;
}
