export type GuideKey = "ancient-wall" | "tower-time" | "three-spirits";

export type PlaceGuide = {
  place: string;
  summary: string;
  title: string;
  intro: string;
  sources: { title: string; publisher: string; url: string }[];
  observation: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
};

export const shuitingmenGuides: Record<GuideKey, PlaceGuide> = {
  "ancient-wall": {
    place: "水亭门城墙",
    summary: "水亭门旧称朝京门，开在衢州古城西侧，门外就是衢江。从码头进城的人一抬头，就能望见城门上的碧春楼。早年楼里有一面鼓，天色向晚，鼓声便从这座临江的城楼上传开。",
    title: "一座城门，两段城墙",
    intro: "水亭门也叫朝京门，是衢州古城朝向衢江的一道西门。先看城楼脚下厚实的城台，再把目光往两旁移。城台的南北两端各接着一段城墙，门楼只是这段城防的一部分。\n\n临江的城墙还帮人们挡过洪水。柯城作者叶裕龙记得，二十世纪五十年代一次江水涨到墙脚，居民把装泥沙的麻袋垒进门洞，堵住了江水入城的缺口。",
    sources: [
      { title: "衢州市人民政府办公室关于下达2025年市级政府投资项目计划的通知", publisher: "衢州市人民政府办公室", url: "https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web3084/site/attach/0/467df7c4b2d94d919d499df4cae91dcb.pdf#page=34" },
      { title: "沧桑变迁古城门", publisher: "衢州晚报（柯城新闻网刊载）", url: "https://kcnews.zjol.com.cn/kcnews/system/2013/04/09/016296034.shtml" },
      { title: "水亭街区的历史记忆", publisher: "今日柯城（柯城新闻网刊载）", url: "https://kcnews.zjol.com.cn/kcnews/system/2013/04/24/016356550.shtml" },
    ],
    observation: {
      question: "假如江水已经涨到墙脚，哪一处是当年居民用沙袋堵住的进水口？",
      options: ["城楼最上层的窗洞", "城台下供人通行的门洞", "城墙顶端的垛口"],
      correctIndex: 1,
      explanation: "墙体能挡水，日常让人进出的门洞却留着开口。用沙袋填住这个低处，才把两旁城墙连成一道挡水的屏障。",
    },
  },
  "tower-time": {
    place: "天王塔",
    summary: "天王塔是水亭门内的地标。旧时旅人远远望见塔影，就知道衢州城近了。如今街巷上方的塔是后来复建的。旧塔也留下了痕迹，考古人员曾在原址的塔心地砖下找到古钱。",
    title: "从六个墙角认出旧塔",
    intro: "天王塔曾是衢州人远望家乡的地标。旧塔在1952年拆除，今天抬头看见的是后来复建的塔。要认识当年的砖塔，还可以把视线移到地下。\n\n《衢州政报》项目表的建设年限为2013—2015年，工程资料记载竣工日为2016年1月15日。两项记录指向不同的工程节点。\n\n2013年，衢州市博物馆和市文保所的考古队清理了旧塔塔基。留存的砖墙围出六个面，每边约2.9米。塔心室的地砖下面还发现了古钱。塔身虽已消失，塔脚留下的转角仍能告诉我们它原来的形状。",
    sources: [
      {title:"衢州政报 · 项目58",publisher:"衢州市人民政府",url:"https://zjjcmspublic.oss-cn-hangzhou-zwynet-d01-a.internet.cloud.zj.gov.cn/jcms_files/jcms1/web3084/site/attach/0/51ee11dbfc6347ec823dda9607b271b1.pdf#page=122"},
      { title: "2018年5月4日《今日头条》：衢州古塔文化", publisher: "衢州学院（巫少飞、柴福有）", url: "https://www.qzc.edu.cn/2018/0505/c2849a22930/page.htm" },
      { title: "衢城地标朋友圈！十大历史景观性建筑、十大现代标志性建筑（工程）公布", publisher: "衢州发布（衢州市住建局供稿）", url: "https://www.sohu.com/a/463988328_99977225" },
    ],
    observation: {
      question: "要为出土的砖塔塔基画一张俯视草图，你会选哪种外轮廓？",
      options: ["一圈没有转角的圆", "四条直边围成的方形", "六条直边相接的六边形"],
      correctIndex: 2,
      explanation: "清理出来的砖墙有六个面。沿每一面在纸上画一条边，走回起点时，纸上就留下六边形的塔基轮廓。",
    },
  },
  "three-spirits": {
    place: "水亭街与码头",
    summary: "水亭街紧挨着衢江码头，曾是衢州人做买卖的热闹去处。商人能在这里找茶馆歇脚，也能找专替买卖双方牵线的“牙行”谈生意。今天走进水亭门街区，仍能辨出当年“三街七巷”的格局。",
    title: "一船货怎样走进水亭街",
    intro: "旧时的水亭门，门外是衢江码头，门内的水亭街集中了商铺。商船靠岸卸下货物，货物从水路转上陆路，街口也因此聚起了经营粮食、布匹与山货的商家。\n\n走进老街，会遇到从街面岔开的小巷。地方志资料记载，水亭门街区仍保留着“三街七巷”的格局。试着在心里画张图，把货船画在江边，把店铺画在城里，城门恰好连起这两头。\n\n街坊也讲独角怪、白布怪和鸭怪的民间传说。三位同行者的对白、手札与徽章是本作的原创剧情。",
    sources: [
      {title:"衢州三怪的民间叙事",publisher:"衢州晚报 · 民进中央转载",url:"https://www.mj.org.cn/mjfc/mtjj/202502/t20250227_293972.htm"},
      { title: "古城焕新 有“志”有为", publisher: "方志浙江（中国社会科学网刊载）", url: "https://www.cssn.cn/zjzg/lbt/202507/t20250730_5908172.shtml" },
      { title: "水亭街区的历史记忆", publisher: "今日柯城（柯城新闻网刊载）", url: "https://kcnews.zjol.com.cn/kcnews/system/2013/04/24/016356550.shtml" },
    ],
    observation: {
      question: "给一船货物画旧时的进城路线。从卸船到进店，哪一条走得通？",
      options: ["江边码头 → 水亭门 → 水亭街商铺", "水亭街商铺 → 江边码头 → 水亭门", "水亭门 → 水亭街商铺 → 江边码头"],
      correctIndex: 0,
      explanation: "码头在门外，商街在门内。船货在江边卸下，穿过城门便可送到店铺。码头和商街的距离也解释了买卖为什么聚在这里。",
    },
  },
};

export function getShuitingmenGuide(key: string): PlaceGuide | undefined {
  return Object.hasOwn(shuitingmenGuides, key) ? shuitingmenGuides[key as GuideKey] : undefined;
}
