"use client";
import {sitePath} from "@/lib/site-path";
import {useState} from "react";
import {useVisitor} from "@/components/game/VisitorContext";
import {useStationConfig} from "./StationEntry";
import {saveKey} from "@/engine/local-game";
import "./pilot.css";
export default function PilotTest(){
 const {session,game}=useVisitor(),{data,error,retry}=useStationConfig(true),[message,say]=useState("");
 function reset(start:boolean){if(!confirm("清除当前浏览器中《三怪寻踪》的身份、任务与徽章？"))return;try{localStorage.removeItem(saveKey("demo"));location.assign(sitePath(start?(data?.stations[0].qrUrl??"/play/demo/?station=gate")+"&test=1":"/admin/pilot/test/"));}catch{say("当前浏览器无法清除存档。");}}
 return <main className="pilot-desk" data-quest-route="/admin/pilot/test"><header><a href={sitePath("/admin/pilot/")}>返回试点工作台</a></header><small>QU QUEST · 内部测试模式</small><h1>现场走线测试</h1><p>使用工作人员自己的浏览器。模拟扫码读取本机草稿，与本机游客端共用探索手札。</p><nav>{data?.stations.map((s,i)=><a href={sitePath(s.qrUrl+"&test=1")} key={s.stationId}>模拟扫描第{["一","二","三"][i]}站</a>)}</nav>{error&&<button onClick={retry}>{error} 重新读取</button>}<section><h2>当前手札</h2><p>{session?session.player_role+" · 已完成 "+session.completed_tasks+" 关 · "+session.total_points+" 积分":"尚未选择身份"}</p><p>已获徽章　{game.rewards.filter(r=>session?.reward_ids.includes(r.id)).map(r=>r.name).join("、")||"暂无"}</p><div className="pilot-actions"><button onClick={()=>reset(true)}>重新开始游戏</button><button onClick={()=>reset(false)}>重置本地存档</button></div><p role="status">{message}</p></section></main>;
}