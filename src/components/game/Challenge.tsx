"use client";
import {useRef,useState,type FormEvent,type ReactNode} from "react";
import {QuestLink as Link} from "@/components/ui/QuestNavigation";
import {ArrowRight,Check,LockKeyhole,MessageCircle} from "lucide-react";
import {useVisitor} from "./VisitorContext";
import MissionBriefing,{missionNpc} from "./MissionBriefing";
import {getMissionCoachHint} from "./mission-coach";
import TaskClues,{timelineCards} from "./TaskClues";
import SpiritClues from "./SpiritClues";
import {Observation,placeForMission} from "./ScenicGuide";
import Medallion from "./Medallion";
import {messageOf,missionType,type Mission,type Completion} from "./visitor";

type Props = {task:Mission; introduction:ReactNode; answer:string[]; onAnswer:(values:string[])=>void};
type Stage = "place" | "clue" | "task";

export default function Challenge({task,introduction,answer,onAnswer}:Props) {
  const {game,session,submit:submitTask,base}=useVisitor();
  const [result,setResult]=useState<Completion|null>(null);
  const [level,setLevel]=useState(0);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [stage,setStage]=useState<Stage>("place");
  const stageTitle=useRef<HTMLHeadingElement>(null);
  function move(next:Stage) {
    setStage(next);
    requestAnimationFrame(()=>{stageTitle.current?.focus({preventScroll:true});stageTitle.current?.scrollIntoView({block:"nearest"});});
  }
  const nextTask=game.missions.find(item=>item.id===session?.current_task_id);
  const npc=missionNpc(game,task);
  if(!session)return <>{introduction}<Link className="game-cta" href={base+"/character?task="+encodeURIComponent(task.id)}>选择身份，开启任务<ArrowRight size={16}/></Link></>;
  if(task.is_completed || session.completed_task_ids.includes(task.id)) {
    const nextNpc=nextTask && missionNpc(game,nextTask);
    const index=game.missions.findIndex(m=>m.id===task.id),reward=game.rewards[index];
    return <>{result?.correct&&!result.already_completed&&<div className="seal-veil" role="dialog" aria-label="获得徽章"><section><Medallion id={["gate","tower","spirits"][index]}/><h2>{reward.name}</h2><strong>+{task.points} 积分</strong><p>{reward.description}</p><button type="button" className="game-cta" onClick={()=>setResult(null)}>继续探索</button></section></div>}<div className="quest-outcome" aria-live="polite">
      <strong><Check size={17}/>已完成 · {task.points} 积分</strong>
      {result?.correct && <p>{npc && <b>{npc.name}　</b>}{result.feedback}</p>}
      {nextTask && <p>{nextNpc ? nextNpc.name+"在下一站等你" : "下一站"} · {nextTask.title}</p>}
      {nextTask ? <Link className="game-inline" href={base+"/task/"+encodeURIComponent(nextTask.id)}>前往下一关<ArrowRight size={14}/></Link>
        : <Link className="game-inline" href={base+"/collection"}>查看通关手札与奖励<ArrowRight size={14}/></Link>}
    </div><details className="quest-story"><summary>回看景点介绍与本关线索</summary>{introduction}<MissionBriefing game={game} task={task} compact/></details></>;
  }
  if(task.is_locked || task.id!==session.current_task_id) return <div className="quest-outcome">
    {introduction}<strong><LockKeyhole size={16}/>尚未解锁</strong><p>完成前置任务后，这一页手札就会开启。</p>
    {nextTask && <Link className="game-inline" href={base+"/task/"+encodeURIComponent(nextTask.id)}>查看当前任务<ArrowRight size={14}/></Link>}
  </div>;


  const options=task.options ?? [];
  const ordered=task.mission_type==="ordering";
  const short=task.mission_type==="short_answer";
  const cards=timelineCards(task);
  const wrong=result?.correct===false;
  const complete=short ? !!answer[0]?.trim() : ordered ? options.length>0 && answer.length===options.length : answer.length>0;
  const name=npc?.name ?? "任务手札";
  const hint=getMissionCoachHint({game,task,selected:answer,lastAttemptWrong:wrong,level:Math.max(1, level)});
  function update(values:string[]) {
    setResult(null);setError("");onAnswer(values);
  }
  function toggle(option:string) {
    if(busy)return;
    if(task.mission_type==="single_choice")update([option]);
    else update(answer.includes(option)?answer.filter(value=>value!==option):[...answer,option]);
  }
  async function submit(event:FormEvent) {
    event.preventDefault();
    if(busy || !complete)return;
    setBusy(true);setError("");
    try {
      const response=submitTask(task.key,answer);
      setResult(response);
      if(!response.correct)setLevel(value=>Math.max(2,value));
    } catch(cause) {setError(messageOf(cause));} finally {setBusy(false);}
  }
  const canAsk=level<3;
  const guide=placeForMission(game,task).guide;
  return <section className="station-journey">
    <h3 ref={stageTitle} tabIndex={-1} className="journey-step">{stage==="place"?"景点介绍":stage==="clue"?name+"的线索":"本站任务"}</h3>
    {stage==="place" && <>{introduction}<button className="game-cta" onClick={()=>move("clue")}>听{name}给线索<ArrowRight size={16}/></button></>}
    {stage==="clue" && <><MissionBriefing game={game} task={task}/><div className="journey-actions"><button className="game-cta" onClick={()=>move("task")}>开始作答<ArrowRight size={16}/></button><button className="game-inline" onClick={()=>move("place")}>回看景点介绍</button></div></>}
    {stage==="task" && <form className="quest-form" onSubmit={submit}>
    {cards.length>0 && <TaskClues task={task} cards={cards} cardInput={{selected:answer,disabled:busy,onToggle:toggle,onOrder:update}}/>}
    {game.id==="demo" && task.key==="three-spirits" && <SpiritClues/>}
    {!cards.length && <fieldset disabled={busy}><legend>{task.question || task.description}</legend>
      <small>{missionType[task.mission_type]}{ordered && " · 按先后次序点选，再点一次可撤回"}</small>
      {short ? <input aria-label="你的答案" maxLength={500} value={answer[0] ?? ""} onChange={e=>update([e.target.value])}/> :
        <div className="quest-options">{options.map(option=>{
          const order=answer.indexOf(option);
          return <button key={option} type="button" aria-label={ordered && order>=0 ? option+"，排在第 "+(order+1)+" 位" : option} draggable={ordered} onDragStart={e=>e.dataTransfer.setData("text/plain",option)} onDragOver={e=>{if(ordered)e.preventDefault()}} onDrop={e=>{e.preventDefault();const from=e.dataTransfer.getData("text/plain");if(!ordered||from===option||!options.includes(from))return;const list=(answer.length===options.length?answer:options).filter(x=>x!==from);list.splice(list.indexOf(option),0,from);update(list);}} aria-pressed={order>=0} onClick={()=>toggle(option)}>
            <span aria-hidden="true">{order>=0 ? ordered ? order+1 : <Check size={14}/> : "·"}</span>{option}</button>;
        })}</div>}
    </fieldset>}
    <section className="mission-coach" aria-label="解题提示">
      {level>0 && <div className="game-feedback" role="status"><strong>{name}</strong><p>{hint}</p></div>}
      <div className="mission-help-actions">
        {canAsk && <button type="button" className="game-inline" onClick={()=>setLevel(value=>Math.min(value+1,3))}>
          <MessageCircle size={15} aria-hidden="true"/>{npc ? (level?"再问":"问")+npc.name : level ? "再给一点提示" : "看解题提示"}</button>}
        <button type="button" className="game-inline" onClick={()=>move("clue")}>回看{name}的线索</button>
      </div>
    </section>
    {error && <p role="alert" className="game-feedback">{error} <button className="game-inline" type="button" onClick={()=>location.reload()}>刷新进度</button></p>}
    <button type="submit" className="game-cta" disabled={busy||!complete}>{busy?"正在核对…":"提交答案"}</button>
    {task.safety_note && <small>{task.safety_note}</small>}
    {guide && <Observation question={guide.observation}/>}
  </form>}</section>;
}
