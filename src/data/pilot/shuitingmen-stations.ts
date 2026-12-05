import {sitePath} from "@/lib/site-path";
import {z} from "zod";
import initial from "../../../public/pilot/stations.json";
export const taskIds=["ancient-wall","tower-time","three-spirits"] as const;
export const npcIds=["guardian","weaver","traveler"] as const;
export const npcNames=["独角怪","白布怪","鸭怪"];
export const taskNames=["古城之门","千年塔影","三怪寻踪"];
export const types={outdoor_public:"公共户外",approved_display:"许可展示区",partner_shop:"合作商户",staff_held_card:"手持任务卡"};
export const checks={pending:"待实地核验",field_verified:"已实地核验",temporarily_unavailable:"临时关闭"};
export const permits={not_requested:"尚未申请",pending:"待批复",approved:"已取得许可",rejected:"未获许可"};
const line=z.string().trim().min(1).max(350);
export const liveOrigin=(raw:string)=>{
 try{const u=new URL(raw);return u.protocol==="https:" && u.pathname==="/" && !u.port && !u.search && !u.hash && !u.username && !u.password && /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i.test(u.hostname) && !/\.(?:local|test|invalid|example|localhost|internal)$/i.test(u.hostname)?u.origin:"";}catch{return "";}
};
const schema=z.object({version:z.literal(1),siteUrl:z.string().refine(s=>!s||!!liveOrigin(s),"请输入长期使用的 HTTPS 根域名"),stations:z.array(z.object({
 stationId:z.enum(["gate","tower","final"]),stationName:line,gameId:z.literal("demo"),taskId:z.enum(taskIds),npcId:z.enum(npcIds),description:line,place:line,accessInstructions:line,observableFeatures:line,safetyNotice:line,
 latitude:z.number().min(-90).max(90).nullable(),longitude:z.number().min(-180).max(180).nullable(),locationType:z.enum(["outdoor_public","approved_display","partner_shop","staff_held_card"]),verificationStatus:z.enum(["pending","field_verified","temporarily_unavailable"]),permissionStatus:z.enum(["not_requested","pending","approved","rejected"]),lastVerifiedAt:z.iso.date().nullable(),qrUrl:z.string().regex(/^\/play\/demo\/\?station=[a-z][a-z0-9-]{0,39}$/),enabled:z.boolean()
})).length(3)}).superRefine((v,c)=>{
 for(const k of ["stationId","taskId","qrUrl"] as const)if(new Set(v.stations.map(s=>s[k])).size!==3)c.addIssue({code:"custom",message:"点位、任务与扫码入口须各自唯一"});
 for(const s of v.stations)if((s.latitude===null)!==(s.longitude===null)||((s.verificationStatus==="field_verified"||s.latitude!==null)&&!s.lastVerifiedAt)||s.npcId!==npcIds[taskIds.indexOf(s.taskId)])c.addIssue({code:"custom",message:"请核对任务引路人、实地核验日期与坐标"});
});
export type PilotConfig=z.infer<typeof schema>;
export type Station=PilotConfig["stations"][number];
export const defaults=schema.parse(initial);
export const draftKey="qu-quest:pilot:stations:1";
export const checked=(input:unknown)=>schema.parse(input);
export function draft(){const raw=localStorage.getItem(draftKey);return raw?checked(JSON.parse(raw)):null;}
export async function published(){const res=await fetch(sitePath("/pilot/stations.json"),{cache:"no-store",signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error("点位手札暂时无法读取");return checked(await res.json());}
export function active(s:Station){return s.enabled&&s.verificationStatus!=="temporarily_unavailable";}
export function confirmed(s:Station){return active(s)&&s.verificationStatus==="field_verified"&&s.permissionStatus==="approved";}
export function saveFile(name:string,body:unknown){const url=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
