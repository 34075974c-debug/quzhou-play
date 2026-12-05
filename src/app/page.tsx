import VisitorProvider from "@/components/game/VisitorContext";
import GateEntrance from "@/components/home/GateEntrance";
export default function Page(){return <VisitorProvider gameId="demo" prerenderEntrance><GateEntrance/></VisitorProvider>}
