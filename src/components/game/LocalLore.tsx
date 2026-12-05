import {useState} from "react";
import {BookOpen,ChevronRight} from "lucide-react";
import "./local-lore.css";

const craftSource="https://www.ihchina.cn/project_details/23790.html";
const steps=[
  {
    name:"上麻", clue:"饼坯已经包好馅。师傅让饼离手翻转，使两面都能接触芝麻。",
    prompt:"你会怎样上麻？", choices:["在饼顶撒一撮芝麻","翻动饼坯，给两面上麻"], correct:1,
    retry:"翻过饼坯看看，另一面的芝麻还没裹上。",
    note:"两面都沾好了。麻匾、抽板和米筛是师傅做这道工序会用到的工具。"
  },
  {
    name:"看火候", clue:"吊炉分上下两层，用炭火从两面烘烤。上层的火势比下层强。",
    prompt:"为吊炉选一种火候。", choices:["上层旺火，下层文火","两层都用旺火"], correct:0,
    retry:"再看两层的分工：下层要用较温和的火。",
    note:"上旺下文的两层火候配好了，烘烤时长还得由师傅根据饼色掌握。"
  },
  {
    name:"辨饼色", clue:"师傅说出炉要看“白边红心”。留心观察饼面和饼缘两处的芝麻颜色。",
    prompt:"哪一炉可以出饼？", choices:["饼面和饼边都已焦黑","饼面金黄，饼边仍见白芝麻本色"], correct:1,
    retry:"饼边若也焦黑，就已经烤过了。再找找饼边还留着白色的那一炉。",
    note:"这炉可以出饼了。你已经学会从双面上麻、分层控火，到辨色出炉的三个要点。"
  }
] as const;

function SesameWorkshop() {
  const [index,setIndex]=useState(0);
  const [picked,setPicked]=useState<number|null>(null);
  const step=steps[index];
  const passed=picked===step.correct;
  function move(to:number) {setIndex(to);setPicked(null);}
  return <details className="local-lore">
    <summary><BookOpen size={16} aria-hidden="true"/>做一块邵永丰麻饼</summary>
    <p>水亭门开街时，邵永丰麻饼就是街区的地方糕点之一。跟鸭怪试做三道数字工序。</p>
    <section aria-label="麻饼工艺体验" className="lore-workshop">
      <div className="game-note-label">第 {index+1} / {steps.length} 道 · {step.name}</div>
      <p>{step.clue}</p>
      <fieldset><legend>{step.prompt}</legend><div className="quest-options">{step.choices.map((choice,i)=><button key={choice} type="button" aria-pressed={picked===i} disabled={passed} onClick={()=>setPicked(i)}>{choice}</button>)}</div></fieldset>
      <div role="status">{picked!==null && <p>{passed ? step.note : step.retry}</p>}</div>
      {passed && <button type="button" className="game-inline" onClick={()=>move(index===steps.length-1 ? 0 : index+1)}>{index===steps.length-1 ? "再体验一次" : "下一道工序"}<ChevronRight size={14}/></button>}
    </section>
    <p className="local-lore-sources"><a href={craftSource} target="_blank" rel="noreferrer">中国非遗数字博物馆 · 邵永丰麻饼制作技艺</a>{" · "}<a href="https://www.cssn.cn/zjzg/lbt/202507/t20250730_5908172.shtml" target="_blank" rel="noreferrer">方志浙江 · 街区旧事</a></p>
  </details>;
}

export default function LocalLore({character}:{character:string}) {
  if(character==="traveler") return <SesameWorkshop/>;
  if(character!=="guardian" && character!=="weaver") return null;
  const gate=character==="guardian";
  return <details className="local-lore">
    <summary><BookOpen size={16} aria-hidden="true"/>{gate ? "为什么码头紧挨着城门？" : "考古人员在塔下找到了什么？"}</summary>
    <p>{gate ? "从江边进城，先到埠头，再穿城门。水亭门也称朝京门，当年船只把货物运到城外，水亭街又把码头和城里的买卖接在一起。再看地图，试着用手指走一遍货物的进城路线。" : "古塔拆除多年以后，考古队在 2013 年清理出六面的砖塔基。塔心室的地砖下发现了古钱，周围还出土了碎瓷片。今天看到的复建塔另择了位置；找古塔的线索，要看留下的塔基。 "}</p>
    <p className="local-lore-sources"><a href={gate ? "https://www.qzct.org.cn/article.aspx?id=8&newsid=73" : "https://www.qzc.edu.cn/2018/0505/c2849a22930/page.htm"} target="_blank" rel="noreferrer">{gate ? "衢州城投转载 · 水亭门的华丽转身" : "衢州学院刊载 · 衢州古塔文化"}</a></p>
  </details>;
}
