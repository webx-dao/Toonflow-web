import { ref, computed, watch, onUnmounted, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
export type AuthRole = "student" | "teacher";
export type LabDestination = "entry" | "online" | "offline" | "payment";
export type LabPanel = "create" | "works" | "teacher" | "team" | "projects" | "membership";

const membershipPlans = {
  standard: { name: "入门版 / 标准版", price: 39, credits: 700 },
  advanced: { name: "进阶版", price: 169, credits: 4600 },
  pro: { name: "高级版", price: 599, credits: 16300 },
} as const;

const authRoleCopy = {
  student: {
    name: "学生",
    accountTitle: "创建学生账户",
    accountSubtitle: "创建账户后需完成学生身份认证。",
    nextButton: "下一步：学生认证",
    progress: "2 学生认证",
    brandTitle: "学生身份认证",
    verificationTitle: "认证后进入实验室",
    verificationSubtitle: "实验室仅面向合作高校在校学生开放。认证信息用于确认学校权益与线下实验室权限。",
    idLabel: "学号",
    idPlaceholder: "请输入学号",
    majorLabel: "专业",
    majorPlaceholder: "例如：数字媒体艺术",
    yearLabel: "入学年份",
    yearOptions: ["2023", "2024", "2025", "2026"],
    methodOptions: ["学生证认证", "学信信息认证", "学校统一认证"],
    materialLabel: "学生证材料",
    uploadTitle: "上传学生证照片",
    uploadHint: "需清晰显示姓名、学校与有效期",
    uploadedTitle: "学生证材料已添加",
    uploadedHint: "系统将在提交后进行学校与学籍核验",
    agreement: "我授权平台核验学生身份，仅用于实验室准入与权益确认",
    submitText: "提交认证并进入实验室",
    missingMaterial: "请先上传学生证材料",
    successText: "学生身份认证通过，20 积分已到账",
  },
  teacher: {
    name: "老师",
    accountTitle: "创建老师账户",
    accountSubtitle: "创建账户后需完成老师身份认证。",
    nextButton: "下一步：老师认证",
    progress: "2 老师认证",
    brandTitle: "老师身份认证",
    verificationTitle: "认证后进入教师工作台",
    verificationSubtitle: "实验室面向合作高校教师与项目导师开放。认证信息用于开通作品点评、课程管理与项目指导权限。",
    idLabel: "工号",
    idPlaceholder: "请输入教师工号",
    majorLabel: "院系 / 职称",
    majorPlaceholder: "例如：数字媒体艺术系 / 讲师",
    yearLabel: "任教年份",
    yearOptions: ["2021", "2022", "2023", "2024", "2025", "2026"],
    methodOptions: ["教师证认证", "学校统一认证", "院系邀请认证"],
    materialLabel: "教师认证材料",
    uploadTitle: "上传教师证或在职证明",
    uploadHint: "需清晰显示姓名、学校、院系或职务信息",
    uploadedTitle: "教师认证材料已添加",
    uploadedHint: "系统将在提交后进行学校与教师身份核验",
    agreement: "我授权平台核验教师身份，仅用于实验室准入、点评与教学权限确认",
    submitText: "提交老师认证并进入实验室",
    missingMaterial: "请先上传教师认证材料",
    successText: "老师身份认证通过，点评与教学权限已开通",
  },
} as const;

const toolPlaceholders: Record<string, string> = {
  图像生成: "描述画面、风格、光影和构图...",
  视频生成: "描述主体动作、镜头运动与视频氛围...",
  智能分镜: "输入故事梗概、人物和场景要求...",
  数字人: "输入数字人口播内容和表现要求...",
};

const prompts = [
  "宋代美学风格的现代书店，柔和天光，留白构图，建筑摄影",
  "赛博朋克成都街头，雨夜，红蓝霓虹，一位年轻导演正在取景",
  "中国传统皮影戏角色的未来机械化设计，黑金配色，精细纹理",
  "海边废弃电影院，黄昏，一束光穿过破旧银幕，电影静帧质感",
];

const panelTitles: Record<LabPanel, string> = {
  create: "线上创作",
  works: "我的作品",
  teacher: "老师点评",
  team: "团队共创",
  projects: "共研项目",
  membership: "会员中心",
};

const defaultPrompt = "未来感的东方建筑坐落在云海之上，金色晨光穿过建筑结构，电影级光影，宽银幕构图";

export function useLabSession() {
  const route = useRoute();
  const router = useRouter();

  const loggedIn = ref(localStorage.getItem("yuanjing-user") === "true");
  const credits = ref(Number(localStorage.getItem("yuanjing-credits") || 20));
  const authMode = ref<"login" | "register">("register");
  const authRole = ref<AuthRole>(localStorage.getItem("yuanjing-auth-role") === "teacher" ? "teacher" : "student");
  const selectedPlan = ref<string>(membershipPlans.standard.name);
  const selectedPrice = ref<number>(membershipPlans.standard.price);
  const pendingDestination = ref<LabDestination>("entry");
  const materialUploaded = ref(false);
  const inviteType = ref<"teacher" | "classmate">("teacher");
  const workspace = ref(false);
  const panel = ref<LabPanel>("create");
  const tool = ref("图像生成");
  const prompt = ref(defaultPrompt);
  const selectedModel = ref(0);
  const resultStatus = ref("等待创作");
  const resultMode = ref<"empty" | "loading" | "done">("empty");
  const generating = ref(false);
  const toast = ref("");
  const toastOn = ref(false);
  const codeLeft = ref(0);
  const paying = ref(false);
  const payMethod = ref<"wechat" | "alipay">("wechat");
  const billingCycle = ref<"month" | "year">("month");
  const modals = reactive({
    auth: false,
    payment: false,
    lab: false,
    offline: false,
    verify: false,
    invite: false,
  });

  const authForm = reactive({ name: "", phone: "", code: "", password: "" });
  const verifyForm = reactive({ school: "", identityId: "", department: "", year: "", method: "学生证认证" });
  const offlineForm = reactive({ school: "", name: "", phone: "", request: "" });
  const inviteForm = reactive({ name: "", contact: "", permission: "仅查看与点评", message: "" });

  let toastTimer = 0;
  let codeTimer = 0;
  const generateTimers: number[] = [];

  const roleCopy = computed(() => authRoleCopy[authRole.value]);
  const creditsText = computed(() => `${credits.value.toLocaleString()} 积分`);
  const panelTitle = computed(() => panelTitles[panel.value]);
  const promptCount = computed(() => prompt.value.length);
  const registerMode = computed(() => authMode.value === "register");
  const authTitle = computed(() => (registerMode.value ? roleCopy.value.accountTitle : "欢迎回来"));
  const authSubtitle = computed(() => (registerMode.value ? roleCopy.value.accountSubtitle : "登录后继续使用实验室服务。"));
  const authSubmitText = computed(() => (registerMode.value ? roleCopy.value.nextButton : "登录"));
  const authSwitchLead = computed(() => (registerMode.value ? "已有账户？" : "还没有账户？"));
  const authSwitchText = computed(() => (registerMode.value ? "直接登录" : "免费注册"));
  const codeText = computed(() => (codeLeft.value > 0 ? `${codeLeft.value}s 后重试` : "获取验证码"));
  const uploadTitle = computed(() => (materialUploaded.value ? roleCopy.value.uploadedTitle : roleCopy.value.uploadTitle));
  const uploadHint = computed(() => (materialUploaded.value ? roleCopy.value.uploadedHint : roleCopy.value.uploadHint));
  const inviteTitle = computed(() => (inviteType.value === "teacher" ? "邀请老师点评" : "邀请同学共创"));
  const inviteSubtitle = computed(() =>
    inviteType.value === "teacher" ? "老师将收到作品查看、批注与评价链接。" : "同学将收到项目邀请，并按权限参与共同创作。",
  );
  const paymentPriceText = computed(() => `¥${Number(selectedPrice.value).toFixed(2)}`);
  const toolPlaceholder = computed(() => toolPlaceholders[tool.value] || toolPlaceholders["图像生成"]);

  function showToast(message: string) {
    toast.value = message;
    toastOn.value = true;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastOn.value = false;
    }, 2600);
  }

  function closeModal(name: keyof typeof modals) {
    modals[name] = false;
  }

  function closeAllModals() {
    (Object.keys(modals) as Array<keyof typeof modals>).forEach((key) => {
      modals[key] = false;
    });
  }

  function isRoleVerified(role = authRole.value) {
    return localStorage.getItem(`yuanjing-${role}-verified`) === "true";
  }

  function persistCredits() {
    localStorage.setItem("yuanjing-credits", String(credits.value));
  }

  function resetMaterial() {
    materialUploaded.value = false;
  }

  function setAuthRole(role: AuthRole) {
    authRole.value = role;
    localStorage.setItem("yuanjing-auth-role", role);
    verifyForm.method = authRoleCopy[role].methodOptions[0];
    verifyForm.year = "";
    resetMaterial();
  }

  function setAuthMode(mode: "login" | "register") {
    authMode.value = mode;
    modals.auth = true;
  }

  function enterWorkspace() {
    workspace.value = true;
    window.scrollTo(0, 0);
  }

  function leaveWorkspace() {
    workspace.value = false;
    window.scrollTo(0, 0);
  }

  function openPayment(plan = selectedPlan.value, price = selectedPrice.value) {
    selectedPlan.value = plan;
    selectedPrice.value = price;
    modals.payment = true;
  }

  function selectMembershipPlan(key: string) {
    const plan = membershipPlans[key as keyof typeof membershipPlans] || membershipPlans.standard;
    selectedPlan.value = plan.name;
    selectedPrice.value = plan.price;
    return plan;
  }

  function routeToDestination(destination = pendingDestination.value) {
    if (destination === "online") return enterWorkspace();
    if (destination === "offline") {
      modals.offline = true;
      return;
    }
    if (destination === "payment") return openPayment();
    modals.lab = true;
  }

  function requireVerification(destination: LabDestination) {
    pendingDestination.value = destination;
    if (isRoleVerified()) return routeToDestination(destination);
    if (loggedIn.value) {
      modals.verify = true;
      return;
    }
    setAuthMode("register");
  }

  function openInvite(type: "teacher" | "classmate") {
    inviteType.value = type;
    inviteForm.permission = type === "teacher" ? "仅查看与点评" : "可编辑与上传素材";
    modals.invite = true;
  }

  function onAction(action: string, plan?: string, price?: string) {
    if (action === "login") {
      pendingDestination.value = "entry";
      setAuthMode("login");
    }
    if (action === "register") {
      pendingDestination.value = "entry";
      setAuthMode("register");
    }
    if (action === "workspace" || action === "demo") requireVerification("online");
    if (action === "enter-lab") requireVerification("entry");
    if (action === "online-lab") {
      closeModal("lab");
      requireVerification("online");
    }
    if (action === "offline-lab") {
      closeModal("lab");
      requireVerification("offline");
    }
    if (action === "back-home") leaveWorkspace();
    if (action === "buy") {
      if (plan && plan in membershipPlans) selectMembershipPlan(plan);
      else if (plan || price) {
        selectedPlan.value = plan || membershipPlans.standard.name;
        selectedPrice.value = Number(price || membershipPlans.standard.price);
      }
      requireVerification("payment");
    }
    if (action === "projects") showToast("线下实验室与线上创作平台将随学校入驻同步开放");
    if (action === "invite-teacher") openInvite("teacher");
    if (action === "invite-classmate") openInvite("classmate");
  }

  function sendCode() {
    if (codeLeft.value > 0) return;
    codeLeft.value = 60;
    window.clearInterval(codeTimer);
    codeTimer = window.setInterval(() => {
      codeLeft.value -= 1;
      if (codeLeft.value <= 0) window.clearInterval(codeTimer);
    }, 1000);
    showToast("演示验证码：123456");
  }

  function submitAuth() {
    loggedIn.value = true;
    localStorage.setItem("yuanjing-user", "true");
    closeModal("auth");
    if (authMode.value === "register") {
      credits.value = 20;
      persistCredits();
      showToast(`账户创建成功，请完成${roleCopy.value.name}身份认证`);
      window.setTimeout(() => {
        modals.verify = true;
      }, 250);
      return;
    }
    if (isRoleVerified()) {
      showToast("登录成功");
      window.setTimeout(() => routeToDestination(), 250);
      return;
    }
    showToast(`登录成功，请完成${roleCopy.value.name}身份认证`);
    window.setTimeout(() => {
      modals.verify = true;
    }, 250);
  }

  function submitVerification() {
    if (!materialUploaded.value) {
      showToast(roleCopy.value.missingMaterial);
      return;
    }
    localStorage.setItem(`yuanjing-${authRole.value}-verified`, "true");
    localStorage.setItem("yuanjing-auth-role", authRole.value);
    closeModal("verify");
    showToast(roleCopy.value.successText);
    window.setTimeout(() => routeToDestination(), 300);
  }

  function submitOffline() {
    closeModal("offline");
    offlineForm.school = "";
    offlineForm.name = "";
    offlineForm.phone = "";
    offlineForm.request = "";
    showToast("线下创作预约已提交，等待学校实验室确认");
  }

  function submitInvite() {
    closeModal("invite");
    const teacher = inviteType.value === "teacher";
    inviteForm.name = "";
    inviteForm.contact = "";
    inviteForm.message = "";
    showToast(teacher ? "老师点评邀请链接已生成" : "同学共创邀请链接已生成");
  }

  function confirmPayment() {
    if (paying.value) return;
    paying.value = true;
    window.setTimeout(() => {
      const matched = Object.values(membershipPlans).find((plan) => plan.name === selectedPlan.value);
      credits.value += matched ? matched.credits : membershipPlans.standard.credits;
      persistCredits();
      closeModal("payment");
      paying.value = false;
      showToast(`${selectedPlan.value}已开通，积分已到账`);
    }, 900);
  }

  function randomPrompt() {
    prompt.value = prompts[Math.floor(Math.random() * prompts.length)];
  }

  function generate() {
    if (!prompt.value.trim()) {
      showToast("请先输入创作描述");
      return;
    }
    if (credits.value < 12) {
      openPayment();
      return;
    }
    generating.value = true;
    resultMode.value = "loading";
    resultStatus.value = "生成中 36%";
    generateTimers.push(
      window.setTimeout(() => {
        resultStatus.value = "生成中 78%";
      }, 900),
    );
    generateTimers.push(
      window.setTimeout(() => {
        resultMode.value = "done";
        resultStatus.value = "已完成 · 2 张";
        generating.value = false;
        credits.value -= 12;
        persistCredits();
        showToast("创作完成，已消耗 12 积分");
      }, 2600),
    );
  }

  function consumeLaunchQuery() {
    const auth = route.query.auth;
    const entry = route.query.entry;
    const plan = route.query.plan;
    if (!auth && !entry && !plan) return;
    if (auth === "register") setAuthMode("register");
    if (auth === "login") setAuthMode("login");
    if (entry === "online") requireVerification("online");
    if (entry === "offline") requireVerification("offline");
    if (typeof plan === "string" && plan) {
      const aliases: Record<string, string> = { campus: "standard", vip: "pro" };
      selectMembershipPlan(aliases[plan] || plan);
      requireVerification("payment");
    }
    router.replace({ name: "portal", query: {} });
  }

  watch(() => route.query, consumeLaunchQuery, { immediate: true });

  onUnmounted(() => {
    window.clearTimeout(toastTimer);
    window.clearInterval(codeTimer);
    generateTimers.forEach((id) => window.clearTimeout(id));
  });

  return reactive({
    loggedIn,
    credits,
    creditsText,
    authMode,
    authRole,
    roleCopy,
    workspace,
    panel,
    panelTitle,
    tool,
    prompt,
    promptCount,
    toolPlaceholder,
    selectedModel,
    resultStatus,
    resultMode,
    generating,
    toast,
    toastOn,
    codeLeft,
    codeText,
    paying,
    payMethod,
    billingCycle,
    modals,
    authForm,
    verifyForm,
    offlineForm,
    inviteForm,
    registerMode,
    authTitle,
    authSubtitle,
    authSubmitText,
    authSwitchLead,
    authSwitchText,
    materialUploaded,
    uploadTitle,
    uploadHint,
    inviteTitle,
    inviteSubtitle,
    selectedPlan,
    paymentPriceText,
    closeModal,
    closeAllModals,
    setAuthRole,
    setAuthMode,
    onAction,
    sendCode,
    submitAuth,
    submitVerification,
    submitOffline,
    submitInvite,
    confirmPayment,
    randomPrompt,
    generate,
    resetMaterial,
  });
}

export type LabSession = ReturnType<typeof useLabSession>;
