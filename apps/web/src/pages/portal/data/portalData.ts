export const portalAsset = (file: string) => `/portal/assets/${file}`;

export const MODEL_LOGOS = [
  { file: 'comfyuilogo.png', alt: 'ComfyUI' },
  { file: 'kling-logo.png', alt: '可灵 AI' },
  { file: 'deepseek.png', alt: 'DeepSeek' },
  { file: 'tongyi-wanxiang-logo.png', alt: '通义万相' },
  { file: 'jimeng-logo.png', alt: '即梦 AI' },
];

export const HOME_CAPABILITIES = [
  {
    title: '普惠算力底座',
    desc: '统一接入主流大模型与算力 API，为学生和校内项目提供更低成本、更易管理的创作资源。',
  },
  {
    title: 'AIGC工作流平台',
    desc: '将 ComfyUI、视频生成、数字人和自动化编排整合为统一工作台，帮助学生快速完成从创意到样片的迭代。',
  },
  {
    title: '真实项目实训',
    desc: '把企业真实订单拆解为可执行任务，让学生在客户反馈、导师评审和团队协作中积累可验证作品。',
  },
  {
    title: '成果转化通道',
    desc: '把课程案例、项目原型和成熟作品封装为成果包，形成可推广、可复用、可交易的创新资产。',
  },
];

export const MARKET_SLIDES = [
  {
    title: '教学场景孵化',
    image: 'market-teaching-incubation.webp',
    alt: '教学场景孵化视觉',
    body: '依托“AI教学助手”与“虚拟仿真实训系统”等工具，项目计划每年围绕人工智能应用基础、AIGC内容创作等方向，联合开发3-5门专业课程。通过将企业真实项目转化为教学案例，预计每年可沉淀20-30个高质量教学案例，覆盖AIGC内容创作、数字孪生项目实践等前沿领域，确保教学内容与产业技术周级迭代速度保持同步。',
    stats: [
      { value: '3-5门', label: '专业课程' },
      { value: '20-30个', label: '高质量教学案例' },
    ],
  },
  {
    title: '项目实践验证',
    image: 'market-project-practice.webp',
    alt: '项目实践验证视觉',
    body: '实验室构建了“校内练兵、市场买单”的实战机制，每年预计承接并转化20-30个真实商业需求。学生团队在企业导师指导下，利用AIGC工作流平台进行原型开发与测试，预计每年产出50-100件实践作品，并力争将学生相关岗位就业匹配度提升20%-30%，直接解决简历标签化与能力证明薄弱的痛点。',
    stats: [
      { value: '20-30个', label: '真实商业需求' },
      { value: '50-100件', label: '实践作品' },
      { value: '20%-30%', label: '岗位匹配提升' },
    ],
  },
  {
    title: '成果标准化',
    image: 'market-result-standardization.webp',
    alt: '成果标准化视觉',
    body: '项目建立了从原型到成果的标准化封装流程，预计每年将5-8个成熟项目整理为可复制的“成果包”。这些成果包包含课程资源、软件工具、案例库及数据集等，并推动3-5项成果转化与推广，形成“需求提出-联合研发-场景验证-成果转化”的标准化闭环机制。',
    stats: [
      { value: '5-8个', label: '成熟成果包' },
      { value: '3-5项', label: '成果转化推广' },
    ],
  },
  {
    title: '校企联合推广',
    image: 'market-school-enterprise-promotion.webp',
    alt: '校企联合推广视觉',
    body: '通过共建共管机制，每年计划向校内其他专业及兄弟院校推广10-15个成熟的项目原型与教学工具。同时，依托“AI畅想家”沙龙及行业生态圈，每年举办150+场技术与艺术交叉沙龙，链接1200+行业达人，将实验室打造为区域性的“AI+影视”产业标杆及数字技术工程师培育基地。',
    stats: [
      { value: '10-15个', label: '推广项目原型' },
      { value: '150+场', label: '跨界沙龙' },
      { value: '1200+人', label: '行业达人链接' },
    ],
  },
];

