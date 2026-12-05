"use client";
import {useSearchParams} from "next/navigation";
import GateEntrance from "@/components/home/GateEntrance";
import StationEntry from "@/components/pilot/StationEntry";
import {useVisitor} from "./VisitorContext";
import Characters from "./Characters";
export function Entrance(){const q=useSearchParams();const {base}=useVisitor();return q.has("station")&&base==="/play/demo"?<StationEntry code={q.get("station")||""} test={q.get("test")==="1"}/>:<GateEntrance initialGuide={q.get("guide")??undefined}/>}
export function Identity(){const q=useSearchParams();return <Characters scan={q.get("scan")??undefined} test={q.get("test")==="1"} taskId={q.get("task")??undefined} backpack={q.get("backpack")==="1"}/>}