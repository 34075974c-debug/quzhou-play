import { useId } from "react";

function Gate() {
  return <><path d="M42 101h76v15H42zM48 94h64v7H48zM54 78h52v16H54z" fill="currentColor" fillOpacity=".12"/><path d="M42 101h76v15H42zM49 100V85m62 15V85M53 94h54M56 84v10m8-10v10m32-10v10m8-10v10M46 85q18-2 34-15 17 14 34 15-35 9-68 0zM54 79q14-3 26-15 12 13 26 15-25 6-52 0zM63 76v-9m34 9v-9M57 66q13-1 23-14 10 13 23 14-23 6-46 0zM80 50v-6M78 49h4M72 114v-7a8 8 0 0 1 16 0v7M46 107h16m-12 5h15m30-4h16m-13 5h14M39 117h82"/><path strokeWidth=".8" d="M51 87q29 5 58 0m-42-17v7m5-7v5m15-5v5m5-5v7M48 104h11m43 0h10M58 102v4m47 1v4m-44-2v4M68 115v-7q0-12 12-14 12 2 12 14v7"/></>;
}
function Tower(){
  return <><path d="M81 38a12 12 0 0 1 13 17 13 13 0 0 0-13-17z" fill="currentColor" fillOpacity=".55"/><path d="M80 41v8m-4 3 4-5 4 5M56 113h48l3 5H53z"/>{Array.from({length:5},(_,i)=>{const y=51+i*12;const w=9+i*3.9;return <g key={i}><path d={`M${80-w} ${y+6} Q74 ${y+5} 80 ${y} Q${83+w/2} ${y+5} ${80+w} ${y+6} Q80 ${y+11} ${80-w} ${y+6} Z`} fill="currentColor" fillOpacity=".18"/><path d={`M${83-w} ${y+8}v6m${w*2-6} -6v6m${5-w} -5v4m4-4v4`}/></g>})}<path d="M42 112q5-9 14-7m48 3q8-10 13-9M38 118h13m58 0h12"/></>;
}
function Spirits(){
 return <><path d="M67 102q-13-10-8-22 1-7 9-14-13 5-19 18-5 14 10 23 9 4 15-3-4 0-7-2zM52 97q-5-12 9-24m-3 27q-6-8-2-14M66 110q12 2 16-12 5-19-4-30-6-7-2-20 10 8 17 6-5 8-1 16 8 14-1 33-8 15-25 7zM81 57q-3 6 4 18 7 15-2 29M92 106q8-3 20-31-12-2-18 10m1 16q4-7 11-17m-39 33q20-1 28-15M70 48l1 3m23-3-2 3M46 76l4 1m58-10 2-2"/><path d="M60 58q8-2 9-8 3 9-5 15z" fill="currentColor" fillOpacity=".2"/></>;
}

export default function Medallion({id}:{id:string}) {
  const base=useId().replace(/:/g,"");
  const metal=base+"-metal",field=base+"-field";
  return <svg className="game-medal" viewBox="0 0 160 160" fill="none" aria-hidden="true">
    <defs><linearGradient id={metal} x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#e2c898"/><stop offset=".3" stopColor="#9b845d"/><stop offset=".55" stopColor="#d4bc89"/><stop offset="1" stopColor="#5c513c"/></linearGradient><radialGradient id={field}><stop stopColor="#4b5141"/><stop offset=".78" stopColor="#30392f"/><stop offset="1" stopColor="#19241f"/></radialGradient></defs>
    <circle cx="80" cy="80" r="71" fill="#141b16" stroke={`url(#${metal})`} strokeWidth="3"/>
    <circle cx="80" cy="80" r="67" fill={`url(#${field})`} stroke={`url(#${metal})`}/>
    <g stroke={`url(#${metal})`}>{Array.from({length:64},(_,i)=><path key={i} d={i%4===0?"M80 15v7":"M80 15v3"} strokeWidth={i%4===0?1.4:.7} transform={`rotate(${i*360/64} 80 80)`}/>)}</g>
    <circle cx="80" cy="80" r="56" stroke="currentColor" strokeWidth=".6" opacity=".8"/>
    <g stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{id==="gate"?<Gate/>:id==="tower"?<Tower/>:<Spirits/>}</g>
    <g fill="currentColor">{[0,90,180,270].map(a=><path key={a} transform={`rotate(${a} 80 80)`} d="m80 19 2.2 3-2.2 3-2.2-3z"/>)}</g>
  </svg>;
}