export const WORKSPACE_NAV = [
  { id: 'create' as const, icon: '✦', label: '线上创作' },
  { id: 'works' as const, icon: '▧', label: '我的作品' },
  { id: 'teacher' as const, icon: '◫', label: '老师点评' },
  { id: 'team' as const, icon: '◎', label: '团队共创' },
  { id: 'projects' as const, icon: '◇', label: '共研项目' },
  { id: 'membership' as const, icon: '◉', label: '会员中心' },
];

export const WORKSPACE_TOOLS = [
  { name: '图像生成', icon: '✦', placeholder: '描述你想创作的画面、主体、构图、光影与风格...' },
  { name: '视频生成', icon: '▷', placeholder: '描述镜头运动、场景变化、角色动作与情绪氛围...' },
  { name: '智能分镜', icon: '▦', placeholder: '输入一段剧情梗概，自动拆分为连续镜头表与景别规划...' },
  { name: '数字人', icon: '◉', placeholder: '描述虚拟角色外形、服装特征、口播文案与情绪语气...' },
];

export const SAMPLE_PROMPTS = [
  '赛博朋克雨夜下的东方古城街巷，青石板倒映霓虹灯笼，电影级广角镜头，低饱和青橙色调',
  '黎明时刻的云端图书馆，无数漂浮书页与玻璃穹顶折射金色晨光，吉卜力手绘动画风格',
  '岭南醒狮非遗少年特写，传统刺绣金属质感与未来全息光影结合，棚拍柔光，85mm 人像镜头',
  '深海观测站窗外的发光鲸群游过，冷蓝水体与暖黄舱内仪表灯形成强烈对比，史诗科幻质感',
];

export const PLANS = {
  standard: { name: '标准版', price: 39, credits: 700 },
  advanced: { name: '进阶版', price: 169, credits: 4600 },
  pro: { name: '高级版', price: 599, credits: 16300 },
} as const;

export const ENGINE_PIPELINE_STEPS = [
  {
    no: '01',
    kicker: '01 / SCRIPT ANALYSIS',
    title: '超长剧本工业化拆解',
    summary: '长故事转成可执行镜头任务。',
    desc: '把长篇故事拆分为场景、角色、事件、时空线索与镜头任务，让后续分镜和视频生成有清晰的结构输入。',
    detail: '系统先识别人物关系和剧情节奏，再生成可追踪的任务清单，适合课程项目、短剧项目和系列化内容生产。',
    tags: ['场景拆分', '角色抽取', '时间线', '镜头任务'],
    preview: 'script',
    lines: [
      { label: '场景', value: '18 个段落' },
      { label: '角色', value: '7 组关系' },
      { label: '镜头', value: '64 条任务' },
    ],
  },
  {
    no: '02',
    kicker: '02 / PROJECT PRODUCING',
    title: '项目级制片管理',
    summary: '用看板管理剧集、任务和协作进度。',
    desc: '围绕集数、资产、成员、审核与交付节点组织进度，让教学项目和真实商业需求进入同一套制片看板。',
    detail: '每个创作环节都能对应负责人、状态和版本记录，团队可以快速确认当前堵点与下一步交付。',
    tags: ['项目看板', '多人协作', '任务状态', '版本审核'],
    preview: 'project',
    lines: [
      { label: '第 12 集', value: '62% 进行中' },
      { label: '剧本', value: '已完成' },
      { label: '分镜', value: '审核中' },
      { label: '渲染', value: '排队中' },
    ],
  },
  {
    no: '03',
    kicker: '03 / ASSET LIBRARY',
    title: '资产化沉淀',
    summary: '把一次创作沉淀成可复用资产库。',
    desc: '角色、场景、道具、镜头模板、提示词与参考图统一沉淀为项目资产，支持复用、检索和团队共享。',
    detail: '创作过程不再只产出单张图或单条视频，而是形成可继续训练、复用和交付的资产包。',
    tags: ['角色库', '场景库', '提示词', '模板复用'],
    preview: 'asset',
    lines: [
      { label: '角色资产', value: '24 个' },
      { label: '场景资产', value: '16 组' },
      { label: '镜头模板', value: '38 条' },
      { label: '提示词', value: '可追溯' },
    ],
  },
  {
    no: '04',
    kicker: '04 / CONSISTENCY ENGINE',
    title: '一致性引擎',
    summary: '控制角色、画风和场景的连续性。',
    desc: '围绕角色身份、服装、画风、场景和镜头语言建立一致性约束，减少连续镜头中的人物与视觉跳变。',
    detail: '适合短剧、动画、广告片等多镜头生产场景，让角色从分镜到成片都保持统一识别度。',
    tags: ['角色锁定', '风格锁定', '场景连续', '镜头约束'],
    preview: 'consistency',
    lines: [
      { label: '身份锁定', value: '已开启' },
      { label: '服饰一致', value: '96%' },
      { label: '画风一致', value: '93%' },
      { label: '场景连续', value: '校验通过' },
    ],
  },
  {
    no: '05',
    kicker: '05 / SHOT CONTINUITY',
    title: '专业分镜+镜头连贯',
    summary: '把创意转成连续可拍的镜头表。',
    desc: '把景别、运镜、时长、转场和节奏组织成分镜计划，帮助视频生成更接近专业影视制作流程。',
    detail: '从文字脚本到镜头表，再到画面生成和剪辑节奏，保证每个镜头都有明确的叙事功能。',
    tags: ['景别规划', '运镜设计', '转场节奏', '镜头表'],
    preview: 'shot',
    lines: [
      { label: '景别', value: '中近景' },
      { label: '运镜', value: '推轨' },
      { label: '时长', value: '4.2s' },
      { label: '转场', value: '动作匹配' },
    ],
  },
];

