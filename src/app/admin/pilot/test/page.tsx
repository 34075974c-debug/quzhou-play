import PilotTest from "@/components/pilot/PilotTest";
import VisitorProvider from "@/components/game/VisitorContext";
export default function Page(){return <VisitorProvider gameId="demo"><PilotTest/></VisitorProvider>;}