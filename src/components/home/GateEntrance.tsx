"use client";
import {sitePath} from "@/lib/site-path";
import dynamic from "next/dynamic";
import Link from "next/link";
import {useCallback,useEffect,useRef,useState} from "react";
import {preload} from "react-dom";
import gatePreview from "../../../public/art/mystic-gate-preview.webp";
import {AudioLines,BookOpen,Box,Check,Compass,Eye,Focus,Footprints,Landmark,MapPin,Menu,MessageCircle,PanelsTopLeft,ScrollText,Sparkle,VolumeX,X} from "lucide-react";
import Brand from "@/components/ui/Brand";
import {useVisitor} from "@/components/game/VisitorContext";
import {PlaceIntroduction,ScenicGuide} from "@/components/game/ScenicGuide";
import {isShuitingmenGame} from "@/components/game/visitor";
import {getShuitingmenGuide,shuitingmenGuides} from "@/lib/shuitingmen-guide";
import type { SceneState } from "@/components/scene/scene-types";
import Dialog from "@/components/ui/Dialog";
import "./entrance.css";

const Scene=dynamic(()=>import("@/components/scene/MysticGateScene"),{ssr:false});
type Place="gate"|"wall"|"stele";
const places={
  gate:{name:"古城门",en:"THE CITY GATE",note:"循着石板路走近门洞。抬头看，木构城楼与青灰砖拱在不同高度接住了灯光。"},
  wall:{name:"古城墙",en:"THE RAMPART",note:"沿墙面看向城楼，观察石块的层次与高低变化。城墙是这幅数字场景里连接街巷和城门的线索。"},
  stele:{name:"特殊石碑",en:"THE WAYSIDE STELE",note:"城门旁的石碑是本作原创的剧情物件。试着记住它与城门的位置，进入古城后，向引路人打听三怪的故事。"}
};
const steps=[
  [Landmark,"进入数字古城","从水亭门出发，选择自己的探索身份。"],
  [MessageCircle,"与三怪交谈","跟随三怪的故事，认识古城里的引路人。"],
  [Footprints,"观察古城地标","在数字地图上找到任务对应的地标。"],
  [ScrollText,"完成文化任务","观察建筑，从细节中找到谜题的答案。"],
  [Sparkle,"收集探索徽章","在收藏册里留下一段古城记忆。"]
] as const;

