import {useState} from "react";
import {ArrowUpRight, Check, MapPin} from "lucide-react";
import Dialog from "@/components/ui/Dialog";
import {getShuitingmenGuide, shuitingmenGuides, type PlaceGuide} from "@/lib/shuitingmen-guide";
import {isShuitingmenGame, missionPlace, type Game, type Mission} from "./visitor";
import "./guide.css";

export function guideKeyForMission(task:Mission) {
  if (task.location_id === "gate") return "ancient-wall";
  if (task.location_id === "tower") return "tower-time";
  return (!task.location_id || task.location_id==="market") && task.key === "three-spirits" ? "three-spirits" : "";
}

export function placeForMission(game:Game, task:Mission) {
  const guideKey = isShuitingmenGame(game) ? guideKeyForMission(task) : "";
  const guide = getShuitingmenGuide(guideKey);
  const location = game.locations.find(place => place.id === task.location_id);
  return {
    name: guide?.place ?? missionPlace(game, task),
    summary: guide?.summary ?? location?.description?.trim(),
    guide,
    guideKey,
  };
}

export function PlaceIntroduction({name, summary, nested=false}:{name:string; summary?:string; nested?:boolean}) {
  if (!summary) return null;
  const Heading = nested ? "h3" : "h2";
  return <section className="scenic-introduction" aria-label="景点简介">
    <Heading><MapPin size={17} aria-hidden="true"/>{name}</Heading>
    <p>{summary}</p>
  </section>;
}

function Sources({sources}:{sources:PlaceGuide["sources"]}) {
  return <div className="scenic-sources" role="group" aria-label="资料出处">
    <span>资料出处</span>
    <ul>{sources.map(source=><li key={source.url}>
      <a href={source.url} target="_blank" rel="noopener noreferrer">
        {source.publisher} · {source.title}<ArrowUpRight size={13} aria-hidden="true"/>
      </a>
    </li>)}</ul>
  </div>;
}

export function Observation({question}:{question:PlaceGuide["observation"]}) {
  const [choice,setChoice]=useState<number|null>(null);
  const correct=choice===question.correctIndex;
  return <details className="scenic-observation">
    <summary>观察小问</summary>
    <fieldset>
      <legend>{question.question}</legend>
      <div className="scenic-answers">{question.options.map((option,index)=><button
        key={option} type="button" aria-pressed={choice===index} onClick={()=>setChoice(index)}>
        <span className="scenic-mark" aria-hidden="true">{choice===index && (correct?<Check size={12}/>: "·")}</span>{option}
      </button>)}</div>
    </fieldset>
    <div role="status" aria-live="polite">{choice!==null && <p className="scenic-feedback">
      <strong>{correct?"答对了":"再观察一下"}</strong>{question.explanation}
    </p>}</div>
  </details>;
}

export function GuideReading({guide, compact=false, showObservation=true}:{guide:PlaceGuide;compact?:boolean;showObservation?:boolean}) {
  const [intro,...more]=guide.intro.split(/\n\s*\n/).filter(Boolean);
  const rest=<>
    {more.map(paragraph=><p key={paragraph}>{paragraph}</p>)}
    <Sources sources={guide.sources}/>
  </>;
  return <section className={"scenic-reading"+(compact?" scenic-compact":"")} aria-label="景点解读">
    {compact && <span className="scenic-label"><MapPin size={14} aria-hidden="true"/>景点解读 · {guide.place}</span>}
    <h3>{guide.title}</h3>
    <p>{intro}</p>
    {compact ? <details className="scenic-more"><summary>阅读全文与出处</summary>{rest}</details> : rest}
    {showObservation && <Observation key={guide.title} question={guide.observation}/>}
  </section>;
}

export function ScenicGuide({initialKey,onClose}:{initialKey:string;onClose:()=>void}) {
  const [selected,select]=useState(getShuitingmenGuide(initialKey) ? initialKey : "ancient-wall");
  const guide=getShuitingmenGuide(selected) ?? shuitingmenGuides["ancient-wall"];
  return <Dialog title="景区导览" label="水亭门历史文化街区" onClose={onClose}>
    <div className="scenic-overview"><p>沿水亭街走向城楼，一头是衢江上的旧码头，一头是古城里的“三街七巷”。从城楼回望，天王塔越过街巷的屋脊；再进老街，周宣灵王庙、神农殿和做麻饼的老字号，又讲起城里人的日常。</p>
      <a href="https://zjrb.zjol.com.cn/html/2025-10/17/content_3859064.htm?div=-1" target="_blank" rel="noopener noreferrer">浙江日报 · 水亭门街区走访<ArrowUpRight size={12} aria-hidden="true"/></a></div>
    <div className="scenic-picker" role="group" aria-label="选择景点">
      {Object.entries(shuitingmenGuides).map(([key,entry])=><button key={key} type="button"
        aria-pressed={key===selected} onClick={()=>select(key)}>{entry.place}</button>)}
    </div>
    <PlaceIntroduction nested name={guide.place} summary={guide.summary}/>
    <GuideReading key={selected} guide={guide}/>
  </Dialog>;
}
