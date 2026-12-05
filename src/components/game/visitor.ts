import {sitePath} from "@/lib/site-path";
export type Character = { id: string; key: string; name: string; role: string; opening_line: string; task_keys?: string[]; visual_description?: string };
export type Mission = {
  id: string; key: string; title: string; description: string; narrative: string; mission_type: string;
  location_id: string | null; factual_status: string; unlock_order: number; points: number; is_online_only: boolean;
  is_locked?: boolean; is_completed?: boolean; question?: string; options?: string[]; hint?: string; safety_note?: string;
};
export type Reward = { id: string; key: string; name: string; description: string; reward_type: string; source_task_key: string | null };
export type Game = {
  id: string; version: number; game: {title:string; subtitle:string; premise:string; opening_story:string; estimated_minutes:number; ending_story?:string; final_title?:string};
  characters: Character[]; missions: Mission[]; rewards: Reward[]; locations: {id:string; name:string; destination_id?:string; description?:string}[];
};
export type Session = {
  id: string; game_id: string; player_role: string; total_points: number; completed_tasks: number; total_tasks: number;
  current_task_id: string | null; completed_at: string | null; completed_task_ids: string[]; reward_ids: string[]; game: Game;
};
export type Completion = { correct: boolean; already_completed: boolean; awarded_points: number; feedback: string; session: Session };
export type Message = {role: "user" | "assistant"; content: string; created_at: string};

export function messageOf(e: unknown) { return e instanceof TypeError ? "连接暂时中断，请重试。" : e instanceof Error ? e.message : "请求失败，请重试。"; }
export function portrait(game:Game, npc:Character) {
  const art = ["guardian", "weaver", "traveler"];
  const name = art.includes(npc.key) ? npc.key : art[Math.max(0, game.characters.findIndex(c => c.id === npc.id)) % art.length];
  return sitePath("/art/game/") + name + ".jpg";
}
export function missionPlace(game:Game, task:Mission) {
  return game.locations.find(p => p.id === task.location_id)?.name ?? (task.is_online_only?"线上剧情":"数字体验");
}
export function isShuitingmenGame(game:Game) {
  return game.locations.some(location=>location.destination_id==="shuitingmen") || game.id==="demo";
}
export function isOriginalTowerTimeline(game:Game,task:Mission) {
  return game.id==="demo" && game.version===1 && task.key==="tower-time" &&
    task.location_id==="tower" && task.mission_type==="ordering" &&
    task.description==="根据本关提供的四张演示线索卡，将天王塔事件从早到晚排列。";
}
export const missionType: Record<string,string> = {single_choice:"单选",multiple_choice:"多选",ordering:"排序",short_answer:"简答"};

