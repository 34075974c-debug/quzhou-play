"use client";
import {sitePath} from "@/lib/site-path";
import NextLink from "next/link";
import {useEffect,useRef,useState,type ComponentProps} from "react";

const signal="quest:route-start";
const clean=(path:string)=>path.replace(/\/+$/,"")||"/";
export function beginNavigation(href:string) {
  window.dispatchEvent(new CustomEvent(signal,{detail:href}));
}
export function QuestLink(props:ComponentProps<typeof NextLink>){
  return <NextLink {...props} onNavigate={event=>{
    props.onNavigate?.(event);
    if(typeof props.href==="string")beginNavigation(props.href);
  }}/>;
}
export default function QuestNavigation(){
  const [pending,setPending]=useState<{to:string;from:string;slow:boolean}|null>(null);
  const notice=useRef<HTMLElement>(null);
  useEffect(()=>{if(pending)notice.current?.showPopover?.();},[pending]);
  useEffect(()=>{
    let clear=()=>{};
    function start(event:Event){
      clear();
      const to=new URL((event as CustomEvent<string>).detail,location.href);
      if(to.origin!==location.origin)return;
      const path=clean(to.pathname),from=location.href;
      const ready=()=>Array.from(document.querySelectorAll<HTMLElement>("[data-quest-route]"))
        .some(node=>clean(node.dataset.questRoute||"/")===path);
      if(ready()&&clean(location.pathname)===sitePath(path))return;
      const status={to:sitePath(to.pathname+to.search+to.hash),from,slow:false};
      const show=window.setTimeout(()=>setPending(status),300);
      const slow=window.setTimeout(()=>setPending({...status,slow:true}),8000);
      const observer=new MutationObserver(()=>{if(ready()||document.querySelector("[data-route-error]")) clear();});
      observer.observe(document.body,{childList:true,subtree:true,attributeFilter:["data-quest-route"]});
      clear=()=>{clearTimeout(show);clearTimeout(slow);observer.disconnect();setPending(null);};
    }
    function cancel(){clear();}
    window.addEventListener(signal,start);window.addEventListener("popstate",cancel);
    return ()=>{clear();window.removeEventListener(signal,start);window.removeEventListener("popstate",cancel);};
  },[]);
  if(!pending)return null;
  return <aside ref={notice} popover="manual" role="status" className="quest-transfer">
    <strong>{pending.slow?"这页手札尚未打开":pending.to.includes("/task/")?"正在打开任务手札…":"正在切换页面…"}</strong>
    {pending.slow&&<div><a href={pending.to}>重新进入此页</a><a href={pending.from}>返回上一页</a></div>}
  </aside>;
}
