"use client";
import {sitePath} from "@/lib/site-path";
import {useEffect,useMemo,useState} from "react";
import {createPortal} from "react-dom";
import {toString as qrSvg} from "qrcode";
import "./station-cards.css";

type CardProps = {
  stationName:string;
  description:string;
  npcId:string;
  index:number;
  url:string;
  official:boolean;
};

const artwork:Record<string,string>={guardian:"guardian",weaver:"weaver",traveler:"traveler"};
const xml=(s:string)=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const asImage=(svg:string)=>"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);

function dataUri(blob:Blob):Promise<string>{
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result));
    reader.onerror=()=>reject(Error("角色图像读取失败"));
    reader.readAsDataURL(blob);
  });
}

function textRows(text:string,limit:number,rows:number){
  const chars=Array.from(text.trim().replace(/\s+/g," "));
  const result:string[]=[];
  for(let i=0;i<chars.length&&result.length<rows;i+=limit){
    const row=chars.slice(i,i+limit);
    if(result.length===rows-1 && i+limit<chars.length)row[row.length-1]="…";
    result.push(row.join(""));
  }
  return result;
}

function composeCard(p:CardProps,qr:string,portrait:string,theme:string,size:number){
  const paper=theme==="ink"?"#18221e":"#f2ebde";
  const ink=theme==="ink"?"#f0ebdd":"#242a23";
  const accent=theme==="ink"?"#dec18a":"#74572e";
  const muted=theme==="ink"?"#bfc8b7":"#5c6558";
  const number=String(p.index+1).padStart(2,"0");
  const status=p.official?"实景探索":"内部测试卡";
  const name=Array.from(p.stationName).slice(0,18).join("");
  const copy=textRows(p.description,24,3).map((s,i)=>'<tspan x="500" y="'+(560+i*42)+'">'+xml(s)+'</tspan>').join("");
  const qrArtwork=qr.replace("<svg ", '<svg x="'+((1000-size)/2)+'" y="'+(730+(460-size)/2)+'" ').replace(/width="\d+"/, 'width="'+size+'"').replace(/height="\d+"/,'height="'+size+'"');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100mm" height="150mm" viewBox="0 0 1000 1500">
    <title>${xml(name)} · ${status}</title>
    <defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox" gradientTransform="scale(1 1)"><stop stop-color="#101710" stop-opacity=".53"/><stop offset=".48" stop-color="#101710" stop-opacity=".17"/><stop offset="1" stop-color="#121a16" stop-opacity=".96"/></linearGradient><linearGradient id="edge"><stop stop-color="#162019"/><stop offset=".56" stop-color="#162019" stop-opacity=".9"/><stop offset=".76" stop-color="#162019" stop-opacity=".13"/><stop offset="1" stop-color="#162019" stop-opacity=".26"/></linearGradient></defs>
    <rect width="1000" height="1500" fill="${paper}"/>
    <image href="${portrait}" x="540" y="0" width="460" height="455" preserveAspectRatio="xMidYMin slice"/>
    <rect width="1000" height="455" fill="url(#edge)"/><rect width="1000" height="455" fill="url(#wash)"/>
    <g font-family="'Microsoft YaHei','PingFang SC',sans-serif">
    <text x="64" y="80" fill="#fff5df" font-size="32" font-weight="bold" letter-spacing="5">QU QUEST</text>
    <text x="936" y="80" text-anchor="end" fill="#fff5df" font-size="29">${status}</text>
    <text x="68" y="287" fill="#ebd09c" font-size="31" letter-spacing="3">衢州古城 · 三怪寻踪</text>
    <text x="62" y="391" fill="#fff6de" font-family="SimSun,serif" font-size="${Math.min(87,Math.floor(870/Math.max(1,name.length)))}">${xml(name)}</text>
    <path d="M0 455H1000" stroke="#c8a66a" stroke-width="5"/>
    <text text-anchor="middle" font-size="31" fill="${ink}">${copy}</text>
    <path d="M120 691H441m118 0h321" stroke="${accent}" fill="none" stroke-width="2"/><path d="M485 691l15-10 15 10-15 10z" fill="${accent}"/>
    ${qrArtwork}
    <text x="500" y="1285" text-anchor="middle" font-family="SimSun,serif" fill="${ink}" font-size="43">扫一扫，开启古城探索</text>
    <path d="M65 1346H935" stroke="${accent}" stroke-width="2"/>
    <text x="65" y="1411" fill="${accent}" font-size="29">任务 ${number} / 03</text>
    <text x="935" y="1411" text-anchor="end" fill="${muted}" font-size="29">水亭门历史文化街区</text>
    <text x="65" y="1460" fill="${muted}" font-size="25">全程约 20–30 分钟 · 试点估时</text>
    </g></svg>`;
}

async function png(svg:string,width:number,height:number){
  const img=new Image();img.src=asImage(svg);await img.decode();
  const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d");if(!ctx)throw Error("设备无法导出图像");
  ctx.drawImage(img,0,0,width,height);
  return new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("图像导出失败")),"image/png"));
}

export default function StationCards(props:CardProps){
  const {url,npcId}=props;
  const [theme,setTheme]=useState("ink"),[size,setSize]=useState(440),[layout,setLayout]=useState("a4");
  const [assets,setAssets]=useState<{key:string,qr:string,portrait:string}|null>(null);
  const [error,setError]=useState(""),[attempt,retry]=useState(0);
  const key=JSON.stringify([url,npcId]);
  useEffect(()=>{
    let active=true;
    const controller=new AbortController();
    async function prepare(){
      try{
        setError("");
        if(!url){setAssets(null);return;}
        const photo=artwork[npcId];if(!photo)throw Error("未知角色");
        const response=await fetch(sitePath("/art/game/")+photo+".jpg",{signal:controller.signal});
        if(!response.ok)throw Error("角色图片未加载");
        const [portrait,qr]=await Promise.all([response.blob().then(dataUri),qrSvg(url,{type:"svg",errorCorrectionLevel:"H",margin:4,width:1200})]);
        if(active)setAssets({key,qr,portrait});
      }catch{if(active)setError("任务牌生成失败，请检查入口地址和角色图像后重试。");}
    }
    void prepare();return ()=>{active=false;controller.abort();};
  },[key,url,npcId,attempt]);
  const current=assets?.key===key?assets:null;
  const svg=current?composeCard(props,current.qr,current.portrait,theme,size):"";
  const preview=useMemo(()=>svg?asImage(svg):"",[svg]);
  async function download(kind:"qr"|"card",format:"svg"|"png"){
    if(!current)return;
    try{
      const source=kind==="qr"?current.qr:svg;
      const blob=format==="svg"?new Blob([source],{type:"image/svg+xml"}):await png(source,kind==="qr"?1200:1600,kind==="qr"?1200:2400);
      const href=URL.createObjectURL(blob),link=document.createElement("a");link.href=href;
      link.download=[props.official?"衢境":"衢境-内部测试",String(props.index+1),props.stationName,kind==="qr"?"二维码":"任务牌"].join("-")+"."+format;
      link.click();setTimeout(()=>URL.revokeObjectURL(href),30000);
    }catch{setError("下载失败，请重试或使用浏览器打印。");}
  }
  return <section className="station-press" aria-label="任务牌制作">
    <div className="station-proof">{preview?<picture><img src={preview} alt={props.stationName+"任务牌预览"} width="320" height="480"/></picture>:<p role="status">{url?"正在排印任务牌…":"请先设置扫码地址。"}</p>}</div>
    <div className="station-tools">
      <label>卡片主题<select value={theme} onChange={e=>setTheme(e.target.value)}><option value="ink">墨青夜游</option><option value="paper">素纸手札</option></select></label>
      <label>码面含静区<select value={size} onChange={e=>setSize(Number(e.target.value))}><option value={440}>44 mm</option><option value={400}>40 mm</option></select></label>
      <label>纸张排版<select value={layout} onChange={e=>setLayout(e.target.value)}><option value="a4">A4 横向双联</option><option value="single">100 × 150 mm 单张</option></select></label>
      <div className="station-downloads">{(["qr","card"] as const).map(kind=><div key={kind}><span>{kind==="qr"?"二维码":"任务牌"}</span>{(["svg","png"] as const).map(format=><button type="button" key={format} disabled={!current} onClick={()=>download(kind,format)}>下载{kind==="qr"?"二维码":"任务牌"} {format.toUpperCase()}</button>)}</div>)}</div>
      <button type="button" className="station-print-button" disabled={!current} onClick={()=>window.print()}>打印{layout==="a4"?" A4 双联":"单张立牌"}</button>
      {error&&<div role="alert">{error}<button type="button" onClick={()=>retry(n=>n+1)}>重新制卡</button></div>}
    </div>
    {preview && createPortal(<div className={"station-print-sheet "+(layout==="a4"?"station-a4":"station-single")}>
      <style>{'@media print{@page{size:'+(layout==="a4"?"A4 landscape":"100mm 150mm")+';margin:0}}'}</style>
      {(layout==="a4"?[0,1]:[0]).map(i=><picture key={i}><img src={preview} width="320" height="480" alt={props.stationName}/></picture>)}
    </div>,document.body)}
  </section>;
}