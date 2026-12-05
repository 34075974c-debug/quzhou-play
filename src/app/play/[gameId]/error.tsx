"use client";
export default function GameError({reset}:{reset:()=>void}){
  return <main className="game-screen" data-route-error><section className="game-frame game-state" role="alert">
    <h1>探索页面未能打开</h1><div className="quest-recovery">
      <button onClick={reset}>重新读取</button><a href="">重新进入此页</a><button onClick={()=>history.back()}>返回上一页</button>
    </div></section></main>;
}