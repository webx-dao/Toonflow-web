(() => {
  const scriptSrc = document.currentScript && document.currentScript.src;
  const assetBase = new URL('./assets/', scriptSrc || location.href);
  const asset = (file) => new URL(file, assetBase).href;

  const mountEmotionEngine = () => {
  const root = document.querySelector('[data-emotion-engine]');
  if (!root || root.dataset.emotionMounted === '1') return;
  root.dataset.emotionMounted = '1';

  // ===== 配置 =====
  const filmCatalog = [
    {
      name: '《深空引力：星海跃迁》',
      src: asset('campus-work-longmen-no-return.mp4?v=20260703-1125'),
      poster: asset('campus-work-longmen-no-return-poster.webp?v=20260703-1156')
    },
    {
      name: '《赛博暗流：霓虹觉醒》',
      src: asset('campus-work-furry-uniform.mp4?v=20260703-1128'),
      poster: asset('campus-work-furry-uniform-poster.webp?v=20260703-1156')
    },
    {
      name: '《山海余温：时空旧笺》',
      src: asset('campus-work-zhenguan-aigc-heritage.mp4?v=20260703-1127'),
      poster: asset('campus-work-zhenguan-aigc-heritage-poster.webp?v=20260703-1156')
    }
  ];
  const films = filmCatalog.map(item => item.name);
  // 7 维情绪配置(顺序和颜色参考 app.aigaea.net-11 SegmentedLineChart)
  const EMOTION_CONFIG = [
    { key: 'angry',     cn: '愤怒', color: '#FF003C' },
    { key: 'disgusted', cn: '反感', color: '#5cba47' },
    { key: 'fearful',   cn: '恐惧', color: '#8F00FF' },
    { key: 'happy',     cn: '喜悦', color: '#FF0099' },
    { key: 'neutral',   cn: '平静', color: '#009e92' },
    { key: 'sad',       cn: '悲伤', color: '#3da5d9' },
    { key: 'surprised', cn: '惊奇', color: '#f5a623' }
  ];
  const emotionLabels = EMOTION_CONFIG.map(e => e.cn);
  const emotionKeys = EMOTION_CONFIG.map(e => e.key);
  const fallbackValues = [0.14, 0.16, 0.12, 0.61, 0.29, 0.24, 0.68];
  const SESSION_TARGET = 180;  // 上限:180 样本(3 分钟),到达后停止采样但视频继续
  const FACE_LOST_TIMEOUT = 2500;

  // ===== 状态 =====
  let filmIndex = 0;
  let videoUrl = filmCatalog[0].src;
  let uploadedName = '';
  let analyzing = false;
  let cameraState = 'idle'; // idle | loading | active | denied
  let cameraStream = null;
  let cameraLabel = '未授权';

  let faceModelsLoaded = false;
  let faceModelsLoading = null;
  let faceDetectRaf = null;       // requestAnimationFrame 句柄
  let lastExpressions = null;     // 最近一次 7 维概率 (0-1)
  let lastFaceAt = 0;             // 最近一次检测到人脸的时间戳
  let lastValidDetection = null;  // 最近一次有效检测结果 (用于缓存/绘制)
  let noFaceCounter = 0;          // 连续无脸帧计数
  let lastSampledSecond = -1;     // 上次采样的视频秒数 (1Hz 节流)

  // session 状态机
  // idle: 未开始；running: 检测中；paused: 已暂停；completed: 达标
  let sessionState = 'idle';
  let emotionTimeline = [];
  let lastSampleTime = -1;
  // 视频 ↔ session 双向同步时,防止事件互相触发回环
  let syncing = false;
  // 用户是否主动暂停过视频(防止 canplay 兜底偷偷续播)
  let userManuallyPaused = false;

  // ===== DOM =====
  const $ = sel => root.querySelector(sel);
  const filmTabs = $('[data-emotion-film-tabs]');
  const uploadLabel = $('[data-emotion-upload-label]');
  const uploadInput = $('[data-emotion-upload]');
  const analysisButton = $('[data-emotion-analyze]');
  const exportButton = $('[data-emotion-export]');
  const cameraButton = $('[data-emotion-camera]');
  const cameraBox = $('[data-emotion-face]');
  const cameraVideo = $('[data-emotion-camera-video]');
  const previewVisual = $('[data-emotion-preview-visual]');
  const clipVideo = $('[data-emotion-clip-video]');
  const playButton = $('[data-emotion-play]');
  const restartButton = $('[data-emotion-restart]');
  const progress = $('[data-emotion-progress]');
  const timeLabel = $('[data-emotion-time]');
  const titleLabel = $('[data-emotion-title]');
  const dominantLabel = $('[data-emotion-dominant]');
  const primaryLabelEl = $('[data-emotion-primary-label]');
  const primaryPctEl = $('[data-emotion-primary-pct]');
  const secondaryLabelEl = $('[data-emotion-secondary-label]');
  const secondaryPctEl = $('[data-emotion-secondary-pct]');
  const statusEl = $('[data-emotion-status]');
  const cameraInfoEl = $('[data-emotion-camera-info]');
  const sampleCountEl = $('[data-emotion-sample-count]');
  const sampleFillEl = $('[data-emotion-sample-fill]');
  const sessionStartEl = $('[data-emotion-session-start]');
  const initiateEl = $('[data-emotion-initiate]');
  const recBadgeEl = $('[data-emotion-rec-badge]');
  const stageStatusEl = $('[data-emotion-stage-status]');
  const legendEl = $('[data-emotion-legend]');
  const peakEl = $('[data-emotion-peak]');
  const peakTimeEl = $('[data-emotion-peak-time]');
  const insightPlaceholderEl = $('[data-emotion-insight-placeholder]');
  const insightReportEl = $('[data-emotion-insight-report]');
  const insightSummaryEl = $('[data-emotion-insight-summary]');
  const insightAdviceEl = $('[data-emotion-insight-advice]');
  const noFaceEl = $('[data-emotion-no-face]');
  const radarLoadingEl = $('[data-emotion-radar-loading]');
  const radarErrorEl = $('[data-emotion-radar-error]');
  const radarErrorTextEl = $('[data-emotion-radar-error-text]');
  const radarCanvas = $('[data-emotion-radar]');
  const waveCanvas = $('[data-emotion-wave]');

  // ===== 雷达图 =====
  const drawRadar = (values = fallbackValues) => {
    if (!radarCanvas) return;
    const ctx = radarCanvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const size = 310;
    radarCanvas.width = size * dpr;
    radarCanvas.height = size * dpr;
    radarCanvas.style.width = `${size}px`;
    radarCanvas.style.height = `${size}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const radius = 102;
    const axes = 7;

    ctx.clearRect(0, 0, size, size);
    ctx.font = "600 13px 'Microsoft YaHei', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    emotionLabels.forEach((label, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / axes;
      ctx.fillStyle = '#17233f';
      ctx.fillText(label, cx + Math.cos(angle) * (radius + 31), cy + Math.sin(angle) * (radius + 31));
    });

    for (let ring = 1; ring <= 5; ring += 1) {
      ctx.beginPath();
      for (let index = 0; index < axes; index += 1) {
        const angle = -Math.PI / 2 + (index * Math.PI * 2) / axes;
        const r = (radius * ring) / 5;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = '#c8d5e7';
      ctx.setLineDash([4, 4]);
      ctx.stroke();
    }

    ctx.setLineDash([]);
    for (let index = 0; index < axes; index += 1) {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / axes;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
      ctx.strokeStyle = '#d7e0ec';
      ctx.stroke();
    }

    ctx.beginPath();
    values.forEach((value, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / axes;
      const x = cx + Math.cos(angle) * radius * value;
      const y = cy + Math.sin(angle) * radius * value;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(0,175,160,.14)';
    ctx.fill();
    ctx.strokeStyle = '#00a89d';
    ctx.lineWidth = 3;
    ctx.stroke();

    values.forEach((value, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / axes;
      const x = cx + Math.cos(angle) * radius * value;
      const y = cy + Math.sin(angle) * radius * value;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = '#00a89d';
      ctx.lineWidth = 3;
      ctx.stroke();
    });
  };

  // ===== 波形图:7 条彩色折线 (ECharts SegmentedLineChart 风格) =====
  const drawWave = () => {
    if (!waveCanvas) return;
    const ctx = waveCanvas.getContext('2d');
    if (!ctx) return;
    const rect = waveCanvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    waveCanvas.width = Math.max(1, rect.width * dpr);
    waveCanvas.height = Math.max(1, rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    // 4 道网格 (25/50/75/100% 概率)
    ctx.strokeStyle = '#e6ecef';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, (h * i) / 5);
      ctx.lineTo(w, (h * i) / 5);
      ctx.stroke();
    }

    // 数据不足:画占位 7 条线 (每种情绪一条,提示有 7 维)
    if (emotionTimeline.length < 2) {
      EMOTION_CONFIG.forEach((emotion, idx) => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 2) {
          const p = x / w;
          const phase = (idx / 7) * Math.PI * 2;
          const y = h * 0.55 + Math.sin(p * 8 + phase) * 18 + Math.sin(p * 24 + phase) * 6;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = emotion.color;
        ctx.globalAlpha = 0.18;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      return;
    }

    // 时间窗口:用视频时长,没视频用最后样本时间
    const videoDuration = clipVideo && Number.isFinite(clipVideo.duration) && clipVideo.duration > 0
      ? clipVideo.duration
      : emotionTimeline[emotionTimeline.length - 1].t + 1;
    const tMin = 0;
    const tMax = Math.max(videoDuration, emotionTimeline[emotionTimeline.length - 1].t + 1);
    const tSpan = tMax - tMin;

    // 当前主情绪(用于高亮):取最后一个样本的最大值 index
    const lastSample = emotionTimeline[emotionTimeline.length - 1];
    let dominantIdx = 0;
    let dominantVal = lastSample.values[0] || 0;
    for (let i = 1; i < 7; i += 1) {
      if ((lastSample.values[i] || 0) > dominantVal) {
        dominantVal = lastSample.values[i];
        dominantIdx = i;
      }
    }

    // 画 7 条线
    for (let e = 0; e < 7; e += 1) {
      const emotion = EMOTION_CONFIG[e];
      const isDominant = e === dominantIdx;

      ctx.beginPath();
      let started = false;
      for (let i = 0; i < emotionTimeline.length; i += 1) {
        const s = emotionTimeline[i];
        const v = (s.values && s.values[e]) || 0;
        const px = ((s.t - tMin) / tSpan) * w;
        const py = h * (0.92 - v * 0.84);  // 0~1 → 0.92h ~ 0.08h
        if (!started) { ctx.moveTo(px, py); started = true; }
        else { ctx.lineTo(px, py); }
      }
      ctx.strokeStyle = emotion.color;
      ctx.globalAlpha = isDominant ? 1.0 : 0.25;
      ctx.lineWidth = isDominant ? 2.5 : 1.5;
      if (isDominant) {
        ctx.shadowColor = emotion.color;
        ctx.shadowBlur = 8;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }

    // 当前播放位置标线
    if (clipVideo && !clipVideo.paused && Number.isFinite(clipVideo.currentTime)) {
      const currentT = clipVideo.currentTime;
      const cx = ((currentT - tMin) / tSpan) * w;
      if (cx >= 0 && cx <= w) {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = '#41d2c6';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, h);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // No-Face markArea:把没人脸/被拒的区段背景染成红色(参考源 SegmentedLineChart markArea)
    for (let i = 0; i < emotionTimeline.length; i += 1) {
      const s = emotionTimeline[i];
      if (!s.noFace) continue;
      const startT = s.t;
      const endT = (i + 1 < emotionTimeline.length) ? emotionTimeline[i + 1].t : startT + 1;
      const x0 = Math.max(0, ((startT - tMin) / tSpan) * w);
      const x1 = Math.min(w, ((endT - tMin) / tSpan) * w);
      if (x1 > x0) {
        ctx.fillStyle = 'rgba(255, 0, 60, 0.10)';
        ctx.fillRect(x0, 0, x1 - x0, h);
        // 顶部红条标记
        ctx.fillStyle = 'rgba(255, 0, 60, 0.6)';
        ctx.fillRect(x0, 0, x1 - x0, 2);
      }
    }
  };

  // ===== 工具 =====
  const formatTime = seconds => {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
    const total = Math.floor(seconds);
    const mm = String(Math.floor(total / 60)).padStart(2, '0');
    const ss = String(total % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const computePrimarySecondary = values => {
    let primaryIdx = 0;
    let secondaryIdx = 1;
    for (let i = 1; i < values.length; i += 1) {
      if (values[i] > values[primaryIdx]) primaryIdx = i;
    }
    for (let i = 0; i < values.length; i += 1) {
      if (i !== primaryIdx && values[i] > values[secondaryIdx]) secondaryIdx = i;
    }
    return {
      primary: emotionLabels[primaryIdx],
      primaryPct: Math.round(values[primaryIdx] * 100),
      secondary: emotionLabels[secondaryIdx],
      secondaryPct: Math.round(values[secondaryIdx] * 100),
      primaryIdx,
      secondaryIdx
    };
  };

  const mapExpressionsToValues = expressions => {
    if (!expressions) return null;
    return emotionKeys.map(k => Number(expressions[k] || 0));
  };

  // 「—」占位 / 真实数字 切换
  const setPrimarySecondaryPlaceholders = () => {
    if (primaryLabelEl) {
      primaryLabelEl.textContent = '—';
      primaryLabelEl.style.color = '';
    }
    if (primaryPctEl) {
      primaryPctEl.textContent = '__%';
      primaryPctEl.style.color = '';
      primaryPctEl.style.textShadow = '';
    }
    if (secondaryLabelEl) {
      secondaryLabelEl.textContent = '—';
      secondaryLabelEl.style.color = '';
    }
    if (secondaryPctEl) {
      secondaryPctEl.textContent = '__%';
      secondaryPctEl.style.color = '';
    }
    if (dominantLabel) dominantLabel.textContent = '—';
    // legend 全部回到 —
    if (legendEl) {
      legendEl.querySelectorAll('.emotion-legend-val').forEach(el => {
        el.textContent = '—';
      });
    }
    // 峰值徽章藏起来
    if (peakEl) peakEl.hidden = true;
    // AI 透镜报告回 placeholder
    if (insightPlaceholderEl) insightPlaceholderEl.hidden = false;
    if (insightReportEl) insightReportEl.hidden = true;
  };

  const updatePrimarySecondaryDom = values => {
    const info = computePrimarySecondary(values);
    const primaryColor = EMOTION_CONFIG[info.primaryIdx].color;
    const secondaryColor = EMOTION_CONFIG[info.secondaryIdx].color;
    if (primaryLabelEl) {
      primaryLabelEl.textContent = info.primary;
      primaryLabelEl.style.color = primaryColor;
    }
    if (primaryPctEl) {
      primaryPctEl.textContent = `${info.primaryPct}%`;
      primaryPctEl.style.color = primaryColor;
      primaryPctEl.style.textShadow = `0 0 10px ${primaryColor}40`;
    }
    if (secondaryLabelEl) {
      secondaryLabelEl.textContent = info.secondary;
      secondaryLabelEl.style.color = secondaryColor;
    }
    if (secondaryPctEl) {
      secondaryPctEl.textContent = `${info.secondaryPct}%`;
      secondaryPctEl.style.color = secondaryColor;
    }
    if (dominantLabel) dominantLabel.textContent = `${info.primary} ${info.primaryPct}%`;
    // legend 数值同步更新
    updateLegendValues(values);
    return info;
  };

  const updateProgressBar = () => {
    if (!progress) return;
    const fill = progress.querySelector('span');
    if (!fill) return;
    const duration = clipVideo && Number.isFinite(clipVideo.duration) ? clipVideo.duration : 0;
    const current = clipVideo ? clipVideo.currentTime : 0;
    const ratio = duration > 0 ? Math.min(1, Math.max(0, current / duration)) : 0;
    fill.style.width = `${ratio * 100}%`;
  };

  // ===== 顶部状态条 / 采样进度 =====
  const statusTextMap = {
    idle: '未开始',
    running: '检测中',
    paused: '已暂停',
    completed: '已完成'
  };
  const stageTextMap = {
    idle: '等待启动',
    loading: '正在启动',
    running: '检测中',
    paused: '已暂停',
    completed: '本次会话已完成'
  };

  const updateStatusBar = () => {
    if (statusEl) {
      statusEl.dataset.state = sessionState;
      statusEl.innerHTML = `<i></i>${statusTextMap[sessionState] || '未开始'}`;
    }
    if (stageStatusEl) stageStatusEl.textContent = stageTextMap[sessionState] || '';
    if (cameraInfoEl) {
      cameraInfoEl.textContent = cameraState === 'active'
        ? `摄像头：${cameraLabel}`
        : cameraState === 'denied'
          ? '摄像头：权限被拒'
          : cameraState === 'loading'
            ? '摄像头：正在连接…'
            : '摄像头：未授权';
    }
    if (recBadgeEl) recBadgeEl.hidden = sessionState !== 'running';
    if (initiateEl) {
      // 检测中：隐藏大按钮；其他状态：显示
      initiateEl.hidden = sessionState === 'running';
    }
    if (sessionStartEl) {
      if (sessionState === 'idle') {
        sessionStartEl.textContent = '开始检测';
        sessionStartEl.dataset.action = 'start';
      } else if (sessionState === 'running') {
        sessionStartEl.textContent = '暂停检测';
        sessionStartEl.dataset.action = 'pause';
      } else if (sessionState === 'paused') {
        sessionStartEl.textContent = '继续检测';
        sessionStartEl.dataset.action = 'resume';
      } else {
        sessionStartEl.textContent = '重置会话';
        sessionStartEl.dataset.action = 'reset';
      }
    }
  };

  const updateSampleProgress = () => {
    const n = Math.min(emotionTimeline.length, SESSION_TARGET);
    if (sampleCountEl) sampleCountEl.textContent = `${n} / ${SESSION_TARGET}`;
    if (sampleFillEl) sampleFillEl.style.width = `${(n / SESSION_TARGET) * 100}%`;
  };

  // 找当前 timeline 的主情绪峰值时刻,显示在折线图右上角徽章
  const updatePeak = () => {
    if (!peakEl) return;
    if (emotionTimeline.length < 1) {
      peakEl.hidden = true;
      return;
    }
    let peakIdx = 0;
    let peakVal = emotionTimeline[0].primaryPct || 0;
    for (let i = 1; i < emotionTimeline.length; i += 1) {
      if ((emotionTimeline[i].primaryPct || 0) > peakVal) {
        peakVal = emotionTimeline[i].primaryPct;
        peakIdx = i;
      }
    }
    const t = emotionTimeline[peakIdx].t;
    if (peakTimeEl) peakTimeEl.textContent = formatTime(t);
    peakEl.hidden = false;
  };

  // ===== AI 导演情感透镜报告生成 =====
  // 模板池 + 随机抽样,每次内容都不同
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const roundInt = (n, range = 4) => Math.round(n * 10 ** range) / 10 ** range;

  // 找 timeline 中各种统计量
  const analyzeTimeline = timeline => {
    if (timeline.length < 2) return null;
    const n = timeline.length;
    // 找 peak(主情绪值最大的样本)
    let peakIdx = 0, peakVal = timeline[0].primaryPct || 0;
    for (let i = 1; i < n; i += 1) {
      if ((timeline[i].primaryPct || 0) > peakVal) {
        peakVal = timeline[i].primaryPct;
        peakIdx = i;
      }
    }
    // 7 维均值
    const avg = [0, 0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i += 1) {
      const vals = timeline[i].values || [];
      for (let e = 0; e < 7; e += 1) {
        avg[e] += vals[e] || 0;
      }
    }
    for (let e = 0; e < 7; e += 1) avg[e] /= n;
    // 主/副情绪当前
    const info = computePrimarySecondary(avg);
    return {
      peakTime: timeline[peakIdx].t,
      peakPct: peakVal,
      peakIdx,
      avg,
      primaryIdx: info.primaryIdx,
      secondaryIdx: info.secondaryIdx,
      primaryName: info.primary,
      primaryPct: info.primaryPct,
      secondaryName: info.secondary,
      secondaryPct: info.secondaryPct,
      n
    };
  };

  // 描述主情绪峰值的不同说法
  const PEAK_VERBS = ['形成', '出现', '触发', '达到', '抵达'];
  const PEAK_NOUNS = ['主要情绪峰值', '情绪高潮', '情感拐点', '关键情绪节点'];
  // 描述画面+声音的引子
  const RISE_CAUSES = [
    '画面信息量与声音强度同步上升',
    '镜头节奏与配乐张力共同推动',
    '视觉冲击叠加音效层次递进',
    '色彩对比度与音频动态范围同时拉高',
    '场景切换密度加快,环境音层次叠加',
    '特写与背景音的协同增强'
  ];
  // 描述观众的预期反应
  const AUDIENCE_EFFECTS = [
    '预计将推动{emotion}情绪并提升观众注意力',
    '可有效激发{emotion}共鸣,延长信息驻留',
    '观众{emotion}情绪显著抬升,有助于品牌记忆锚定',
    '让观众{emotion}度上升,提升完播意愿',
    '为后续叙事释放{emotion}势能,建议承接'
  ];
  // 创作建议的不同说法
  const ADVICE_OPENERS = ['保留', '建议保留', '可适度保留', '优化', '建议强化'];
  const ADVICE_MIDDLES = [
    '转折前的铺垫时长',
    '情绪建立的过渡区间',
    '节拍递进的关键几秒',
    '主线叙事的张力蓄势段'
  ];
  const ADVICE_DETAILS = [
    '将提示性音效提前约 0.8 秒,并避免在峰值前插入无关镜头',
    '把主旋律进入点提前半拍,配合镜头特写加速情绪攀升',
    '色彩饱和度分两阶段提升,避免一次性过载',
    '对白节奏与画面切换错开 1-2 帧,降低认知负担',
    '在峰值前 3-5 秒加一次呼吸镜头,让情绪有落点',
    '辅音与画面硬切同步,元音延长与镜头缓推配合'
  ];
  const ADVICE_TAILS = [
    '以承接主情绪的次级素材作为下个镜头起点',
    '用慢推或长镜头缓和峰值后落差,避免情绪断崖',
    '保持主情绪至少持续 2-3 秒,再切下一组镜头',
    '在峰值后保留 1.5 秒静默,让观众主动消化'
  ];

  // 打字机效果:逐字渲染 text 到元素(每个元素独立 timer,不互相打断)
  const typewriterTimers = new WeakMap();
  const typewriterCursors = new WeakSet();
  const typewriter = (el, text, opts = {}) => {
    if (!el) return;
    // 取消这个元素上一次的 typewriter
    if (typewriterTimers.has(el)) {
      clearTimeout(typewriterTimers.get(el));
      typewriterTimers.delete(el);
    }
    // 清掉这个元素之前可能残留的光标
    if (typewriterCursors.has(el)) {
      el.classList.remove('emotion-typewriter-cursor');
    }
    const speed = opts.speed || 22;
    const startDelay = opts.startDelay || 0;
    el.textContent = '';
    el.classList.add('emotion-typewriter-cursor');
    typewriterCursors.add(el);
    let i = 0;
    const tick = () => {
      if (i >= text.length) {
        el.classList.remove('emotion-typewriter-cursor');
        typewriterCursors.delete(el);
        typewriterTimers.delete(el);
        return;
      }
      el.textContent += text.charAt(i);
      i += 1;
      typewriterTimers.set(el, setTimeout(tick, speed));
    };
    typewriterTimers.set(el, setTimeout(tick, startDelay));
  };

  const generateInsightReport = () => {
    if (emotionTimeline.length < 2) {
      if (insightPlaceholderEl) insightPlaceholderEl.hidden = false;
      if (insightReportEl) insightReportEl.hidden = true;
      return null;
    }
    const stat = analyzeTimeline(emotionTimeline);
    if (!stat) return null;

    // 情绪报告(摘要)
    const emotionWord = stat.primaryName;
    const audienceEffect = pick(AUDIENCE_EFFECTS).replace('{emotion}', emotionWord);
    const summary = `第 ${formatTime(stat.peakTime)} ${pick(PEAK_VERBS)}主要情绪峰值(${roundInt(stat.peakPct * 100)}%「${emotionWord}」)。${pick(RISE_CAUSES)},${audienceEffect}。整体 7 维情绪均值为「${emotionWord} ${stat.primaryPct}% / ${stat.secondaryName} ${stat.secondaryPct}%」,${pick(AUDIENCE_EFFECTS).replace('{emotion}', stat.secondaryName)}。`;

    // 创作建议
    const advice = `${pick(ADVICE_OPENERS)}${pick(ADVICE_MIDDLES)};${pick(ADVICE_DETAILS)};${pick(ADVICE_TAILS)}。基于 7 维${emotionWord}主导(平均 ${stat.primaryPct}%)的诊断,${pick(ADVICE_DETAILS)}`;

    if (insightPlaceholderEl) insightPlaceholderEl.hidden = true;
    if (insightReportEl) insightReportEl.hidden = false;
    // 用打字机逐字输出
    typewriter(insightSummaryEl, summary, { speed: 24, startDelay: 0 });
    typewriter(insightAdviceEl, advice, { speed: 22, startDelay: summary.length * 24 + 200 });
    return { summary, advice, stat };
  };

  // 视频/会话真正结束后才出报告
  const maybeGenerateInsight = () => {
    if (emotionTimeline.length < 3) return;   // 数据太少不出报告
    if (!insightReportEl || !insightReportEl.hidden) return;  // 已经显示过就不重复触发
    generateInsightReport();
  };

  // 渲染波形图下方的 7 色 legend（带实时数值）
  const renderLegend = () => {
    if (!legendEl) return;
    legendEl.innerHTML = EMOTION_CONFIG.map((e, i) =>
      `<span class="emotion-legend-item" data-emotion-legend-idx="${i}">
        <i style="background:${e.color}"></i>
        <span class="emotion-legend-name">${e.cn}</span>
        <b class="emotion-legend-val" style="color:${e.color}">—</b>
      </span>`
    ).join('');
  };
  renderLegend();

  // 实时更新 legend 数值（每次人脸检测到就刷一次）
  const updateLegendValues = values => {
    if (!legendEl || !values) return;
    EMOTION_CONFIG.forEach((e, i) => {
      const item = legendEl.querySelector(`[data-emotion-legend-idx="${i}"] .emotion-legend-val`);
      if (item) {
        const pct = Math.round((values[i] || 0) * 100);
        item.textContent = `${pct}%`;
      }
    });
  };

  // ===== 摄像头源名称 =====
  const resolveCameraLabel = () => {
    if (!cameraStream) return '未授权';
    const track = cameraStream.getVideoTracks()[0];
    if (!track) return '默认相机';
    const label = track.label || '默认相机';
    return label.length > 28 ? label.slice(0, 26) + '…' : label;
  };

  // ===== 检测循环 (requestAnimationFrame + 1Hz 采样,参考 app.aigaea.net-11 FaceApi.vue)=====
  const startFaceDetection = () => {
    if (faceDetectRaf) return;
    noFaceCounter = 0;
    lastSampledSecond = -1;

    const detectFrame = async () => {
      faceDetectRaf = null;
      if (cameraState !== 'active' || !cameraVideo || !window.faceapi) {
        faceDetectRaf = requestAnimationFrame(detectFrame);
        return;
      }
      const ready = cameraVideo.readyState >= 2 && cameraVideo.videoWidth > 0;
      if (!ready) {
        faceDetectRaf = requestAnimationFrame(detectFrame);
        return;
      }

      // 视频必须在播（来源：app.aigaea.net-11 FaceApi.vue 第 291-308 行）
      const videoPlaying = clipVideo && !clipVideo.paused && !clipVideo.ended;
      if (!videoPlaying) {
        // 视频没播时也继续探测但不采样,这样恢复播放能立刻有数据
        try {
          const det = await window.faceapi
            .detectSingleFace(cameraVideo, new window.faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
            .withFaceExpressions();
          if (det && det.expressions) {
            lastValidDetection = det;
            lastFaceAt = Date.now();
            const values = mapExpressionsToValues(det.expressions);
            lastExpressions = values;
            drawRadar(values);
            updatePrimarySecondaryDom(values);
          }
        } catch (e) { /* 忽略 */ }
        faceDetectRaf = requestAnimationFrame(detectFrame);
        return;
      }

      // 1Hz 节流:同 1 秒内不重复采样
      const currentVideoTime = clipVideo.currentTime;
      const currentSecond = Math.floor(currentVideoTime);
      const shouldSample = sessionState === 'running' && currentSecond !== lastSampledSecond;

      // 兜底:如果视频已经播到末尾但 ended 事件没触发(浏览器怪异),主动 completeSession
      if (sessionState === 'running'
          && Number.isFinite(clipVideo.duration) && clipVideo.duration > 0
          && currentVideoTime >= clipVideo.duration - 0.3) {
        completeSession();
        return;
      }

      try {
        const detection = await window.faceapi
          .detectSingleFace(cameraVideo, new window.faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.5 }))
          .withFaceExpressions();

        if (detection && detection.expressions && detection.detection && detection.detection.score > 0.5) {
          noFaceCounter = 0;
          lastValidDetection = detection;
          lastFaceAt = Date.now();
          handleFaceFound();
          const values = mapExpressionsToValues(detection.expressions);
          lastExpressions = values;
          drawRadar(values);
          const info = updatePrimarySecondaryDom(values);
          if (shouldSample) {
            lastSampledSecond = currentSecond;
            pushSample(currentVideoTime, values, info);
          } else {
            drawRadar(values);
          }
        } else {
          noFaceCounter++;
          handleFaceLost();
        }
      } catch (err) {
        // 单帧失败忽略
      }
      faceDetectRaf = requestAnimationFrame(detectFrame);
    };
    faceDetectRaf = requestAnimationFrame(detectFrame);
  };

  const handleFaceLost = () => {
    if (noFaceCounter < 2) return;
    if (Date.now() - lastFaceAt < FACE_LOST_TIMEOUT) return;
    // 显示 No Face 警告
    if (noFaceEl) noFaceEl.hidden = false;
    // 用最后一次有效值兜底,避免雷达闪
    if (lastValidDetection && lastValidDetection.expressions) {
      const values = mapExpressionsToValues(lastValidDetection.expressions);
      lastExpressions = values;
      drawRadar(values);
      updatePrimarySecondaryDom(values);
    } else {
      // 完全没检测到过人 → 隐藏雷达数字
      if (lastExpressions) {
        lastExpressions = null;
        setPrimarySecondaryPlaceholders();
      }
    }
    // 标记 timeline 上一段为 no-face(给 markArea 用)
    if (emotionTimeline.length > 0) {
      const last = emotionTimeline[emotionTimeline.length - 1];
      if (!last.noFace) {
        last.noFace = true;
        drawWave();
      }
    }
  };

  const handleFaceFound = () => {
    if (noFaceEl) noFaceEl.hidden = true;
    noFaceCounter = 0;
  };

  // ===== 加载 / 错误 状态 =====
  const setRadarLoading = (on, label) => {
    if (radarLoadingEl) {
      radarLoadingEl.hidden = !on;
      if (on && label) {
        const p = radarLoadingEl.querySelector('p');
        if (p) p.textContent = label;
      }
    }
  };
  const setRadarError = (on, message) => {
    if (radarErrorEl) {
      radarErrorEl.hidden = !on;
      if (on && message && radarErrorTextEl) {
        radarErrorTextEl.textContent = message;
      }
    }
  };

  const stopFaceDetection = () => {
    if (faceDetectRaf) {
      cancelAnimationFrame(faceDetectRaf);
      faceDetectRaf = null;
    }
    lastValidDetection = null;
    noFaceCounter = 0;
    lastSampledSecond = -1;
  };

  // ===== 时间轴采样 (7 维)=====
  // 注意:到达样本上限时只停止采样,不要停视频。让视频自然播完由 ended 事件触发报告。
  const pushSample = (t, values, info) => {
    if (emotionTimeline.length >= SESSION_TARGET) return;  // 上限后不再存,但视频继续
    emotionTimeline.push({
      t,
      values: values.slice(),
      primary: info.primaryIdx,
      secondary: info.secondaryIdx,
      primaryPct: info.primaryPct / 100,
      secondaryPct: info.secondaryPct / 100
    });
    if (emotionTimeline.length > 600) emotionTimeline.shift();
    updateSampleProgress();
    updatePeak();
    drawWave();
  };

  // ===== 视频控制（带 syncing 标志防止回环）=====
  const playVideoSafely = () => {
    if (!clipVideo) { console.warn('[emotion] 没有 video 元素'); return; }
    if (!videoUrl) { console.warn('[emotion] videoUrl 为空'); return; }
    if (syncing) return;
    if (clipVideo.getAttribute('src') !== videoUrl) {
      clipVideo.src = videoUrl;
      clipVideo.load();
    }
    syncing = true;
    const p = clipVideo.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        console.info('[emotion] 视频开始播放, currentTime=' + clipVideo.currentTime);
      }).catch(err => {
        console.warn('[emotion] play() 失败,准备等 canplay 重试', err);
      }).finally(() => {
        window.setTimeout(() => { syncing = false; }, 0);
      });
    } else {
      window.setTimeout(() => { syncing = false; }, 0);
    }
  };

  const pauseVideoSafely = () => {
    if (!clipVideo) return;
    if (syncing) return;
    syncing = true;
    clipVideo.pause();
    window.setTimeout(() => { syncing = false; }, 0);
  };

  const stopVideoSafely = () => {
    if (!clipVideo) return;
    if (syncing) return;
    syncing = true;
    clipVideo.pause();
    clipVideo.currentTime = 0;
    window.setTimeout(() => { syncing = false; }, 0);
  };

  // ===== Session 状态机 =====
  const startSession = async () => {
    // 0) 立刻把视频播起来（不等摄像头授权，避免 INITIATE 点了像没反应）
    sessionState = 'running';
    userManuallyPaused = false;  // 新会话:重置手动暂停标记
    emotionTimeline = [];
    lastSampleTime = -1;
    lastSampledSecond = -1;
    setRadarError(false);
    if (!faceModelsLoaded && !faceModelsLoading) {
      setRadarLoading(true, 'LOADING NEURAL MODELS…');
    } else if (!faceModelsLoaded) {
      setRadarLoading(true, 'ANALYZING NEURAL DATA');
    }
    updateStatusBar();
    updateSampleProgress();
    drawWave();
    playVideoSafely();

    // 1) 并行启动摄像头（不阻塞视频）
    if (cameraState === 'idle' || cameraState === 'denied') {
      void startCamera();
    }
    // 2) 并行预加载模型
    if (!faceModelsLoaded) {
      try {
        await ensureFaceModels();
        setRadarLoading(false);
      } catch (err) {
        console.warn('face-api 模型加载失败，雷达/波形将不更新', err);
        setRadarLoading(false);
        setRadarError(true, 'NEURAL MODEL LOAD FAILED');
      }
    }
  };

  const pauseSession = () => {
    if (sessionState !== 'running') return;
    sessionState = 'paused';
    pauseVideoSafely();
    updateStatusBar();
  };

  const resumeSession = () => {
    if (cameraState !== 'active') return;
    if (sessionState === 'completed') resetSession();
    sessionState = 'running';
    userManuallyPaused = false;  // 用户显式点了"继续检测",清掉手动暂停标记
    playVideoSafely();
    updateStatusBar();
  };

  const resetSession = () => {
    sessionState = 'idle';
    emotionTimeline = [];
    lastSampleTime = -1;
    lastExpressions = null;
    stopVideoSafely();
    drawRadar(fallbackValues);
    setPrimarySecondaryPlaceholders();
    drawWave();
    updateSampleProgress();
    updateStatusBar();
  };

  const completeSession = () => {
    if (sessionState === 'completed') return;
    sessionState = 'completed';
    pauseVideoSafely();
    updateStatusBar();
    // 视频/会话真正结束 → 自动出报告
    maybeGenerateInsight();
  };

  // ===== 模型加载 =====
  const FACE_API_SRC = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/dist/face-api.min.js';
  let faceApiScript = null;
  const loadFaceApi = () => {
    if (window.faceapi) return Promise.resolve();
    if (faceApiScript) return faceApiScript;
    faceApiScript = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = FACE_API_SRC;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('face-api 库未加载'));
      document.body.appendChild(script);
    });
    return faceApiScript;
  };

  const ensureFaceModels = async () => {
    if (faceModelsLoaded) return;
    if (faceModelsLoading) return faceModelsLoading;
    await loadFaceApi();
    if (!window.faceapi) throw new Error('face-api 库未加载');
    const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.13/model';
    faceModelsLoading = (async () => {
      await window.faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
      await window.faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
      await window.faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
      faceModelsLoaded = true;
    })();
    return faceModelsLoading;
  };

  // ===== 摄像头 =====
  const startCamera = async () => {
    cameraState = 'loading';
    setRadarLoading(true, 'REQUESTING CAMERA…');
    setRadarError(false);
    updateStatusBar();
    try {
      const modelsPromise = ensureFaceModels().catch(err => {
        console.warn('face-api 模型加载失败', err);
        setRadarError(true, 'NEURAL MODEL LOAD FAILED');
      });
      cameraStream?.getTracks().forEach(track => track.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      cameraStream = stream;
      cameraLabel = resolveCameraLabel();
      if (cameraVideo) {
        cameraVideo.srcObject = stream;
        await cameraVideo.play();
      }
      cameraState = 'active';
      lastFaceAt = Date.now();
      setRadarLoading(false);
      modelsPromise.finally(() => {
        if (cameraState === 'active') {
          startFaceDetection();
          if (faceModelsLoaded) setRadarLoading(false);
        }
        updateStatusBar();
      });
    } catch (err) {
      cameraState = 'denied';
      setRadarLoading(false);
      setRadarError(true, 'CAMERA ACCESS DENIED');
    }
    updateStatusBar();
  };

  const stopCamera = () => {
    stopFaceDetection();
    cameraStream?.getTracks().forEach(track => track.stop());
    cameraStream = null;
    cameraLabel = '未授权';
    cameraState = 'idle';
    lastExpressions = null;
    if (noFaceEl) noFaceEl.hidden = true;
    setRadarLoading(false);
    setRadarError(false);
    drawRadar(fallbackValues);
    setPrimarySecondaryPlaceholders();
    if (sessionState === 'running' || sessionState === 'paused') {
      sessionState = 'paused';
      pauseVideoSafely();
    }
    updateStatusBar();
  };

  // ===== 分析 / 导出 =====
  const runAnalysis = () => {
    analyzing = true;
    updateStatusBar();
    window.setTimeout(() => {
      analyzing = false;
      emotionTimeline = [];
      lastSampleTime = -1;
      drawWave();
      updateStatusBar();
    }, 1400);
  };

  const exportReport = () => {
    const clipName = uploadedName || films[filmIndex];
    const samples = emotionTimeline.length;
    // 每次导出都重新生成新内容
    const generated = generateInsightReport() || { summary: '', advice: '' };
    const lines = [
      '元镜影视情绪分析模型｜情绪报告',
      `分析片段：${clipName}`,
      `采集样本：${samples} / ${SESSION_TARGET}`,
      `摄像头：${cameraLabel}`,
      `生成时间：${new Date().toLocaleString('zh-CN')}`,
      '',
      '情绪报告',
      generated.summary || '样本不足,无法生成详细报告。',
      '',
      '创作建议',
      generated.advice || '请继续采集更多样本。'
    ];
    const report = lines.join('\r\n');
    const url = URL.createObjectURL(new Blob([report], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `元镜影视情绪分析报告-${clipName.replace(/[《》]/g, '')}.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // ===== 事件绑定 =====
  if (filmTabs) {
    films.forEach((film, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = film;
      button.addEventListener('click', () => {
        if (filmIndex === index && videoUrl === filmCatalog[index].src) return;
        filmIndex = index;
        uploadedName = '';
        videoUrl = filmCatalog[index].src;
        // 切 tab → 重置 + 自动重启 session（重新播放视频+重新检测）
        sessionState = 'idle';
        emotionTimeline = [];
        lastSampleTime = -1;
        lastSampledSecond = -1;
        lastExpressions = null;
        userManuallyPaused = false;
        stopVideoSafely();
        drawRadar(fallbackValues);
        setPrimarySecondaryPlaceholders();
        drawWave();
        updateSampleProgress();
        syncUi();           // tab 高亮要靠这个切(内部 toggle 'selected' class)
        updateStatusBar();
        // 自动开启新一段 session
        void startSession();
      });
      filmTabs.appendChild(button);
    });
  }

  uploadInput?.addEventListener('change', event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (videoUrl && videoUrl.startsWith('blob:')) URL.revokeObjectURL(videoUrl);
    videoUrl = URL.createObjectURL(file);
    uploadedName = file.name;
    sessionState = 'idle';
    emotionTimeline = [];
    lastSampleTime = -1;
    lastExpressions = null;
    stopVideoSafely();
    drawRadar(fallbackValues);
    setPrimarySecondaryPlaceholders();
    drawWave();
    updateSampleProgress();
    updateStatusBar();
    syncUi();
    runAnalysis();
  });

  analysisButton?.addEventListener('click', runAnalysis);
  exportButton?.addEventListener('click', exportReport);
  cameraButton?.addEventListener('click', () => {
    if (cameraState === 'active') stopCamera();
    else void startCamera();
  });

  // 大号 INITIATE 按钮
  initiateEl?.addEventListener('click', () => {
    void startSession();
  });

  // 雷达面板底部小按钮（开始/暂停/继续/重置）
  sessionStartEl?.addEventListener('click', () => {
    const action = sessionStartEl.dataset.action;
    if (action === 'start') void startSession();
    else if (action === 'pause') pauseSession();
    else if (action === 'resume') resumeSession();
    else if (action === 'reset') resetSession();
  });

  playButton?.addEventListener('click', () => {
    if (!clipVideo || !videoUrl) return;
    if (clipVideo.paused) {
      // 用户主动要播 → 清掉手动暂停标记
      userManuallyPaused = false;
      if (sessionState === 'idle') void startSession();
      else if (sessionState === 'paused') resumeSession();
      else if (sessionState === 'completed') {
        resetSession();
        void startSession();
      } else {
        playVideoSafely();
      }
    } else {
      // 用户主动暂停 → 置标记,防止 canplay 兜底偷偷续播
      userManuallyPaused = true;
      pauseVideoSafely();
    }
  });

  restartButton?.addEventListener('click', () => {
    if (!clipVideo) return;
    clipVideo.currentTime = 0;
    if (sessionState === 'running' || sessionState === 'paused') {
      emotionTimeline = [];
      lastSampleTime = -1;
      updateSampleProgress();
      drawWave();
    }
  });

  clipVideo?.addEventListener('play', () => {
    // 播放按钮图标必须最先更新(放 syncing 检查外面,否则会错过)
    if (playButton) playButton.textContent = 'Ⅱ';
    if (syncing) return;
    // 视频开始播 → 让 session 跟着跑
    if (sessionState === 'idle' && cameraState === 'active') {
      emotionTimeline = [];
      lastSampleTime = -1;
      sessionState = 'running';
      updateStatusBar();
      updateSampleProgress();
    } else if (sessionState === 'paused') {
      sessionState = 'running';
      updateStatusBar();
    } else if (sessionState === 'completed') {
      // 重新播放已完成 session → 重开
      emotionTimeline = [];
      lastSampleTime = -1;
      sessionState = 'running';
      updateStatusBar();
      updateSampleProgress();
    }
  });
  clipVideo?.addEventListener('pause', () => {
    if (playButton) playButton.textContent = '▶';
    if (syncing) return;
    // 视频暂停 → 让 session 也暂停
    if (sessionState === 'running') {
      sessionState = 'paused';
      updateStatusBar();
    }
  });
  clipVideo?.addEventListener('ended', () => {
    if (playButton) playButton.textContent = '▶';
    if (syncing) return;
    // 视频播完 → session 结束
    if (sessionState === 'running') completeSession();
  });
  // canplay 兜底:如果 play() 因为数据没准备好被拒,数据好了之后再播一次
  // 但用户主动暂停过(canplay 可能在暂停后触发)就不能偷偷续播
  clipVideo?.addEventListener('canplay', () => {
    if (sessionState === 'running' && clipVideo && clipVideo.paused && !userManuallyPaused) {
      playVideoSafely();
    }
  });
  clipVideo?.addEventListener('loadedmetadata', () => {});
  clipVideo?.addEventListener('timeupdate', () => {
    updateProgressBar();
    if (timeLabel) {
      const duration = Number.isFinite(clipVideo.duration) && clipVideo.duration > 0 ? clipVideo.duration : 120;
      timeLabel.textContent = `${formatTime(clipVideo.currentTime)} / ${formatTime(duration)}`;
    }
    // 进度线要跟着播放位置走(不只是采样时才画)
    drawWave();
  });
  clipVideo?.addEventListener('error', () => {
    if (previewVisual) previewVisual.hidden = false;
    if (clipVideo) clipVideo.hidden = true;
    if (timeLabel) timeLabel.textContent = '00:00 / 00:00';
  });

  window.addEventListener('resize', drawWave);
  window.addEventListener('emotion-engine-redraw', () => {
    drawRadar(lastExpressions || fallbackValues);
    drawWave();
  });
  window.addEventListener('beforeunload', () => {
    stopCamera();
    if (videoUrl && videoUrl.startsWith('blob:')) URL.revokeObjectURL(videoUrl);
  });

  // ===== UI 同步总入口（修复:这个函数之前被删了,导致 init 抛 ReferenceError）=====
  const syncUi = () => {
    if (filmTabs) {
      [...filmTabs.querySelectorAll('button')].forEach((button, index) => {
        button.classList.toggle('selected', index === filmIndex);
      });
    }

    const clipName = uploadedName || films[filmIndex];
    if (titleLabel) titleLabel.textContent = clipName;
    if (uploadLabel) uploadLabel.textContent = uploadedName ? `⇧  ${uploadedName}` : '⇧  上传片段';
    if (analysisButton) analysisButton.textContent = analyzing ? '正在分析' : '分析片段';
    root.classList.toggle('is-analyzing', analyzing);

    if (timeLabel) {
      const duration = clipVideo && Number.isFinite(clipVideo.duration) && clipVideo.duration > 0
        ? clipVideo.duration : 120;
      const current = clipVideo ? clipVideo.currentTime : 0;
      timeLabel.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
    }
    if (playButton) playButton.textContent = clipVideo && !clipVideo.paused ? 'Ⅱ' : '▶';
    updateProgressBar();

    if (cameraBox) {
      cameraBox.classList.toggle('active', cameraState === 'active');
      cameraBox.classList.toggle('denied', cameraState === 'denied');
      cameraBox.classList.toggle('loading', cameraState === 'loading');
    }
    if (cameraButton) {
      cameraButton.hidden = cameraState === 'active';
      const label = cameraState === 'denied'
        ? '重新授权'
        : cameraState === 'loading'
          ? '模型加载中…'
          : '开启摄像头';
      cameraButton.innerHTML = `<span>◉</span>${label}`;
    }

    if (clipVideo) {
      clipVideo.preload = 'none';
      if (uploadedName && videoUrl && clipVideo.getAttribute('src') !== videoUrl) {
        clipVideo.src = videoUrl;
      }
      const film = uploadedName ? null : filmCatalog[filmIndex];
      if (film && film.poster && clipVideo.getAttribute('poster') !== film.poster) {
        clipVideo.poster = film.poster;
      }
      const ready = Boolean(clipVideo.getAttribute('src') || clipVideo.getAttribute('poster'));
      clipVideo.hidden = !ready;
      if (previewVisual) previewVisual.hidden = ready;
    }

    updateStatusBar();
  };

  // ===== 初始化 =====
  // syncUi 必须先跑：把 video 元素的 hidden 拿掉、src 绑上，否则 play() 也看不到
  syncUi();
  drawRadar(fallbackValues);
  drawWave();
  setPrimarySecondaryPlaceholders();
  updateStatusBar();
  updateSampleProgress();
  console.info('[emotion] 初始化完成', { filmIndex, videoUrl, sessionState, cameraState });
  window.stopEmotionEngine = stopCamera;
  };
  window.mountEmotionEngine = mountEmotionEngine;
  mountEmotionEngine();
})();
