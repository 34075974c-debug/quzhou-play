"use client";
import {sitePath} from "@/lib/site-path";
import {useState} from "react";
import {Download,ScrollText} from "lucide-react";
import {useVisitor} from "./VisitorContext";
import Feedback from "@/components/pilot/Feedback";
import {roles} from "./demo";

export default function Ending() {
  const {session,game,progress}=useVisitor();
  const [error,setError]=useState(""),[busy,setBusy]=useState(false);
  if(!session?.completed_at)return null;
  const role=roles.find(r=>r.id===session.player_role)?.title || session.player_role;
  const completed=new Date(session.completed_at).toLocaleString("zh-CN",{hour12:false});
  const title=game.game.final_title || "古城探索者";
  const points=session.total_points,count=session.completed_tasks;
  const badges=game.rewards.filter(r=>r.reward_type==="badge" && session.reward_ids.includes(r.id));
  async function download() {
    setBusy(true);setError("");
    try {
      await document.fonts.ready;
      const canvas=document.createElement("canvas");canvas.width=960;
      const ctx=canvas.getContext("2d");if(!ctx)throw new Error();
      const lines:{text:string;size:number;color:string;serif:boolean}[]=[];
      function block(text:string,size:number,color:string,serif=false) {
        const font=size+"px "+(serif?"serif":"sans-serif");ctx!.font=font;
        let row="";
        for(const ch of text){if(ch==="\n" || (row && ctx!.measureText(row+ch).width>808)){lines.push({text:row,size,color,serif});row="";}if(ch!=="\n")row+=ch;}
        if(row)lines.push({text:row,size,color,serif});
      }
      block("QU QUEST  ·  衢境",28,"#cfb67f");
      block(game.game.title,46,"#f0ebdd",true);block(title,62,"#d8bb7e",true);
      block("探索者  "+role,32,"#e5e3d5");block("完成 "+count+" 项主线    ·    "+points+" 积分",32,"#e5e3d5");
      block("获得徽章  "+(badges.map(r=>r.name).join(" / ")||"无"),29,"#cad2bd");
      block(completed,25,"#cad2bd");canvas.height=460+lines.reduce((sum,line)=>sum+line.size*1.7,0);
      ctx.fillStyle="#192019";ctx.fillRect(0,0,canvas.width,canvas.height);
      const artwork=new Image();artwork.src=sitePath("/art/mystic-gate.webp");
      try{await artwork.decode();const band=335;const scale=Math.max(canvas.width/artwork.width,band/artwork.height);ctx.save();ctx.beginPath();ctx.rect(0,0,canvas.width,band);ctx.clip();ctx.drawImage(artwork,(canvas.width-artwork.width*scale)/2,(band-artwork.height*scale)/2,artwork.width*scale,artwork.height*scale);ctx.restore();const gradient=ctx.createLinearGradient(0,180,0,band);gradient.addColorStop(0,"#19201900");gradient.addColorStop(1,"#192019");ctx.fillStyle=gradient;ctx.fillRect(0,180,960,band-180);}catch{/* The card remains usable if its illustration is unavailable. */}
      ctx.strokeStyle="#a38e61";ctx.strokeRect(28,28,904,canvas.height-56);
      let y=380;for(const line of lines){ctx.font=line.size+"px "+(line.serif?"serif":"sans-serif");ctx.fillStyle=line.color;ctx.fillText(line.text,76,y);y+=line.size*1.7;}
      const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error()),"image/png"));
      const url=URL.createObjectURL(blob), link=document.createElement("a");link.href=url;link.download="衢境-通关手札.png";link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
    }catch{setError("图片生成失败，请重试。");}finally{setBusy(false);}
  }
  return <section className="quest-ending"><div className="game-note-label"><ScrollText size={16}/>通关手札</div><h2>你已成为{title}</h2><p>{game.game.ending_story}</p><p>{role} · {count} 项主线 · {points} 积分 · {badges.length} 枚徽章</p><p>探索耗时 {Math.max(1,Math.ceil((Date.parse(session.completed_at)-Date.parse(progress!.start))/60000))} 分钟 · 完成于 {completed}</p><a className="game-inline" href="#badge-shelf">查看收藏手札</a> <button className="game-inline" disabled={busy} onClick={download}><Download size={16}/>{busy?"正在制卡…":"保存探索纪念卡"}</button>{error && <p role="alert">{error}</p>}{game.id==="demo"&&<Feedback/>}</section>;
}