export default function GateEntrance({initialGuide}:{initialGuide?:string}){
  const {base,game,session}=useVisitor();
  preload(gatePreview.src,{as:"image",fetchPriority:"high"});
  const hasGuide=isShuitingmenGame(game);
  const [guide,setGuide]=useState<string|null>(initialGuide==="1" ? "ancient-wall" : initialGuide && getShuitingmenGuide(initialGuide) ? initialGuide : null);
  const navigation=[["秘境首页",base],["探索地图",base+"/explore"],["徽章收藏",base+"/collection"]];
  const [loadScene,setLoadScene]=useState(false);
  const audio=useRef<AudioContext|null>(null);
  const [ambient,setAmbient]=useState(false),[audioError,setAudioError]=useState(false);
  const [state,setState]=useState<SceneState>("loading"),[progress,setProgress]=useState<number|undefined>();
  const [entering,setEntering]=useState(false),[how,setHow]=useState(false),[menu,setMenu]=useState(false),[hidden,setHidden]=useState(false);
  const [place,setPlace]=useState<Place|null>(null);
  const isGateLandmark=place==="gate" || place==="wall";
  const gateLocation=isGateLandmark ? game.locations.find(l=>l.id==="gate" || /城墙|城门/.test(l.name)) : undefined;
  const linkedTask=place==="stele" ? game.missions.find(m=>m.is_online_only && !m.location_id)
    : gateLocation && game.missions.find(m=>m.location_id===gateLocation.id);
  const landmarkGuide=isGateLandmark && hasGuide ? shuitingmenGuides["ancient-wall"] : undefined;
  const [material,setMaterial]=useState(false);
  const status=useCallback((s:SceneState,p?:number)=>{setState(s);setProgress(p)},[]);
  useEffect(()=>{
    const reveal=()=>setLoadScene(true);
    let cancel:()=>void;
    if(typeof window.requestIdleCallback==="function"){
      const id=window.requestIdleCallback(reveal,{timeout:1500});
      cancel=()=>window.cancelIdleCallback(id);
    }else{
      const id=window.setTimeout(reveal,150);
      cancel=()=>window.clearTimeout(id);
    }
    const restoreEntrance=()=>setEntering(false);
    window.addEventListener("pageshow",restoreEntrance);
    return ()=>{cancel();window.removeEventListener("pageshow",restoreEntrance);if(audio.current)void audio.current.close().catch(()=>{});};
  },[]);
  useEffect(()=>{function escape(e:KeyboardEvent){if(e.key==="Escape" && !document.querySelector("dialog[open]")){setHidden(false);setMenu(false)}}window.addEventListener("keydown",escape);return()=>window.removeEventListener("keydown",escape)},[]);
  async function toggleAudio(){
    if(audio.current){const ctx=audio.current;audio.current=null;setAmbient(false);await ctx.close().catch(()=>{});return}
    try{
      const ctx=new AudioContext();audio.current=ctx;await ctx.resume();
      const buf=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),samples=buf.getChannelData(0);
      let last=0;for(let i=0;i<samples.length;i++){last=(last+(Math.random()*2-1)*.04)/1.025;samples[i]=last}
      const wind=ctx.createBufferSource();wind.buffer=buf;wind.loop=true;
      const gain=ctx.createGain();gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(.3,ctx.currentTime+1);
      const filter=ctx.createBiquadFilter();filter.type="lowpass";filter.frequency.value=880;
      wind.connect(filter).connect(gain).connect(ctx.destination);wind.start();setAmbient(true);setAudioError(false);
    }catch{const ctx=audio.current;audio.current=null;if(ctx)await ctx.close().catch(()=>{});setAudioError(true);setAmbient(false)}
  }
  return <main data-quest-route={base} data-landmark={place ?? undefined} className={["qq-entrance",hidden?"qq-inspect":"",entering?"qq-entering":""].join(" ")}>
    <div className="qq-art" aria-label="水亭门数字艺术场景">{loadScene && <Scene entering={entering} materialView={hidden && material} active={place} onSelect={setPlace} onStatus={status} poster={sitePath("/art/mystic-gate.webp")}/>}</div>
    <div className="qq-shade" aria-hidden="true"/>
    <header className="qq-header"><Brand href={base}/><nav aria-label="游客导航">{navigation.map(([name,href],i)=><Link key={href} prefetch={false} aria-current={i===0?"page":undefined} href={href}>{name}</Link>)}</nav>
      <div className="qq-tools">{hasGuide && <button type="button" onClick={()=>setHow(true)} title="了解玩法" aria-label="了解玩法"><BookOpen size={17}/><span className="qq-help-caption">了解玩法</span></button>}<button onClick={toggleAudio} type="button" title={ambient?"关闭环境音":"开启环境音"} aria-label={ambient?"关闭环境音":"开启环境音"} aria-pressed={ambient}>{ambient?<AudioLines size={18}/>:<VolumeX size={18}/>}</button><span className="qq-rule"/><Link prefetch={false} href="/admin"><PanelsTopLeft size={16}/> <span>创作台</span></Link><button className="qq-menu-btn" aria-label={menu?"收起导航":"展开导航"} aria-expanded={menu} onClick={()=>setMenu(v=>!v)}>{menu?<X/>:<Menu/>}</button></div>
    </header>
    {menu&&<nav className="qq-menu" aria-label="移动导航">{navigation.map(([n,h])=><Link key={h} href={h} onClick={()=>setMenu(false)}>{n}</Link>)}<Link prefetch={false} href="/admin">创作工作台</Link></nav>}
    <section className="qq-intro" aria-label={game.game.title+"游戏入口"}>
      <div className="qq-chapter"><span className="qq-line-diamond"/> <span>THE MYSTIC GATE</span><span className="qq-game-length">{game.game.estimated_minutes} 分钟 · {game.missions.length} 项任务</span></div>
      <div className="qq-city">衢州古城<span className="qq-redseal" aria-hidden="true">衢<br/>境</span></div>
      <h1>{game.game.title.replace(/^衢州古城[：:· ]+/, "")}</h1>
      <p className="qq-tagline">{game.game.subtitle}</p>
      <div className="qq-actions"><a className="qq-primary" href={sitePath(base+(session?"/explore/":"/character/"))} onClick={event=>{if(!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey)setEntering(true);}}><Compass size={21} strokeWidth={1.4}/>{entering?"正穿过城门":session?"继续探索":"开启探索"}</a>{hasGuide ? <button type="button" className="qq-secondary" onClick={()=>setGuide("ancient-wall")}><MapPin size={18} strokeWidth={1.4}/>景区导览</button> : <button className="qq-secondary" onClick={()=>setHow(true)}><BookOpen size={18} strokeWidth={1.4}/>了解玩法</button>}</div>
    </section>
    <div className="qq-look">{hidden && state==="ready" && <button onClick={()=>setMaterial(v=>!v)} aria-label={material?"切换至艺术场景":"查看模型材质"} aria-pressed={material}><Box size={17}/><span>{material?"艺术场景":"模型材质"}</span></button>}<button title={hidden?"显示界面":"观景模式"} aria-label={hidden?"显示界面":"观景模式"} aria-pressed={hidden} onClick={()=>{setHidden(!hidden);setMenu(false)}}>{hidden?<Eye size={17}/>:<Focus size={17}/>}<span>{hidden?"返回界面":"观景模式"}</span></button></div>
    <footer className="qq-footer"><div className="qq-place"><MapPin size={16}/><b>浙江 · 衢州</b><span/>水亭门历史文化街区</div><div className="qq-credit"><i/>数字艺术场景 <span>DIGITAL ARTISTIC INTERPRETATION</span></div></footer>
    <div className="qq-status" role="status">{audioError?"此浏览器无法播放环境音":state==="loading"?"场景载入中"+(progress!=null?" · "+Math.round(progress)+"%":""):state==="fallback"?"静态观景 · 可点选地标":state==="partial"?"部分模型纹理未载入 · 艺术场景可用":""}</div>
    {entering&&<div className="qq-transition" aria-live="polite"><Compass size={29} strokeWidth={1}/><span>{game.game.opening_story}</span></div>}
    {hasGuide && guide && <ScenicGuide initialKey={guide} onClose={()=>setGuide(null)}/>}
    {how&&<Dialog title="探索指南" label="FIELD GUIDE" onClose={()=>setHow(false)}><p className="qq-dialog-intro">《{game.game.title}》 · 约 {game.game.estimated_minutes} 分钟 · {game.missions.length} 项任务</p><ol className="qq-steps">{steps.map(([Icon,title,body])=><li key={title}><i><Icon size={18}/></i><div><b>{title}</b><p>{body}</p></div></li>)}</ol><p className="qq-demo-note">{game.game.premise} 本游戏采用数字体验模式。</p><button className="qq-primary qq-dialog-action" onClick={()=>setHow(false)}><Check size={17}/>明白了</button></Dialog>}
    {place && <Dialog title={places[place].name} label={places[place].en} onClose={()=>setPlace(null)}>
      <PlaceIntroduction nested name={landmarkGuide?.place ?? gateLocation?.name ?? places[place].name}
        summary={landmarkGuide?.summary ?? gateLocation?.description}/>
      <p className="qq-dialog-body">{places[place].note}</p>
      {landmarkGuide && <button className="game-inline" type="button" onClick={()=>{setPlace(null);setGuide("ancient-wall")}}><MapPin size={15}/>阅读景点导览</button>}
      <div className="qq-mission"><ScrollText size={18}/><span>{linkedTask ? "关联任务 · "+linkedTask.title : "探索地图"}</span></div>
      <Link className="qq-primary qq-dialog-action" href={linkedTask?base+"/task/"+encodeURIComponent(linkedTask.id):base+"/explore"}><Compass size={18}/>在探索地图查看任务</Link>
    </Dialog>}
  </main>
}