export const FILM_STYLES = [
  { className: 'style-cyber', title: '赛博朋克霓虹', desc: '高反差城市夜景、霓虹光源、冷暖撞色。' },
  { className: 'style-film', title: '电影胶片质感', desc: '颗粒、柔和高光、复古色温与宽容度。' },
  { className: 'style-ink', title: '国风水墨影像', desc: '留白、淡墨层次、东方构图与诗性运动。' },
  { className: 'style-anime', title: '日系动画电影', desc: '清透天空、柔和人物光、手绘背景氛围。' },
  { className: 'style-hk', title: '港风霓虹街景', desc: '潮湿街道、招牌光影、胶片年代感。' },
  { className: 'style-noir', title: '黑白犯罪片', desc: '硬光阴影、低调布光、强烈人物轮廓。' },
  { className: 'style-fantasy', title: '史诗奇幻', desc: '宏大场景、体积光、古典服饰与史诗构图。' },
  { className: 'style-space', title: '科幻太空', desc: '深空蓝黑、舱内冷光、未来工业细节。' },
];

export const IP_SUPPORT_CARDS = [
  {
    no: '01',
    title: 'AI 创作工具与算力',
    desc: '开放角色稳定生成、AI 编剧、分镜、数字人、配音与质检能力，并配套 Token 补贴和本地 LoRA 训练。',
    image: 'ip-support-tools-compute.webp',
    alt: 'AI 创作工具与算力视觉',
  },
  {
    no: '02',
    title: '平台商单与品牌共创',
    desc: '对接短剧、品牌定制、虚拟偶像短视频和文旅数字 IP 订单，让校园团队参与真实交付。',
    image: 'ip-support-orders-brand.webp',
    alt: '平台商单与品牌共创视觉',
  },
  {
    no: '03',
    title: '版权确权与项目履历',
    desc: '协助作品版权、软著、专利和区块链存证，并沉淀可验证的项目贡献画像。',
    image: 'ip-support-copyright-profile.webp',
    alt: '版权确权与项目履历视觉',
  },
  {
    no: '04',
    title: '导师陪跑与创业通道',
    desc: '引入产业导师、AI 创意沙龙和职业认证资源，成熟项目进入企业签约与园区入驻通道。',
    image: 'ip-support-mentor-startup.webp',
    alt: '导师陪跑与创业通道视觉',
  },
];

