import {type Campaign,knowledge,playerRoles} from "./campaign";
import {current,type Progress} from "@/engine/local-game";
import {npcs} from "@/components/game/demo";
export const choices=["你是谁？","这里有什么故事？","我应该寻找什么？","给我一点提示。","接下来去哪里？","我准备好了。"];
export function speak(doc:Campaign,index:number,p:Progress,option:string){
 const c=doc.chapters[index],npc=npcs[index],next=current(doc,p),done=p.done.includes(c.key),role=playerRoles.find(r=>r.id===p.role)?.title;
 if(!done&&next?.key!==c.key)return "这一页手札尚未开启。先去完成「"+next?.title+"」，我们再见面。";
 if(option===choices[0])return role+"，我是"+npc.name+"。"+npc.description+" 我是取材于民间传说的游戏角色。";
 if(option===choices[1])return knowledge[c.source].summary+(index===2?" 三怪属于民间传说，手札中的对白为游戏原创。":"");
 if(done){
   if(!next)return ["三印齐备。把手札翻到最后一页，让城门为你作证。","最后一页已不缺字了。去收藏手札读结局吧。","印记凑齐啦！快去收藏手札，看看你的古城称号。"][index];
   const waiting=npcs[doc.chapters.indexOf(next)].name;
   return index===0?"城墙印已经替你盖好。去找"+waiting+"，翻开「"+next.title+"」。":"这段年月已经排清。让"+waiting+"陪你读「"+next.title+"」吧。";
 }
 if(option===choices[4])return [
   "先留在城门。翻开「"+c.title+"」，看清眼前的线索再落笔。",
   "别急着翻页。「"+c.title+"」里的纸签还等你排回原位。",
   "就在这儿！把「"+c.title+"」里的线索拼齐，我等着替你盖印。"
 ][index];
 if(option===choices[3])return (p.errors[c.key]>=2?"先停一停，我们把线索拆开看。":p.errors[c.key]?"刚才那一步还差一点。":"我给你留了一条线索。")+c.hint;
 if(option===choices[2])return c.story+" "+c.hint;
 if(option===choices[5])return "翻到「"+c.title+"」。"+c.question;
 return c.line;
}