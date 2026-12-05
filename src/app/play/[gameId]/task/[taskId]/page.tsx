import Explore from "@/components/game/Explore";
export const metadata={title:"探索任务"};
export default async function TaskPage({params}:{params:Promise<{taskId:string}>}) {
  const {taskId}=await params;
  return <Explore key={taskId} taskId={taskId}/>;
}

export function generateStaticParams(){return ["ancient-wall","tower-time","three-spirits"].map(taskId=>({taskId}));}