export const IP_PROJECTS = [
  {
    no: '01',
    cover: 'ip-cover-1',
    kind: '都市情感短剧',
    status: '样片打磨中',
    progressLabel: '孵化进度 65%',
    title: '凌晨三点的母亲',
    desc: '已完成剧本与概念样片，正在招募剪辑、声音和视觉方向学生。',
    width: '65%',
  },
  {
    no: '02',
    cover: 'ip-cover-2',
    kind: '现实成长题材',
    status: '剧本开发中',
    progressLabel: '孵化进度 35%',
    title: '逆风继承人',
    desc: '正在进行人物设定和分集大纲开发，开放编剧与分镜方向报名。',
    width: '35%',
  },
  {
    no: '03',
    cover: 'ip-cover-3',
    kind: '青年轻喜剧',
    status: '视觉开发中',
    progressLabel: '孵化进度 50%',
    title: '云端小卖部',
    desc: '角色与场景风格已确定，开放 AI 影像、动画和音乐方向报名。',
    width: '50%',
  },
  {
    no: '04',
    cover: 'ip-cover-4',
    kind: '东方幻想叙事',
    status: '团队招募中',
    progressLabel: '孵化进度 25%',
    title: '月河旧梦',
    desc: '项目完成选题评估，正在招募导演、视觉设计和后期制作成员。',
    width: '25%',
  },
];

export interface CampusWork {
  id: string;
  title: string;
  category: string;
  desc: string;
  blurb: string;
  poster: string;
  tags: string[];
  duration: string;
}

export const CAMPUS_WORKS: CampusWork[] = [
  {
    id: 'stone-bay',
    title: 'Stone Bay',
    category: 'AI 影像实验',
    desc: '开放海岸空间与人物关系的 AI 影像实验，以影像化方式呈现校园团队对空间、人物与情绪节奏的探索。',
    blurb: '开放海岸空间与人物关系的 AI 影像实验。',
    poster: portalAsset('campus-work-stone-bay-poster.webp'),
    tags: ['优秀高校作品', 'AI 影像实验', '原创短片'],
    duration: '03:18',
  },
  {
    id: 'furry-uniform',
    title: 'Furry Uniform',
    category: '虚拟偶像',
    desc: '虚拟女团形象、服装设定与舞台视觉概念片，展示校园团队在数字角色与视觉包装上的 AIGC 创作能力。',
    blurb: '虚拟女团形象、服装设定与舞台视觉概念片。',
    poster: portalAsset('campus-work-furry-uniform-poster.webp'),
    tags: ['优秀高校作品', '虚拟偶像', '概念片'],
    duration: '02:45',
  },
  {
    id: 'zhenguan',
    title: '镇关',
    category: '非遗影像',
    desc: '以非遗题材为核心的 AIGC 特别短片，将传统文化意象、人物叙事与 AI 影像生成流程结合。',
    blurb: '以非遗题材为核心的 AIGC 特别短片。',
    poster: portalAsset('campus-work-zhenguan-aigc-heritage-poster.webp'),
    tags: ['优秀高校作品', '非遗影像', 'AIGC 短片'],
    duration: '04:06',
  },
  {
    id: 'longmen',
    title: '龙门无归客',
    category: '东方幻想',
    desc: '东方武侠气质与幻想叙事融合的 AI 短片，呈现国风美学、动作想象和场景调度的综合实验。',
    blurb: '东方武侠气质与幻想叙事融合的 AI 短片。',
    poster: portalAsset('campus-work-longmen-no-return-poster.webp'),
    tags: ['优秀高校作品', '东方幻想', '国风短片'],
    duration: '03:52',
  },
];

export interface StudentWork {
  id: string;
  category: 'video' | 'design' | 'animation' | 'culture';
  likes: number;
  date: number;
  order: number;
  art: string;
  cover: string;
  tag: string;
  schoolMark: string;
  school: string;
  title: string;
  desc: string;
  author: string;
}

