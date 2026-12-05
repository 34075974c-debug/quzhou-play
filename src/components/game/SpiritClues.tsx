"use client";
import {useState} from "react";

const figures=["白布怪","鸭怪","独角怪"];
const leaves=[
 {clue:"城墙印旁，是递来手札的引路人。传说中，它从钟楼探出长角。",figure:"独角怪"},
 {clue:"塔影印旁，是铺开时间签的引路人。传说中，它像一道从县学塘伸出的白练。",figure:"白布怪"},
 {clue:"前两页合拢，只剩蛟池塘里的一声鸣叫。最后一页该交给谁？",figure:"鸭怪"}
];

export default function SpiritClues(){
 const [page,setPage]=useState(0),[miss,setMiss]=useState(false);
 const leaf=leaves[page];
 return <details className="local-lore"><summary>合起两枚印，辨三段传说</summary>
   <p>城墙印与塔影印记录了你在游戏里遇见的角色。翻读鸭怪收来的三段民间故事，为每一页配上名字。</p>
   {leaf ? <fieldset><legend>第 {page+1} 页 · {leaf.clue}</legend><div className="quest-options">
     {figures.map(name=><button type="button" key={name} aria-label={"故事配对："+name} onClick={()=>{
       const correct=name===leaf.figure;
       setMiss(!correct);
       if(correct)setPage(page+1);
     }}>{name}</button>)}
   </div></fieldset>:<p role="status">三页合为一册。钟楼、县学塘、蛟池塘，分别留下独角怪、白布怪、鸭怪的故事。</p>}
   {miss && <p role="status">这一页还没配对，留意故事里的形状或声音。</p>}
   <p><a className="game-inline" href="https://www.mj.org.cn/mjfc/mtjj/202502/t20250227_293972.htm" target="_blank" rel="noreferrer">阅读衢州晚报整理的三怪传说</a></p>
 </details>;
}
