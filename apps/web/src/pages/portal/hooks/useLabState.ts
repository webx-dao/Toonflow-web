import { computed, onBeforeUnmount, reactive, ref } from 'vue';
import { PLANS, SAMPLE_PROMPTS, WORKSPACE_NAV, WORKSPACE_TOOLS } from '../data/portalData';
import type {
  AuthMode,
  AuthRole,
  BillingCycle,
  LabEntry,
  ModalKey,
  PayMethod,
  WorkspacePanel,
} from '../portalTypes';

export function useLabState(showToast: (msg: string) => void) {
  const loggedIn = ref(localStorage.getItem('yuanjing-user') === 'true');
  const credits = ref((() => {
    const saved = Number(localStorage.getItem('yuanjing-credits'));
    return Number.isFinite(saved) && saved > 0 ? saved : 20;
  })());
  const authMode = ref<AuthMode>('register');
  const authRole = ref<AuthRole>(
    localStorage.getItem('yuanjing-auth-role') === 'teacher' ? 'teacher' : 'student'
  );
  const workspaceOpen = ref(false);
  const panel = ref<WorkspacePanel>('create');
  const tool = ref<string>('图像生成');
  const prompt = ref('');
  const selectedModel = ref(0);
  const resultStatus = ref('等待创作');
  const resultMode = ref<'empty' | 'loading' | 'done'>('empty');
  const generating = ref(false);
  const codeLeft = ref(0);
  const paying = ref(false);
  const payMethod = ref<PayMethod>('wechat');
  const billingCycle = ref<BillingCycle>('month');
  const pendingEntry = ref<LabEntry>('entry');
  const inviteTarget = ref<'teacher' | 'classmate'>('teacher');
  const materialUploaded = ref(false);
  const selectedPlanName = ref<string>(PLANS.standard.name);
  const selectedPlanPrice = ref<number>(PLANS.standard.price);

  const modals = reactive<Record<ModalKey, boolean>>({
    lab: false,
    offline: false,
    auth: false,
    verify: false,
    invite: false,
    payment: false,
  });

  const authForm = reactive({ name: '', phone: '', code: '', password: '' });
  const verifyForm = reactive({
    school: '',
    identityId: '',
    department: '',
    year: '',
    method: '学信网在线验证',
  });
  const offlineForm = reactive({
    school: '',
    name: '',
    phone: '',
    request: '',
  });
  const inviteForm = reactive({
    name: '',
    contact: '',
    permission: '仅查看与点评',
    message: '',
  });

  let codeTimer: number | null = null;
  let genTimers: number[] = [];

  onBeforeUnmount(() => {
    if (codeTimer) window.clearInterval(codeTimer);
    genTimers.forEach((id) => window.clearTimeout(id));
  });

  const persistCredits = (next: number) => {
    credits.value = next;
    localStorage.setItem('yuanjing-credits', String(next));
  };

  const isVerified = () => localStorage.getItem(`yuanjing-${authRole.value}-verified`) === 'true';

  const closeAllModals = () => {
    modals.lab = false;
    modals.offline = false;
    modals.auth = false;
    modals.verify = false;
    modals.invite = false;
    modals.payment = false;
  };

  const closeModal = (key: ModalKey) => {
    modals[key] = false;
  };

  const openModal = (key: ModalKey) => {
    closeAllModals();
    modals[key] = true;
  };

  const openAuthModal = (mode: AuthMode) => {
    authMode.value = mode;
    void (async () => {
      try {
        const response = await fetch(`/api/multiTenant/session?v=${Date.now()}`, {
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        const body = response.ok ? await response.json() as { data?: { enabled?: boolean; adminPath?: string } } : undefined;
        if (body?.data?.enabled && typeof body.data.adminPath === 'string' && /^\/[a-f0-9]{32}$/.test(body.data.adminPath)) {
          window.location.assign(body.data.adminPath);
          return;
        }
        if (body?.data?.enabled) return;
      } catch {
        /* 会话读不到时仍打开单机登录 */
      }
      openModal('auth');
    })();
  };

  const openStudio = () => {
    window.location.hash = '#/home';
  };

  const studioLoggedIn = async () => {
    try {
      const response = await fetch(`/api/multiTenant/session?v=${Date.now()}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      const body = response.ok ? await response.json() as { data?: { enabled?: boolean; user?: { id?: string } | null } } : undefined;
      if (body?.data?.enabled) return !!body.data.user?.id;
    } catch {
      /* 会话读不到时再看单机账号 */
    }
    try {
      const response = await fetch('/api/settings/get', {
        headers: { Accept: 'application/json', 'Cache-Control': 'no-cache', 'x-toonflow-workspace': '1' },
        cache: 'no-store',
      });
      if (!response.ok) return false;
      const body = await response.json() as { data?: { toonflowAccount?: { token?: unknown } | null } };
      return typeof body.data?.toonflowAccount?.token === 'string' && !!body.data.toonflowAccount.token.trim();
    } catch {
      return false;
    }
  };

  const enterEngine = () => {
    void studioLoggedIn().then((loggedInNow) => {
      if (loggedInNow) {
        openStudio();
        return;
      }
      openAuthModal('login');
    });
  };

  const openWorkspace = () => {
    closeAllModals();
    openStudio();
  };

  const selectPlan = (planKey: string) => {
    const map: Record<string, keyof typeof PLANS> = {
      campus: 'standard',
      standard: 'standard',
      advanced: 'advanced',
      pro: 'pro',
      vip: 'pro',
    };
    const key = map[planKey] || 'standard';
    selectedPlanName.value = PLANS[key].name;
    selectedPlanPrice.value = PLANS[key].price;
  };

  const continuePending = (entry: LabEntry = pendingEntry.value) => {
    if (entry === 'online') {
      openWorkspace();
      return;
    }
    if (entry === 'offline') {
      openModal('offline');
      return;
    }
    if (entry === 'payment') {
      openModal('payment');
      return;
    }
    openModal('lab');
  };

  const enterLab = (entry: LabEntry) => {
    pendingEntry.value = entry;
    if (loggedIn.value && isVerified()) {
      continuePending(entry);
      return;
    }
    openAuthModal('login');
  };

  const openInvite = (target: 'teacher' | 'classmate') => {
    inviteTarget.value = target;
    inviteForm.permission = target === 'teacher' ? '仅查看与点评' : '可编辑与上传素材';
    openModal('invite');
  };

  const onAction = (action: string, planKey?: string) => {
    if (action === 'login' || action === 'register') {
      openAuthModal(action);
    } else if (action === 'enter-engine' || action === 'join-team') {
      enterEngine();
    } else if (action === 'workspace' || action === 'demo' || action === 'online-lab') {
      openStudio();
    } else if (action === 'enter-lab') {
      enterLab('entry');
    } else if (action === 'offline-lab') {
      openModal('offline');
    } else if (action === 'back-home') {
      workspaceOpen.value = false;
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else if (action === 'buy') {
      if (planKey) selectPlan(planKey);
      if (loggedIn.value) {
        openModal('payment');
      } else {
        enterLab('payment');
      }
    } else if (action === 'projects') {
      showToast('线下实验室与线上创作平台将随学校入驻同步开放');
    } else if (action === 'invite-teacher') {
      openInvite('teacher');
    } else if (action === 'invite-classmate') {
      openInvite('classmate');
    }
  };

  const sendCode = () => {
    if (codeLeft.value > 0) return;
    codeLeft.value = 60;
    if (codeTimer) window.clearInterval(codeTimer);
    codeTimer = window.setInterval(() => {
      if (codeLeft.value <= 1) {
        if (codeTimer) {
          window.clearInterval(codeTimer);
          codeTimer = null;
        }
        codeLeft.value = 0;
        return;
      }
      codeLeft.value -= 1;
    }, 1000);
    showToast('演示验证码：123456');
  };

  const submitAuth = () => {
    loggedIn.value = true;
    localStorage.setItem('yuanjing-user', 'true');
    closeModal('auth');
    if (authMode.value === 'register') {
      persistCredits(20);
      showToast(`账户创建成功，请完成${authRole.value === 'teacher' ? '教师' : '学生'}身份认证`);
      window.setTimeout(() => openModal('verify'), 220);
      return;
    }
    if (isVerified()) {
      showToast('登录成功');
      window.setTimeout(() => continuePending(), 220);
      return;
    }
    showToast(`登录成功，请完成${authRole.value === 'teacher' ? '教师' : '学生'}身份认证`);
    window.setTimeout(() => openModal('verify'), 220);
  };

  const submitVerification = () => {
    if (!materialUploaded.value) {
      showToast(authRole.value === 'teacher' ? '请先上传工作证或任职证明' : '请先上传学生证照片');
      return;
    }
    localStorage.setItem(`yuanjing-${authRole.value}-verified`, 'true');
    localStorage.setItem('yuanjing-auth-role', authRole.value);
    closeModal('verify');
    showToast(authRole.value === 'teacher' ? '教师身份认证已完成' : '学生身份认证已完成');
    window.setTimeout(() => continuePending(), 280);
  };

  const submitOffline = () => {
    closeModal('offline');
    offlineForm.school = '';
    offlineForm.name = '';
    offlineForm.phone = '';
    offlineForm.request = '';
    showToast('线下创作预约已提交，等待学校实验室确认');
  };

  const submitInvite = () => {
    closeModal('invite');
    inviteForm.name = '';
    inviteForm.contact = '';
    inviteForm.permission = inviteTarget.value === 'teacher' ? '仅查看与点评' : '可编辑与上传素材';
    inviteForm.message = '';
    showToast(inviteTarget.value === 'teacher' ? '老师点评邀请链接已生成' : '同学共创邀请链接已生成');
  };

  const confirmPayment = () => {
    if (paying.value) return;
    paying.value = true;
    window.setTimeout(() => {
      const matched = Object.values(PLANS).find((p) => p.name === selectedPlanName.value) || PLANS.standard;
      const multiplier = billingCycle.value === 'year' ? 12 : 1;
      persistCredits(credits.value + matched.credits * multiplier);
      closeModal('payment');
      paying.value = false;
      showToast(`${selectedPlanName.value}已开通，积分已到账`);
    }, 900);
  };

  const randomPrompt = () => {
    prompt.value = SAMPLE_PROMPTS[Math.floor(Math.random() * SAMPLE_PROMPTS.length)];
  };

  const generate = () => {
    if (!prompt.value.trim()) {
      showToast('请先输入创作描述');
      return;
    }
    if (credits.value < 12) {
      openModal('payment');
      return;
    }
    generating.value = true;
    resultMode.value = 'loading';
    resultStatus.value = '生成中 36%';
    genTimers.forEach((id) => window.clearTimeout(id));
    genTimers = [
      window.setTimeout(() => {
        resultStatus.value = '生成中 78%';
      }, 900),
      window.setTimeout(() => {
        resultMode.value = 'done';
        resultStatus.value = '已完成 · 2 张';
        generating.value = false;
        persistCredits(credits.value - 12);
        showToast('创作完成，已消耗 12 积分');
      }, 2400),
    ];
  };

  const roleCopy = computed(() => {
    if (authRole.value === 'teacher') {
      return {
        name: '教师',
        brandTitle: '元镜教师认证',
        progress: '2 教师认证',
        verificationTitle: '完成教师身份认证',
        verificationSubtitle: '认证后可查看学生作品版本、批注点评并协同管理课程项目。',
        idLabel: '工号',
        idPlaceholder: '请输入教职工工号',
        majorLabel: '所在院系',
        majorPlaceholder: '如：数字媒体艺术系',
        yearLabel: '职称 / 身份',
        yearOptions: ['讲师', '副教授', '教授', '实验指导教师', '企业导师'],
        methodOptions: ['教务系统认证', '学校邮箱认证', '人工审核'],
        materialLabel: '工作证或任职证明',
        agreement: '本人承诺所填教师身份与证明材料真实有效。',
        submitText: '提交教师认证',
      };
    }
    return {
      name: '学生',
      brandTitle: '元镜学生认证',
      progress: '2 学生认证',
      verificationTitle: '完成学生身份认证',
      verificationSubtitle: '认证后即可享受普惠算力、校园创作权益与真实项目实训机会。',
      idLabel: '学号',
      idPlaceholder: '请输入在校学号',
      majorLabel: '专业名称',
      majorPlaceholder: '如：数字媒体艺术',
      yearLabel: '入学年份',
      yearOptions: ['2026 级', '2025 级', '2024 级', '2023 级', '2022 级'],
      methodOptions: ['学信网在线验证', '学校邮箱认证', '学生证审核'],
      materialLabel: '学生证或校园卡照片',
      agreement: '本人承诺所填学生身份与证明材料真实有效。',
      submitText: '提交学生认证',
    };
  });

  const panelTitle = computed(
    () => WORKSPACE_NAV.find((item) => item.id === panel.value)?.label || '线上创作'
  );

  const toolPlaceholder = computed(
    () => WORKSPACE_TOOLS.find((item) => item.name === tool.value)?.placeholder || WORKSPACE_TOOLS[0].placeholder
  );

  const paymentPriceText = computed(() => {
    const total =
      billingCycle.value === 'year'
        ? Math.round(selectedPlanPrice.value * 12 * 0.85)
        : selectedPlanPrice.value;
    return `¥${total}`;
  });

  const setWorkspaceOpen = (val: boolean) => {
    workspaceOpen.value = val;
  };
  const setPanel = (val: WorkspacePanel) => {
    panel.value = val;
  };
  const setTool = (val: string) => {
    tool.value = val;
  };
  const setPrompt = (val: string) => {
    prompt.value = val;
  };
  const setSelectedModel = (val: number) => {
    selectedModel.value = val;
  };
  const setPayMethod = (val: PayMethod) => {
    payMethod.value = val;
  };
  const setBillingCycle = (val: BillingCycle) => {
    billingCycle.value = val;
  };
  const setMaterialUploaded = (val: boolean) => {
    materialUploaded.value = val;
  };
  const setAuthRole = (role: AuthRole) => {
    authRole.value = role;
    materialUploaded.value = false;
  };
  const setAuthMode = (mode: AuthMode) => {
    authMode.value = mode;
  };

  return reactive({
    loggedIn,
    credits,
    authMode,
    authRole,
    roleCopy,
    workspaceOpen,
    setWorkspaceOpen,
    panel,
    setPanel,
    panelTitle,
    tool,
    setTool,
    toolPlaceholder,
    prompt,
    setPrompt,
    selectedModel,
    setSelectedModel,
    resultStatus,
    resultMode,
    generating,
    codeLeft,
    paying,
    payMethod,
    setPayMethod,
    billingCycle,
    setBillingCycle,
    inviteTarget,
    materialUploaded,
    setMaterialUploaded,
    selectedPlanName,
    paymentPriceText,
    modals,
    authForm,
    verifyForm,
    offlineForm,
    inviteForm,
    setAuthRole,
    setAuthMode,
    openModal,
    closeModal,
    closeAllModals,
    selectPlan,
    onAction,
    sendCode,
    submitAuth,
    submitVerification,
    submitOffline,
    submitInvite,
    confirmPayment,
    randomPrompt,
    generate,
  });
}

export type LabState = ReturnType<typeof useLabState>;
