"use client";
import {useEffect,useState} from "react";
export default function Network(){const [offline,set]=useState(false);useEffect(()=>{const change=()=>set(!navigator.onLine);change();window.addEventListener("online",change);window.addEventListener("offline",change);return ()=>{window.removeEventListener("online",change);window.removeEventListener("offline",change);};},[]);return offline?<aside role="status" style={{position:"fixed",top:0,left:0,right:0,padding:12,background:"#302c20",color:"#f5dfb2",textAlign:"center",zIndex:99999}}>网络已断开。已记录的进度保存在此浏览器，联网后可继续。</aside>:null;}
