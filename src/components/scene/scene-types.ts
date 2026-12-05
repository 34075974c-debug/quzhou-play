export type Landmark = "gate" | "wall" | "stele";
export type SceneState = "loading" | "ready" | "partial" | "fallback";

export interface SceneSettings {
  active?: Landmark | null;
  entering?: boolean;
  materialView?: boolean;
}

export const landmarks = {
  gate: { name: "古城门", number: "01", x: .663, y: .593 },
  wall: { name: "古城墙", number: "02", x: .421, y: .541 },
  stele: { name: "特殊石碑", number: "03", x: .887, y: .603 },
} as const;

export interface SceneController {
  state: "ready" | "partial";
  update: (settings: SceneSettings) => void;
  focus: (id: Landmark) => void;
  dispose: () => void;
}
