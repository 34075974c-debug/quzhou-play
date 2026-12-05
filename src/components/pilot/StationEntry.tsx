"use client";
import {sitePath} from "@/lib/site-path";
import {useEffect,useState} from "react";
import {active,draft,published,type PilotConfig} from "@/data/pilot/shuitingmen-stations";
import {useVisitor} from "@/components/game/VisitorContext";
import LoadNotice from "@/components/game/LoadNotice";
import "./pilot.css";

export function useStationConfig(test=false) {
 const [data,set]=useState<PilotConfig|null>(null),[error,fail]=useState(""),[attempt,retry]=useState(0);
 useEffect(()=>{let alive=true;
 async function read(){try{const value=test?draft()??await published():await published();if(alive){set(value);fail("");}}catch{if(alive)fail("点位资料无法读取，可能是网络中断或配置版本已更新。");}}
 void read();return ()=>{alive=false;};},[test,attempt]);
 return {data,error,retry:()=>{fail("");retry(n=>n+1);}};
}
export default function StationEntry({code,test}:{code:string;test:boolean}){
 const {session,game,base}=useVisitor();const {data,error,retry}=useStationConfig(test);
 const scanPath=base+"/?station="+encodeURIComponent(code)+(test?"&test=1":"");
 const station=data?.stations.find(s=>s.qrUrl.split("=")[1]===code);
 const mission=game.missions.find(m=>m.id===station?.taskId);
 const eligible=station&&active(station)&&mission;
 const destination=eligible && (!session?base+"/character/?scan="+encodeURIComponent(code)+(test?"&test=1":""):(!mission.is_locked&&!mission.is_completed?base+"/task/"+mission.id+"/":""));
 useEffect(()=>{if(destination)window.location.replace(sitePath(destination));},[destination]);
 if(!data&&!error)return <LoadNotice message="正在读取任务牌与探索手札…"/>;
 const next=game.missions.find(m=>m.id===session?.current_task_id);
 return <main className="pilot-message"><small>水亭门 · 实景探索{test?" · 内部测试":""}</small><h1>{error?"手札尚未打开":!station?"未找到这张任务牌":!active(station)?"这个点位暂时关闭":!mission?"本次任务暂不可用":mission.is_completed?"这段记忆你已经收集过了。":mission.is_locked&&session?"尚未解锁":station.stationName}</h1>
 <p>{error||(!station?"请核对牌上的任务编号，或从探索地图进入。":!active(station)?"请留在开放区域。可通过地图在屏幕上完成本关，或咨询持卡工作人员。":!mission?"任务与当前剧本不匹配，请查看地图。":mission.is_completed?"手札已保留你的积分和徽章。":mission.is_locked&&session?"你还没有完成"+(next?.title??"前一站")+"的探索，先完成上一段记忆吧。":"正在翻开你的手札…")}</p>
 <div>{error&&<button onClick={retry}>重新读取</button>}{destination&&<a href={sitePath(destination)}>继续进入</a>}{!destination&&next&&<a href={sitePath(base+"/task/"+next.id+"/")}>返回当前任务</a>}<a href={sitePath(base+"/explore/")}>查看探索地图</a>{session?.completed_at&&<a href={sitePath(base+"/collection/")}>查看通关手札</a>}<a href={sitePath(base+"/")}>查看古城场景</a></div><small>扫码地址 {scanPath}</small></main>;
}
export function FieldRoute(){const {data,error,retry}=useStationConfig();const {session,game}=useVisitor();return <details className="field-route"><summary>水亭门实景探索路线</summary><p>艺术化路线图 · 建议按三站顺序体验。实际通行请以现场开放通道为准。</p>{error?<button onClick={retry}>{error} 重新读取</button>:<ol>{data?.stations.map(s=>{const m=game.missions.find(x=>x.id===s.taskId);return <li key={s.stationId}><b>{s.stationName} · {s.place}</b><small>{!active(s)?"临时关闭 · 可在地图进行数字体验":m?.is_completed?"已收集":session?.current_task_id===s.taskId?"当前任务":m?.is_locked?"待解锁":"可探索"}</small><p>{active(s)?s.accessInstructions:"请向工作人员确认其他开放区域。"} {s.observableFeatures}</p></li>;})}</ol>}</details>;}
