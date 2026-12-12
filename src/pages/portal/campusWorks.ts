import { portalAsset } from "./asset";

export interface CampusWork {
  id: string;
  title: string;
  category: string;
  desc: string;
  blurb: string;
  video: string;
  poster: string;
  tags: string[];
}

export const campusWorks: CampusWork[] = [
  {
    id: "stone-bay",
    title: "Stone Bay",
    category: "AI 影像实验",
    desc: "开放海岸空间与人物关系的 AI 影像实验，以影像化方式呈现校园团队对空间、人物与情绪节奏的探索。",
    blurb: "开放海岸空间与人物关系的 AI 影像实验。",
    video: portalAsset("campus-work-stone-bay.mp4?v=20260703-1147"),
    poster: portalAsset("campus-work-stone-bay-poster.webp?v=20260703-1156"),
    tags: ["优秀高校作品", "AI 影像实验", "原创短片"],
  },
  {
    id: "furry-uniform",
    title: "Furry Uniform",
    category: "虚拟偶像",
    desc: "虚拟女团形象、服装设定与舞台视觉概念片，展示校园团队在数字角色与视觉包装上的 AIGC 创作能力。",
    blurb: "虚拟女团形象、服装设定与舞台视觉概念片。",
    video: portalAsset("campus-work-furry-uniform.mp4?v=20260703-1128"),
    poster: portalAsset("campus-work-furry-uniform-poster.webp?v=20260703-1156"),
    tags: ["优秀高校作品", "虚拟偶像", "概念片"],
  },
  {
    id: "zhenguan",
    title: "镇关",
    category: "非遗影像",
    desc: "以非遗题材为核心的 AIGC 特别短片，将传统文化意象、人物叙事与 AI 影像生成流程结合。",
    blurb: "以非遗题材为核心的 AIGC 特别短片。",
    video: portalAsset("campus-work-zhenguan-aigc-heritage.mp4?v=20260703-1127"),
    poster: portalAsset("campus-work-zhenguan-aigc-heritage-poster.webp?v=20260703-1156"),
    tags: ["优秀高校作品", "非遗影像", "AIGC 短片"],
  },
  {
    id: "longmen",
    title: "龙门无归客",
    category: "东方幻想",
    desc: "东方武侠气质与幻想叙事融合的 AI 短片，呈现国风美学、动作想象和场景调度的综合实验。",
    blurb: "东方武侠气质与幻想叙事融合的 AI 短片。",
    video: portalAsset("campus-work-longmen-no-return.mp4?v=20260703-1125"),
    poster: portalAsset("campus-work-longmen-no-return-poster.webp?v=20260703-1156"),
    tags: ["优秀高校作品", "东方幻想", "国风短片"],
  },
];

export function findCampusWork(id?: string) {
  return campusWorks.find((work) => work.id === id) || campusWorks[0];
}
