"use client";
export default function LoadNotice({message}:{message:string}){
  return <main className="game-screen"><section className="game-frame game-state" role="status">
    <h1 className="quest-loading-title">{message}</h1>
    <div className="quest-loading-help">
      <h2>手札尚未打开</h2>
      <div className="quest-recovery"><a href="">重新进入此页</a><button onClick={()=>history.back()}>返回上一页</button></div>
    </div>
  </section></main>;
}