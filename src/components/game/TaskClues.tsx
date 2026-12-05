import {Lightbulb} from "lucide-react";
import type {Ref} from "react";
import {isOriginalTowerTimeline,type Mission} from "./visitor";
import {useVisitor} from "./VisitorContext";

type TimeCard = {option:string; period:string; event:string};
export type TimelineInput = {selected:readonly string[]; disabled:boolean; onToggle:(option:string)=>void; onOrder:(values:string[])=>void};

/** Keep each published option intact for submission. Split labels only for a dated timeline. */
export function timelineCards(task:Mission):TimeCard[] {
  if (task.is_locked || task.mission_type!=="ordering") return [];
  const cards:TimeCard[]=[];
  for (const option of task.options ?? []) {
    const parts=option.trim().match(/^(.*?(?:\d{4}\s*年(?:\s*\d{1,2}\s*月(?:\s*\d{1,2}\s*日)?)?|年间|年代|世纪))\s*(\S.*)$/u);
    if (!parts || cards.some(card=>card.event===parts[2])) return [];
    cards.push({option,period:parts[1],event:parts[2]});
  }
  return cards;
}

export default function TaskClues({task, cards=timelineCards(task), sectionRef,cardInput}:{task:Mission; cards?:TimeCard[]; sectionRef?:Ref<HTMLElement>;cardInput?:TimelineInput}) {
  const {game}=useVisitor();
  if (task.is_locked || (!task.hint && !cards.length)) return null;
  const annotated=isOriginalTowerTimeline(game,task) && task.hint==="比较卡片上的时代和年份。本关年表为任务书演示素材，待景区核实。";
  return <section className="quest-clues" aria-label={cardInput?"时间排序":"本关线索"} ref={sectionRef} tabIndex={-1}>
    {cardInput ? <><p>{task.question || task.description}</p><small>按时间依次点选，再点可撤回；也可拖动卡片调整。</small></> :
      <><h3><Lightbulb size={17} aria-hidden="true"/>本关线索</h3><p>{annotated?"先找古塔始建的朝代，再比较拆塔、发掘塔基和复建的年份。":task.hint}</p></>}
    {cards.length>0 && <ul className={cardInput ? "timeline-input" : undefined}>{cards.map(card=>{
      const face=<><strong>{card.period}</strong><span>{card.event}</span></>;
      if(!cardInput)return <li key={card.option}>{face}</li>;
      const position=cardInput.selected.indexOf(card.option);
      return <li key={card.option}><button type="button" disabled={cardInput.disabled}
        draggable onDragStart={e=>e.dataTransfer.setData("text/plain",card.option)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const from=e.dataTransfer.getData("text/plain");if(from===card.option||!cards.some(c=>c.option===from))return;const list=(cardInput.selected.length===cards.length?cardInput.selected:cards.map(c=>c.option)).filter(o=>o!==from);list.splice(list.indexOf(card.option),0,from);cardInput.onOrder(list);}} aria-pressed={position>=0} aria-label={position<0 ? card.option : card.option+"，排在第 "+(position+1)+" 位"}
        onClick={()=>cardInput.onToggle(card.option)}>{face}{position>=0 && <b aria-hidden="true">{position+1}</b>}</button></li>;
    })}</ul>}
    {cardInput && cards.length>0 && <p className="timeline-selection" aria-live="polite">
      已排 {cardInput.selected.length}/{cards.length}{cardInput.selected.length>0 && " · "+cardInput.selected.map(value=>cards.find(card=>card.option===value)?.event ?? value).join(" → ")}
    </p>}
    {annotated && <details className="local-lore-sources"><summary>为什么有两种复建年份？</summary>
      <p>景区导览把复建记在 2015 年；衢州市住建局提供的工程资料将竣工日期记为 2016 年 1 月 15 日。本题采用景区导览的记法。</p>
      <a href="https://www.qzgcwhlyq.com/scene/414" target="_blank" rel="noreferrer">景区《天王塔》</a>{" · "}<a href="https://www.sohu.com/a/463988328_99977225" target="_blank" rel="noreferrer">衢州发布 · 地标工程资料</a>
    </details>}
  </section>;
}
