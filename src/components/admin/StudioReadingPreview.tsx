"use client";
import {sitePath} from "@/lib/site-path";
import {useState} from "react";
import {knowledge,type Campaign} from "@/data/campaign";
import {npcs} from "@/components/game/demo";

export default function StudioReadingPreview({draft,index}:{draft:Campaign;index:number}){
  const [device,setDevice]=useState<"phone"|"desktop">("phone");
  const chapter=draft.chapters[index],npc=npcs.find(n=>n.id===chapter.npc)!;
  return <>
    <div className="qs-device" role="group" aria-label="预览尺寸">
      <button type="button" aria-pressed={device==="phone"} onClick={()=>setDevice("phone")}>手机</button>
      <button type="button" aria-pressed={device==="desktop"} onClick={()=>setDevice("desktop")}>桌面</button>
    </div>
    <article className={"qs-reading "+device} aria-label="编辑中的剧本预览">
      <header><small>{draft.style}</small><h3>{draft.title}</h3><p>{draft.premise}</p><p>{draft.opening}</p></header>
      <div className="qs-scene"><div className="qs-portrait" role="img" aria-label={npc.name+"立绘"} style={{backgroundImage:"url("+sitePath("/art/game/"+npc.id+".jpg")+")"}}/>
        <div><small>{knowledge[chapter.source].place} · {npc.name}</small><blockquote>{chapter.line}</blockquote></div></div>
      <section><h3>{chapter.title}</h3><p>{chapter.story}</p><p className="qs-hint">{chapter.hint}</p>
        <strong>{chapter.question}</strong><ol>{chapter.options.map((option,i)=><li key={i}>{option}</li>)}</ol>
        <details><summary>核对答案</summary><p>{chapter.answer.join(" → ")}</p></details></section>
      <section><small>本关奖励 · {chapter.points} 积分</small><h4>{chapter.badge}</h4><p>{chapter.meaning}</p></section>
      <footer><small>游戏结局</small><p>{draft.ending}</p></footer>
    </article>
  </>;
}