export const INITIAL_STUDENT_WORKS: StudentWork[] = [
  {
    id: 'work-1',
    category: 'video',
    likes: 326,
    date: 8,
    order: 1,
    art: 'work-art-1',
    cover: 'student-work-cover-01.webp',
    tag: 'AI 影像短片',
    schoolMark: '传',
    school: '中国传媒大学',
    title: '云上城：未来东方叙事',
    desc: '以 AI 分镜与视频生成完成的城市概念短片。',
    author: '@镜头之外',
  },
  {
    id: 'work-2',
    category: 'design',
    likes: 218,
    date: 6,
    order: 2,
    art: 'work-art-2',
    cover: 'student-work-cover-02.webp',
    tag: '视觉设计',
    schoolMark: '央',
    school: '中央美术学院',
    title: '生长的文字',
    desc: '生成式字体与动态视觉系统实验。',
    author: '@文字场',
  },
  {
    id: 'work-3',
    category: 'animation',
    likes: 441,
    date: 7,
    order: 3,
    art: 'work-art-3',
    cover: 'student-work-cover-03.webp',
    tag: '角色与动画',
    schoolMark: '电',
    school: '北京电影学院',
    title: '山海新生：神兽角色志',
    desc: '传统神话角色的 AI 概念设定与动画测试。',
    author: '@造梦小组',
  },
  {
    id: 'work-4',
    category: 'culture',
    likes: 176,
    date: 5,
    order: 4,
    art: 'work-art-4',
    cover: 'student-work-cover-04.webp',
    tag: '非遗数字化',
    schoolMark: '广',
    school: '广州美术学院',
    title: '醒狮数字图谱',
    desc: '以生成式视觉重构岭南醒狮纹样。',
    author: '@岭南像素',
  },
  {
    id: 'work-5',
    category: 'video',
    likes: 289,
    date: 4,
    order: 5,
    art: 'work-art-5',
    cover: 'student-work-cover-05.webp',
    tag: '实验影像',
    schoolMark: '上',
    school: '上海视觉艺术学院',
    title: '潮汐之后',
    desc: '关于记忆与海岸城市的 AI 实验影像。',
    author: '@蓝色档案',
  },
  {
    id: 'work-6',
    category: 'animation',
    likes: 198,
    date: 3,
    order: 6,
    art: 'work-art-6',
    cover: 'student-work-cover-06.webp',
    tag: '数字角色',
    schoolMark: '川',
    school: '四川美术学院',
    title: '雾都夜行者',
    desc: '重庆城市文化主题的数字角色与场景设计。',
    author: '@山城造物',
  },
  {
    id: 'work-7',
    category: 'culture',
    likes: 352,
    date: 9,
    order: 7,
    art: 'work-art-7',
    cover: 'student-work-cover-07.webp',
    tag: '文旅影像',
    schoolMark: '南',
    school: '南京艺术学院',
    title: '金陵十二时辰',
    desc: '城市文化 IP 与 AI 影像叙事联合创作。',
    author: '@金陵映像',
  },
  {
    id: 'work-8',
    category: 'design',
    likes: 145,
    date: 10,
    order: 8,
    art: 'work-art-8',
    cover: 'student-work-cover-08.webp',
    tag: '品牌视觉',
    schoolMark: '鲁',
    school: '鲁迅美术学院',
    title: '新东方日常',
    desc: '传统生活器物的 AI 品牌视觉焕新。',
    author: '@日常研究所',
  },
];

export const MEMBERSHIP_PLANS = [
  {
    id: 'trial',
    name: '体验版',
    intro: '适合轻量试用与每日登录领取积分。',
    price: '¥0',
    meta: '',
    metaSub: '',
    action: '免费体验',
    buttonClass: 'outline-button full',
    cardClass: 'trial-plan',
    badgeClass: '',
    badge: '',
    items: ['云端存储空间 1GB', '登录每日赠送 20 积分，每日零点清零'],
  },
  {
    id: 'standard',
    name: '标准版',
    intro: '¥39 元/月，次月续费 ¥66，可随时取消。',
    price: '¥39',
    meta: '700 积分/月',
    metaSub: '最多生成 6000 张图片 | 300 个视频',
    action: '开通标准版',
    buttonClass: 'dark-button full',
    cardClass: 'online-plan',
    badgeClass: 'online-popular',
    badge: '入门推荐',
    items: [
      '3 个并发任务',
      '云端存储空间 5GB',
      '去除品牌水印，商用无忧',
      '会员专享无限次加速',
      '登录每日赠送 20 积分',
      '校园专属 API 通道',
      '实验室导师专业作品指导',
      '每月数字创作分享会',
    ],
  },
  {
    id: 'advanced',
    name: '进阶版',
    intro: '¥169/月，次月续费 ¥199，可随时取消。',
    price: '¥169',
    meta: '4600 积分/月',
    metaSub: '最多生成 18400 张图片 | 920 个视频',
    action: '开通进阶版',
    buttonClass: 'dark-button full',
    cardClass: '',
    badgeClass: '',
    badge: '',
    items: [
      '5 个并发任务',
      '云端存储空间 10GB',
      '去除品牌水印，商用无忧',
      '会员专享无限次加速',
      '登录每日赠送 20 积分',
      '校园专属 API 通道',
      '实验室导师专业作品指导',
      'AIGC 证书认证折扣',
      '每月数字创作分享会',
      '线下商单对接优先对接权',
    ],
  },
  {
    id: 'pro',
    name: '高级版',
    intro: '¥599/月，次月续费 ¥669，可随时取消。',
    price: '¥599',
    meta: '16300 积分/月',
    metaSub: '最多生成 65200 张图片 | 3260 个视频',
    action: '开通高级版',
    buttonClass: 'primary-button full',
    cardClass: '',
    badgeClass: '',
    badge: '',
    items: [
      '10 个并发任务',
      '云端存储空间 30GB',
      '去除品牌水印，商用无忧',
      '会员专享无限次加速',
      '登录每日赠送 20 积分',
      '校园专属 API 通道',
      '实验室导师专业作品指导',
      'AIGC 证书认证折扣',
      '商业项目专项转化扶持',
      '每月数字创作分享会',
      '线下商单对接优先对接权',
      '校企就业直通通道',
    ],
  },
];

