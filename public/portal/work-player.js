const campusWorks = {
  'stone-bay': {
    title: 'Stone Bay',
    category: 'AI 影像实验',
    desc: '开放海岸空间与人物关系的 AI 影像实验，以影像化方式呈现校园团队对空间、人物与情绪节奏的探索。',
    video: 'assets/campus-work-stone-bay.mp4?v=20260703-1147',
    poster: 'assets/campus-work-stone-bay-poster.webp?v=20260703-1156',
    tags: ['优秀高校作品', 'AI 影像实验', '原创短片']
  },
  'furry-uniform': {
    title: 'Furry Uniform',
    category: '虚拟偶像',
    desc: '虚拟女团形象、服装设定与舞台视觉概念片，展示校园团队在数字角色与视觉包装上的 AIGC 创作能力。',
    video: 'assets/campus-work-furry-uniform.mp4?v=20260703-1128',
    poster: 'assets/campus-work-furry-uniform-poster.webp?v=20260703-1156',
    tags: ['优秀高校作品', '虚拟偶像', '概念片']
  },
  zhenguan: {
    title: '镇关',
    category: '非遗影像',
    desc: '以非遗题材为核心的 AIGC 特别短片，将传统文化意象、人物叙事与 AI 影像生成流程结合。',
    video: 'assets/campus-work-zhenguan-aigc-heritage.mp4?v=20260703-1127',
    poster: 'assets/campus-work-zhenguan-aigc-heritage-poster.webp?v=20260703-1156',
    tags: ['优秀高校作品', '非遗影像', 'AIGC 短片']
  },
  longmen: {
    title: '龙门无归客',
    category: '东方幻想',
    desc: '东方武侠气质与幻想叙事融合的 AI 短片，呈现国风美学、动作想象和场景调度的综合实验。',
    video: 'assets/campus-work-longmen-no-return.mp4?v=20260703-1125',
    poster: 'assets/campus-work-longmen-no-return-poster.webp?v=20260703-1156',
    tags: ['优秀高校作品', '东方幻想', '国风短片']
  }
};

const params = new URLSearchParams(window.location.search);
const currentId = campusWorks[params.get('id')] ? params.get('id') : 'stone-bay';
const currentWork = campusWorks[currentId];

document.title = `${currentWork.title}｜作品播放｜元镜 AI 创作实验室`;
document.querySelector('#work-title').textContent = currentWork.title;
document.querySelector('#work-desc').textContent = currentWork.desc;

const workVideo = document.querySelector('#work-video');
workVideo.src = currentWork.video;
workVideo.poster = currentWork.poster;
workVideo.setAttribute('aria-label', `${currentWork.title} 视频播放器`);

const tags = document.querySelector('#work-tags');
tags.innerHTML = currentWork.tags.map(tag => `<span>${tag}</span>`).join('');

const relatedGrid = document.querySelector('#work-related-grid');
relatedGrid.innerHTML = Object.entries(campusWorks).map(([id, work]) => `
  <a class="${id === currentId ? 'active' : ''}" href="work-player.html?id=${id}">
    <img loading="lazy" decoding="async" src="${work.poster}" alt="${work.title} 预览图">
    <span>${work.category}</span>
    <b>${work.title}</b>
  </a>
`).join('');
