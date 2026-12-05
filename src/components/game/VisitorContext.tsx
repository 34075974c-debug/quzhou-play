"use client";
import {createContext,useState,useEffect,useContext,type ReactNode} from "react";
import {useRouter} from "next/navigation";
import {QuestLink as Link} from "@/components/ui/QuestNavigation";
import LoadNotice from "./LoadNotice";
import {loadCampaign,templates,type Campaign} from "@/data/campaign";
import {begin,project,restore,saveKey,sessionFor,solve,type Progress} from "@/engine/local-game";
import type {Session,Game,Completion} from "./visitor";
import "./game.css";
type Visitor={game:Game;session:Session|null;progress:Progress|null;doc:Campaign;base:string;start:(role:string)=>void;submit:(key:string,a:string[])=>Completion;note:(key:string,option:string)=>void;visit:(key:string)=>void;reset:()=>void};
const Context=createContext<Visitor|null>(null);
export function useVisitor(){const v=useContext(Context);if(!v)throw Error("缺少游戏上下文");return v;}
export default function VisitorProvider({gameId,prerenderEntrance=false,children}:{gameId:string;prerenderEntrance?:boolean;children:ReactNode}){
 // Only the public landing page can render before the browser's save has been read.
 const [doc,setDoc]=useState<Campaign|null>(prerenderEntrance && gameId==="demo" ? templates.demo : null),[progress,setProgress]=useState<Progress|null>(null),[error,setError]=useState(""),[attempt,setAttempt]=useState(0);
 const router=useRouter();
 const key=saveKey(gameId),base="/play/"+gameId;
 useEffect(()=>{function read(){try{const d=loadCampaign(gameId);setDoc(d);setProgress(restore(d,localStorage.getItem(key)));setError("");}catch{setError("本地剧本或存档无法读取，可能来自不同版本。");}}
 read();window.addEventListener("storage",read);return ()=>window.removeEventListener("storage",read);},[gameId,key,attempt]);
 function reset(){if(confirm("清除本剧本的身份、任务、积分与徽章，重新探索？")){localStorage.removeItem(key);setProgress(null);setAttempt(n=>n+1);router.replace(base+"/character/");}}
 if(!doc&&!error)return <LoadNotice message="正在读取本地剧本与探索进度…"/>;
 if(error||!doc)return <main className="game-screen" data-route-error><div className="game-frame game-state"><h1>{error||"正在翻开探索手札…"}</h1>{error&&<><div className="quest-recovery"><button onClick={()=>setAttempt(n=>n+1)}>重新读取</button><button onClick={()=>history.back()}>返回上一页</button></div><button className="game-cta" onClick={reset}>重新探索</button><Link href="/admin">前往剧本工作台</Link></>}</div></main>;
 const campaign=doc, game=project(gameId,doc,progress),session=progress?sessionFor(game,progress):null;
 function commit(p:Progress){localStorage.setItem(key,JSON.stringify(p));setProgress(p);}
 function saved(){return restore(campaign,localStorage.getItem(key));}
 function start(role:string){commit(saved()??begin(campaign,role));}
 function submit(id:string,a:string[]){const p=saved();if(!p)throw Error("请先选择身份");const r=solve(campaign,p,id,a);commit(r.progress);const s=sessionFor(project(gameId,campaign,r.progress),r.progress);return {correct:r.correct,already_completed:r.already,awarded_points:r.correct&&!r.already?game.missions.find(m=>m.key===id)!.points:0,feedback:r.correct?"这一站的见闻已盖印收录。":"线索还没有对上，再看看手札。",session:s};}
 function visit(id:string){const p=saved();if(p&&!p.visited.includes(id)&&!game.missions.find(m=>m.id===id)?.is_locked)commit({...p,visited:[...p.visited,id],clues:[...new Set([...p.clues,id])]});}
 function note(id:string,option:string){const p=saved();if(p)commit({...p,dialog:{...p.dialog,[id]:option},clues:[...new Set([...p.clues,id])]});}
 return <Context.Provider value={{game,doc,session,progress,base,start,submit,note,visit,reset}}>{children}</Context.Provider>;
}import "./lightweight.css";
