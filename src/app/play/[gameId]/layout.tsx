import VisitorProvider from "@/components/game/VisitorContext";
export default async function GameLayout({params,children}:{params:Promise<{gameId:string}>;children:React.ReactNode}) {
  const {gameId}=await params;
  return <VisitorProvider key={gameId} gameId={gameId}>{children}</VisitorProvider>;
}

export function generateStaticParams(){return ["demo","mystery","preview"].map(gameId=>({gameId}));}
