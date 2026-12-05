"use client";
import {sitePath} from "@/lib/site-path";
import {useState,useEffect} from "react";
import {defaults,checked,draft,draftKey,published,saveFile,taskIds,taskNames,npcIds,npcNames,checks,permits,types,confirmed,liveOrigin,type Station,type PilotConfig} from "@/data/pilot/shuitingmen-stations";
import StationCards from "./StationCards";
import "./pilot.css";
const textFields={stationName:"任务牌标题",description:"任务牌剧情",place:"关联地点",accessInstructions:"到达说明",observableFeatures:"观察线索",safetyNotice:"安全提示"};
export default function PilotDesk(){
 const [cfg,set]=useState(defaults),[live,setLive]=useState<PilotConfig|null>(null),[pos,choose]=useState(0),[origin,host]=useState(""),[msg,say]=useState(""),[ready,mark]=useState(false),[checkDomain,attest]=useState(false);
 useEffect(()=>{let mounted=true;async function read(){try{const online=await published();if(!mounted)return;setLive(online);set(draft()??online);}catch{if(mounted)say("点位文件或本机草稿无法读取，已载入内置模板供核对。");}finally{if(mounted){host(location.origin);mark(true);}}}void read();return ()=>{mounted=false};},[]);
 const s=cfg.stations[pos];
 function change(patch:Partial<Station>){set({...cfg,stations:cfg.stations.map((v,i)=>i===pos?{...v,...patch}:v)});attest(false);say("");}
 function switchTask(id:string){const target=taskIds.indexOf(id as Station["taskId"]);if(target<0)return;set({...cfg,stations:cfg.stations.map((v,i)=>i===pos?{...v,taskId:taskIds[target],npcId:npcIds[target]}:v.taskId===id?{...v,taskId:s.taskId,npcId:s.npcId}:v)});attest(false);}
 function save(download=false){try{const value=checked(cfg);localStorage.setItem(draftKey,JSON.stringify(value));if(download)saveFile("stations.json",value);say(download?"请将 stations.json 替换到静态站的 /pilot/ 下并重新部署。":"草稿已保存。现场测试模式可以预览，其他设备读取已部署的配置。");return true;}catch(e){say(e instanceof Error?"请检查配置："+e.message:"草稿保存失败");return false;}}
 const matches=!!live&&JSON.stringify(live)===JSON.stringify(cfg);
 const domainReady=!!liveOrigin(cfg.siteUrl)&&liveOrigin(cfg.siteUrl)===origin&&matches;
 const official=domainReady&&checkDomain&&confirmed(s);
 const cardUrl=origin+sitePath(official?s.qrUrl:s.qrUrl+(matches?"":"&test=1"));
 return <main className="pilot-desk" data-quest-route="/admin/pilot"><header><a href={sitePath("/admin/")}>衢境 / Quest Studio</a><a href={sitePath("/admin/pilot/test/")}>现场测试模式</a></header><small>QU QUEST · 水亭门历史文化街区</small><h1>实景试点工作台</h1><p>衢州古城 · 三怪寻踪　｜　三站探索</p><nav aria-label="任务点">{cfg.stations.map((v,i)=><button key={v.stationId} aria-pressed={i===pos} onClick={()=>{choose(i);say("");}}>{i+1} · {v.stationName}</button>)}</nav>
 <div className="pilot-grid"><section><h2>点位与任务</h2><fieldset disabled={!ready}>{Object.entries(textFields).map(([key,label])=><label key={key}>{label}<input value={s[key as keyof typeof textFields]} maxLength={key==="description"?65:key==="stationName"?14:240} onChange={e=>change({[key]:e.target.value})}/></label>)}
 <label>关联任务<select value={s.taskId} onChange={e=>switchTask(e.target.value)}>{taskIds.map((k,i)=><option value={k} key={k}>{taskNames[i]} · {npcNames[i]}</option>)}</select></label>
 <label>点位类型<select value={s.locationType} onChange={e=>change({locationType:e.target.value as Station["locationType"]})}>{Object.entries(types).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
 <label>实地核验<select value={s.verificationStatus} onChange={e=>change({verificationStatus:e.target.value as Station["verificationStatus"]})}>{Object.entries(checks).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
 <label>摆放许可<select value={s.permissionStatus} onChange={e=>change({permissionStatus:e.target.value as Station["permissionStatus"]})}>{Object.entries(permits).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label>
 <label>最后实地核验日期<input type="date" value={s.lastVerifiedAt??""} onChange={e=>change({lastVerifiedAt:e.target.value||null})}/></label>
 <label><input type="checkbox" checked={s.enabled} onChange={e=>change({enabled:e.target.checked})}/>启用此点位</label>
 <label>扫码编号<input value={s.qrUrl.split("=")[1]} onChange={e=>change({qrUrl:"/play/demo/?station="+e.target.value})}/></label>
 <label>正式网站根地址<input type="url" placeholder="填写已部署的 HTTPS 域名" value={cfg.siteUrl} onChange={e=>{set({...cfg,siteUrl:e.target.value});attest(false);}}/></label>
 <p>重新部署配置后，在正式网站打开此工作台，核对点位与许可。当前入口用于{official?"正式任务牌":"内部测试卡"}。</p>
 <label><input type="checkbox" disabled={!domainReady||!confirmed(s)} checked={checkDomain} onChange={e=>attest(e.target.checked)}/>已确认当前域名长期用于游客访问</label>
 <div className="pilot-actions"><button onClick={()=>save()}>保存点位草稿</button><button onClick={()=>save(true)}>导出部署配置</button><button onClick={()=>{if(save())location.assign(sitePath(s.qrUrl+"&test=1"));}}>预览游客扫码</button></div></fieldset><p role="status">{msg}</p></section>
 <section><h2>任务牌印制</h2>{origin&&ready&&<StationCards stationName={s.stationName} description={s.description} npcId={s.npcId} index={pos} url={cardUrl} official={official}/>}</section></div></main>;
}