export const EMOTION_SAMPLE_FILMS = [
  {
    id: 'stone-bay',
    title: 'Stone Bay 海岸片段',
    duration: '01:12',
    poster: portalAsset('campus-work-stone-bay-poster.webp'),
    summary: '前 20 秒建立克制的环境氛围，38 秒处情绪峰值跃升，结尾回落产生余韵。',
    peak: '00:38 · 惊喜 / 沉浸 (89%)',
    empathy: '86.4',
    series: [
      { label: '00:00', valence: 42, arousal: 30, empathy: 48 },
      { label: '00:12', valence: 50, arousal: 38, empathy: 56 },
      { label: '00:24', valence: 62, arousal: 58, empathy: 68 },
      { label: '00:36', valence: 78, arousal: 89, empathy: 86 },
      { label: '00:48', valence: 70, arousal: 72, empathy: 82 },
      { label: '01:00', valence: 64, arousal: 54, empathy: 79 },
      { label: '01:12', valence: 72, arousal: 46, empathy: 84 },
    ],
  },
  {
    id: 'zhenguan',
    title: '镇关 · 非遗叙事片段',
    duration: '01:28',
    poster: portalAsset('campus-work-zhenguan-aigc-heritage-poster.webp'),
    summary: '鼓点切入后张力迅速抬升，在 00:52 形成强烈的家国情怀共鸣峰值。',
    peak: '00:52 · 震撼 / 敬畏 (94%)',
    empathy: '91.2',
    series: [
      { label: '00:00', valence: 48, arousal: 35, empathy: 52 },
      { label: '00:15', valence: 56, arousal: 52, empathy: 64 },
      { label: '00:30', valence: 66, arousal: 74, empathy: 76 },
      { label: '00:45', valence: 80, arousal: 88, empathy: 89 },
      { label: '00:52', valence: 88, arousal: 94, empathy: 94 },
      { label: '01:10', valence: 76, arousal: 70, empathy: 88 },
      { label: '01:28', valence: 82, arousal: 60, empathy: 90 },
    ],
  },
  {
    id: 'longmen',
    title: '龙门无归客 · 武侠片段',
    duration: '01:05',
    poster: portalAsset('campus-work-longmen-no-return-poster.webp'),
    summary: '节奏紧凑的高反差动作段落，双波峰结构增强短视频前 3 秒留存与转发欲。',
    peak: '00:44 · 紧张 / 爽感 (92%)',
    empathy: '88.7',
    series: [
      { label: '00:00', valence: 52, arousal: 68, empathy: 60 },
      { label: '00:10', valence: 60, arousal: 76, empathy: 70 },
      { label: '00:22', valence: 48, arousal: 62, empathy: 66 },
      { label: '00:34', valence: 74, arousal: 86, empathy: 84 },
      { label: '00:44', valence: 84, arousal: 92, empathy: 92 },
      { label: '00:54', valence: 68, arousal: 74, empathy: 83 },
      { label: '01:05', valence: 72, arousal: 58, empathy: 85 },
    ],
  },
];
