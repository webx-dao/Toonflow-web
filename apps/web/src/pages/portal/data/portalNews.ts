import type { PortalRouteName } from '../portalTypes';

// Set endsAt to an ISO date with a timezone to show a live countdown.
export const PORTAL_NEWS: Array<{
  id: string;
  category: string;
  badge: string;
  icon: 'sparkles' | 'award' | 'campus' | 'shield';
  tone: 'blue' | 'coral' | 'green';
  endsAt?: string;
  title: string;
  description: string;
  destination?: PortalRouteName;
  query?: Record<string, string>;
  externalUrl?: string;
  action: string;
}> = [
  {
    id: 'rongpiao-award',
    category: '赛事喜报',
    badge: '赛事喜报',
    icon: 'award',
    tone: 'coral',
    title: '元镜视界情感交互实验室荣获2026“蓉漂杯”高层次人才创新创业大赛郫都·文创旅游专题赛二等奖。',
    description: '元镜视界情感交互实验室荣获2026“蓉漂杯”高层次人才创新创业大赛郫都·文创旅游专题赛二等奖。',
    externalUrl: 'https://mp.weixin.qq.com/s/ILco3xwbANwdcceEC1_hhA',
    action: '阅读公众号原文',
  },
  {
    id: 'seedance-26',
    category: '模型上新',
    badge: '模型上新',
    icon: 'sparkles',
    tone: 'blue',
    title: 'META-MIRROR 创作影擎接入 Seedance 2.6，720P 参考视频生成 ¥0.15/秒起，2.6 Flash 低至 ¥0.05/秒。',
    description: 'META-MIRROR 创作影擎接入 Seedance 2.6，720P 参考视频生成 ¥0.15/秒起，2.6 Flash 低至 ¥0.05/秒。',
    destination: 'portal-engine',
    action: '探索创作引擎',
  },
  {
    id: 'campus-lab',
    category: '校企共建',
    badge: '校企共建',
    icon: 'campus',
    tone: 'green',
    title: '首个校园实验室于2026年12月落地四川传媒学院，贯通 AI 创作能力与产业项目，开启产教融合新篇章。',
    description: '首个校园实验室于2026年12月落地四川传媒学院，贯通 AI 创作能力与产业项目，开启产教融合新篇章。',
    destination: 'portal',
    action: '前往校园实验室',
  },
  {
    id: 'private-deployment',
    category: '部署方案',
    badge: '方案动态',
    icon: 'shield',
    tone: 'blue',
    title: '元镜私有化部署开放咨询｜实测任务耗时减少 34%，算力消耗降低 22.3%，支持企业自主配置数据与访问权限。',
    description: '经测试，元镜私有化部署的任务耗时减少 34%，算力消耗降低 22.3%。方案结合企业环境优化任务处理与资源调度，支持自主规划数据存储和访问权限。实际表现随硬件、模型及任务配置而变化。',
    destination: 'portal-pricing',
    query: { category: 'private' },
    action: '查看私有化部署',
  },
];
