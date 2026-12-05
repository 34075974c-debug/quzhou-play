"use client";
import {useState,type FormEvent} from "react";
import {saveFile} from "@/data/pilot/shuitingmen-stations";
import "./pilot.css";
const fields=[
 ["rating","整体体验评分",["5","4","3","2","1"]],["favorite","最喜欢的环节",["景点介绍","NPC 对话","探索解谜","收集徽章"]],["task","最有趣的任务",["古城之门","千年塔影","三怪寻踪"]],["difficulty","遇到操作困难了吗",["没有","扫码或进入","方向指引","答题操作","其他"]],["recommend","愿意推荐给朋友吗",["愿意","不确定","暂时不会"]]
] as const;
export default function Feedback(){const [saved,set]=useState<Record<string,string>|null>(null),[message,say]=useState("");
 function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const record=Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>;set(record);try{localStorage.setItem("qu-quest:pilot:last-feedback",JSON.stringify(record));say("已保存在此浏览器。可自愿将反馈文件交给工作人员。");}catch{say("浏览器无法保存，可直接下载此次反馈。");}}
 async function share(){const text="我在水亭门完成了《衢州古城：三怪寻踪》，收齐了三枚徽章。";try{if(navigator.share)await navigator.share({title:"衢境 · 探索手札",text});else{await navigator.clipboard.writeText(text);say("分享文字已复制，可搭配探索纪念卡发送。");}}catch{say("可保存上方探索纪念卡后自行分享。");}}
 return <section className="field-feedback"><button className="game-inline" onClick={share}>分享你的探索体验</button><details><summary>反馈本次体验</summary><form onSubmit={submit}>{fields.map(([key,name,opts])=><label key={key}>{name}<select required name={key} defaultValue=""><option value="" disabled>请选择</option>{opts.map(v=><option key={v}>{v}</option>)}</select></label>)}<label>可选意见（请勿填写个人信息）<textarea name="comment" maxLength={500}/></label><button className="game-cta">保存本机反馈</button></form>{saved&&<button className="game-inline" onClick={()=>saveFile("衢境-游客反馈.json",saved)}>下载反馈 JSON</button>}</details><p role="status">{message}</p></section>;
}
