import Image from "next/image";
import {useEffect,useRef} from "react";
import TaskClues from "./TaskClues";
import {useVisitor} from "./VisitorContext";
import {portrait,type Character,type Game,type Mission} from "./visitor";
import "./briefing.css";

export function missionNpc(game:Game,task:Mission):Character|undefined {
  return game.characters.find(npc=>npc.task_keys?.includes(task.key));
}

const originalLines = {
  "ancient-wall": {
    speaker:"guardian",
    opening:"来到城门了。你在门洞上方看到了什么？",
    handoff:"拿着手记，先往檐口看一眼，再把目光落回门洞。把这一高一低两处画在同一页上。",
  },
  "tower-time": {
    speaker:"weaver",
    opening:"坐下来，一起翻翻时间线。",
    handoff:"你在城门记下的是形状，我写在纸角的是年月。这四张纸被风吹乱了，先替我找回最早的那张。",
  },
  "three-spirits": {
    speaker:"traveler",
    opening:"你还记得与谁同行吗？",
    handoff:"把手记翻回来，城门下是谁递来的本子？塔边又是谁请你坐下？也给眼前的我留一格吧。",
  },
};

function missionDialogue(game:Game,task:Mission,npc:Character) {
  const line=npc.opening_line?.trim();
  if(game.id!=="demo" || game.version!==1 || !Object.hasOwn(originalLines,task.key)) return line;
  const original=originalLines[task.key as keyof typeof originalLines];
  return npc.key===original.speaker && line===original.opening ? line+original.handoff : line;
}

type BriefingProps = {
  game:Game;
  task:Mission;
  compact?:boolean;
};

export default function MissionBriefing({game,task,compact=false}:BriefingProps) {
  const {session,visit,progress}=useVisitor();
  const visible=useRef<HTMLElement>(null);
  useEffect(()=>{const node=visible.current;if(!node||progress?.clues.includes(task.key))return;const observer=new IntersectionObserver(items=>{if(items.some(item=>item.isIntersecting)){visit(task.key);observer.disconnect();}});observer.observe(node);return ()=>observer.disconnect();},[task.key,visit,progress]);
  if(!session || session.game_id!==game.id || session.game.version!==game.version || task.is_locked) return null;
  if(session.current_task_id!==task.id && !session.completed_task_ids.includes(task.id)) return null;

  const npc=missionNpc(game,task);
  const dialogue=npc && missionDialogue(game,task,npc);
  const opening=game.missions[0]?.id===task.id ? game.game.opening_story?.trim() : "";
  const narrative=task.narrative?.trim();
  return <section ref={visible} className={"mission-briefing"+(compact?" briefing-compact":"")} aria-label="本关剧情与线索">
    {(npc || opening || narrative) && <div className="briefing-story" role="group" aria-label="任务交接">
      {npc && <div className="briefing-speaker">
        <span className="game-avatar"><Image src={portrait(game,npc)} alt="" width={72} height={90}/></span>
        <strong>{npc.name}</strong>{npc.role && <span>{npc.role}</span>}
      </div>}
      {opening && <p className="briefing-direction">{opening}</p>}
      {narrative && narrative!==opening && <p className="briefing-direction">{narrative}</p>}
      {dialogue && <blockquote>{dialogue}</blockquote>}
    </div>}
    <TaskClues task={task}/>
  </section>;
}
