"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { beginNavigation, QuestLink as Link } from "@/components/ui/QuestNavigation";
import { ArrowUpRight, ScrollText } from "lucide-react";
import { GameHeader, GameNav, PlayerBar, SectionTitle } from "./GameShell";
import JournalDialog, { type PanelKind } from "./JournalDialog";
import { FieldRoute } from "@/components/pilot/StationEntry";
import Challenge from "./Challenge";
import { missionNpc } from "./MissionBriefing";
import { GuideReading, PlaceIntroduction, placeForMission } from "./ScenicGuide";
import Dialog from "@/components/ui/Dialog";
import Atlas3D, { type AtlasLocation } from "./Atlas3D";
import "./atlas3d.css";
import { useVisitor } from "./VisitorContext";
import { isOriginalTowerTimeline, missionPlace, missionType, type Game, type Mission } from "./visitor";

function markerSlot(game: Game, task: Mission) {
  if (!task.location_id || task.location_id === "market") return 2;
  return missionPlace(game, task).includes("塔") ? 1 : 0;
}
const markerSlots = [0, 1, 2];
const factual: Record<string, string> = { verified: "文化资料", folklore: "民间传说", fictional: "原创剧情", pending: "待核实资料" };

export default function Explore({ taskId, missionIndex }: { taskId?: string; missionIndex?: number }) {
  const { base, game, session, visit, progress } = useVisitor();
  const challengeOpen = !!taskId;
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<string, string[]>>({});
  const stationStart = useRef<HTMLDivElement>(null);
  const [selected, select] = useState(taskId ?? (missionIndex !== undefined ? game.missions[missionIndex]?.id : session?.current_task_id) ?? game.missions[0]?.id ?? "");
  const [panel, open] = useState<PanelKind>(null);
  const active = game.missions.find(m => m.id === selected)
    || (taskId ? game.missions.find(m => m.id === taskId) : undefined)
    || (missionIndex !== undefined ? game.missions[missionIndex] : undefined)
    || game.missions.find(m => m.id === session?.current_task_id)
    || game.missions[0];

  if (taskId && !game.missions.some(m => m.id === taskId)) {
    return <div className="game-screen"><GameHeader section="探索任务" /><main className="game-frame"><h1>这项任务不存在</h1><Link className="game-inline" href={base + "/explore"}>返回探索地图</Link></main></div>;
  }

  const npc = active && missionNpc(game, active);
  const groups = markerSlots.map(i => game.missions.filter(task => markerSlot(game, task) === i));
  const siblings = active ? groups[markerSlot(game, active)] : [];
  const place = active && placeForMission(game, active);
  const introduction = place && <PlaceIntroduction name={place.name} summary={place.summary} />;
  const reading = place?.guide && <GuideReading compact showObservation={false} guide={place.guide} />;

  const locations = useMemo<AtlasLocation[]>(() => groups.flatMap((list, slot) => {
    if (!list.length) return [];
    const point = list.find(m => m.id === active?.id) || list[0];
    return [{
      slot,
      id: point.id,
      name: placeForMission(game, point).name,
      status: point.is_completed ? "completed" : point.is_locked ? "locked" : progress?.visited.includes(point.key) ? "in_progress" : "available",
    }];
  }), [game, active?.id, progress?.visited]);

  function showStation(next: string) {
    select(next);
    visit(next);
    requestAnimationFrame(() => {
      stationStart.current?.focus({ preventScroll: true });
      stationStart.current?.scrollIntoView({ block: "nearest" });
    });
  }

  function enterLocation(id: string) {
    const point = game.missions.find(m => m.id === id);
    if (!point || point.is_locked) return;
    select(id);
    visit(point.key);
    const destination = base + "/task/" + id;
    beginNavigation(destination);
    router.push(destination, { scroll: false });
  }

  const challenge = active && <Challenge
    key={`task-${active.id}`}
    task={active}
    introduction={<>{introduction}{reading}</>}
    answer={drafts[active.id] ?? []}
    onAnswer={values => setDrafts(previous => ({ ...previous, [active.id]: values }))}
  />;

  return (
    <div className="game-screen" data-quest-route={taskId ? base + "/task/" + taskId : base + "/explore"}>
      <GameHeader section="古城探索" />
      <main className="game-frame game-inner">
        <div className="game-heading-row"><SectionTitle en="EXPLORATION ATLAS" title="古城探索" /><PlayerBar /></div>
        {session?.completed_at && <div className="quest-finished"><strong>{game.game.final_title || "古城探索者"}</strong><span>主线已通关</span><Link className="game-inline" href={base + "/collection"}>查看结局与分享卡<ArrowUpRight size={14} /></Link></div>}

        <div className="game-atlas">
          <div className="game-map game-map-3d" aria-label="可交互的衢州古城三维探索地图">
            <Atlas3D locations={locations} activeId={active?.id} onSelect={enterLocation} />
          </div>
          <aside className="game-fieldnotes">
            {active ? <>
              {siblings.length > 1 && <div className="journal-tabs">{siblings.map(m => <button key={m.id} aria-pressed={m.id === active.id} onClick={() => showStation(m.id)}>{m.title}</button>)}</div>}
              <h2>{place?.name}</h2>
              {!challengeOpen && <a className="game-inline" href="#current-mission">探索本站 · {active.title}<ArrowUpRight size={16} /></a>}
            </> : <p role="status">当前游戏尚无可用任务。</p>}
            <button className="game-inline" onClick={() => open("missions")}>翻开任务手札<ArrowUpRight size={16} /></button>
          </aside>
        </div>

        {!challengeOpen && active && <section className="atlas-mission" aria-labelledby="mission-title">
          <div id="current-mission" ref={stationStart} className="station-start" tabIndex={-1}>
            <div className="game-note-label"><ScrollText size={16} />任务手札</div>
            <small className="game-kicker">{isOriginalTowerTimeline(game, active) ? "景区年表" : factual[active.factual_status]} · {missionType[active.mission_type]} · {active.points} 积分</small>
            <h2 id="mission-title">{active.title}</h2>
          </div>
          {challenge}
        </section>}

        {base === "/play/demo" && !challengeOpen && <FieldRoute />}
        <GameNav current="explore" onNpc={() => open("npc")} onMission={() => open("missions")} />
        {challengeOpen && active && <Dialog title={active.title} label="探索手札" onClose={() => {
          const map = base + "/explore/";
          beginNavigation(map);
          router.replace(map, { scroll: false });
        }}>{challenge}</Dialog>}
        {panel && <JournalDialog kind={panel} initial={panel === "npc" ? (npc ? game.characters.indexOf(npc) : 0) : game.missions.indexOf(active)}
          currentSelection={session?.current_task_id ? drafts[session.current_task_id] : undefined}
          close={() => { if (active) visit(active.key); open(null); }} />}
      </main>
    </div>
  );
}
