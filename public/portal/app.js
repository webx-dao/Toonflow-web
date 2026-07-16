const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const state = {
  loggedIn: localStorage.getItem('yuanjing-user') === 'true',
  verified: localStorage.getItem('yuanjing-student-verified') === 'true' || localStorage.getItem('yuanjing-teacher-verified') === 'true',
  credits: Number(localStorage.getItem('yuanjing-credits') || 20),
  authMode: 'register',
  authRole: localStorage.getItem('yuanjing-auth-role') === 'teacher' ? 'teacher' : 'student',
  selectedPlan: '入门版 / 标准版',
  selectedPrice: 39,
  pendingDestination: 'entry',
  studentCardUploaded: false,
  inviteType: 'teacher'
};

const membershipPlans = {
  standard: { name: '入门版 / 标准版', price: 39, credits: 700 },
  advanced: { name: '进阶版', price: 169, credits: 4600 },
  pro: { name: '高级版', price: 599, credits: 16300 }
};

function selectMembershipPlan(key = 'standard') {
  const plan = membershipPlans[key] || membershipPlans.standard;
  state.selectedPlan = plan.name;
  state.selectedPrice = plan.price;
  return plan;
}

const marketingView = $('#marketing-view');
const siteHeader = $('.site-header');
const appView = $('#app-view');
const authModal = $('#auth-modal');
const paymentModal = $('#payment-modal');
const labEntryModal = $('#lab-entry-modal');
const offlineModal = $('#offline-modal');
const verificationModal = $('#verification-modal');
const inviteModal = $('#invite-modal');
const toast = $('#toast');

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function openModal(modal) { modal.classList.remove('hidden'); }
function closeModal(modal) { modal.classList.add('hidden'); }

function isAuthRoleVerified(role = state.authRole) {
  return localStorage.getItem(`yuanjing-${role}-verified`) === 'true';
}

const authRoleCopy = {
  student: {
    name: '学生',
    accountTitle: '创建学生账户',
    accountSubtitle: '创建账户后需完成学生身份认证。',
    nextButton: '下一步：学生认证',
    progress: '2 学生认证',
    brandTitle: '学生身份认证',
    verificationTitle: '认证后进入实验室',
    verificationSubtitle: '实验室仅面向合作高校在校学生开放。认证信息用于确认学校权益与线下实验室权限。',
    idLabel: '学号',
    idPlaceholder: '请输入学号',
    majorLabel: '专业',
    majorPlaceholder: '例如：数字媒体艺术',
    yearLabel: '入学年份',
    yearOptions: ['2023', '2024', '2025', '2026'],
    methodOptions: ['学生证认证', '学信信息认证', '学校统一认证'],
    materialLabel: '学生证材料',
    uploadTitle: '上传学生证照片',
    uploadHint: '需清晰显示姓名、学校与有效期',
    uploadedTitle: '学生证材料已添加',
    uploadedHint: '系统将在提交后进行学校与学籍核验',
    agreement: '我授权平台核验学生身份，仅用于实验室准入与权益确认',
    submitText: '提交认证并进入实验室',
    missingMaterial: '请先上传学生证材料',
    successText: '学生身份认证通过，20 积分已到账'
  },
  teacher: {
    name: '老师',
    accountTitle: '创建老师账户',
    accountSubtitle: '创建账户后需完成老师身份认证。',
    nextButton: '下一步：老师认证',
    progress: '2 老师认证',
    brandTitle: '老师身份认证',
    verificationTitle: '认证后进入教师工作台',
    verificationSubtitle: '实验室面向合作高校教师与项目导师开放。认证信息用于开通作品点评、课程管理与项目指导权限。',
    idLabel: '工号',
    idPlaceholder: '请输入教师工号',
    majorLabel: '院系 / 职称',
    majorPlaceholder: '例如：数字媒体艺术系 / 讲师',
    yearLabel: '任教年份',
    yearOptions: ['2021', '2022', '2023', '2024', '2025', '2026'],
    methodOptions: ['教师证认证', '学校统一认证', '院系邀请认证'],
    materialLabel: '教师认证材料',
    uploadTitle: '上传教师证或在职证明',
    uploadHint: '需清晰显示姓名、学校、院系或职务信息',
    uploadedTitle: '教师认证材料已添加',
    uploadedHint: '系统将在提交后进行学校与教师身份核验',
    agreement: '我授权平台核验教师身份，仅用于实验室准入、点评与教学权限确认',
    submitText: '提交老师认证并进入实验室',
    missingMaterial: '请先上传教师认证材料',
    successText: '老师身份认证通过，点评与教学权限已开通'
  }
};

function updateAuthCopy() {
  const copy = authRoleCopy[state.authRole];
  if (state.authMode !== 'register') return;
  $('#auth-title').textContent = copy.accountTitle;
  $('#auth-subtitle').textContent = copy.accountSubtitle;
  $('#auth-progress-verify-label').textContent = copy.progress;
  $('.submit-auth').textContent = copy.nextButton;
}

function resetVerificationUpload() {
  state.studentCardUploaded = false;
  const uploadButton = $('#student-card-upload');
  if (!uploadButton) return;
  const copy = authRoleCopy[state.authRole];
  uploadButton.classList.remove('uploaded');
  uploadButton.querySelector('b').textContent = copy.uploadTitle;
  uploadButton.querySelector('small').textContent = copy.uploadHint;
}

function updateVerificationCopy() {
  const copy = authRoleCopy[state.authRole];
  $('#verification-brand-title').textContent = copy.brandTitle;
  $('#verification-progress-label').textContent = copy.progress;
  $('#verification-title').textContent = copy.verificationTitle;
  $('#verification-subtitle').textContent = copy.verificationSubtitle;
  $('#verification-id-label').childNodes[0].textContent = copy.idLabel;
  $('#verification-id').placeholder = copy.idPlaceholder;
  $('#verification-major-label').childNodes[0].textContent = copy.majorLabel;
  $('#verification-major').placeholder = copy.majorPlaceholder;
  $('#verification-year-label').childNodes[0].textContent = copy.yearLabel;
  $('#verification-year').innerHTML = '<option value="">请选择</option>' + copy.yearOptions.map(year => `<option>${year}</option>`).join('');
  $('#verification-method').innerHTML = copy.methodOptions.map(method => `<option>${method}</option>`).join('');
  $('#verification-material-label').textContent = copy.materialLabel;
  $('#verification-agreement').textContent = copy.agreement;
  $('#verification-submit').textContent = copy.submitText;
  resetVerificationUpload();
}

function setAuthRole(role) {
  state.authRole = role;
  localStorage.setItem('yuanjing-auth-role', role);
  $$('[data-auth-role]').forEach(button => button.classList.toggle('active', button.dataset.authRole === role));
  updateAuthCopy();
  updateVerificationCopy();
}

function setAuthMode(mode) {
  state.authMode = mode;
  const register = mode === 'register';
  const copy = authRoleCopy[state.authRole];
  $('#auth-title').textContent = register ? copy.accountTitle : '欢迎回来';
  $('#auth-subtitle').textContent = register ? copy.accountSubtitle : '登录后继续使用实验室服务。';
  $$('.register-only').forEach(el => {
    el.classList.toggle('hidden', !register);
    $$('input, select', el).forEach(control => { control.disabled = !register; });
  });
  $('.submit-auth').textContent = register ? copy.nextButton : '登录';
  $('.auth-switch').childNodes[0].textContent = register ? '已有账户？' : '还没有账户？';
  $('#auth-switch').textContent = register ? '直接登录' : '免费注册';
  if (register) updateAuthCopy();
  openModal(authModal);
}

function enterWorkspace() {
  marketingView.classList.add('hidden');
  siteHeader.classList.add('hidden');
  appView.classList.remove('hidden');
  document.body.scrollTop = 0;
  document.documentElement.scrollTop = 0;
  updateCredits();
}

function leaveWorkspace() {
  appView.classList.add('hidden');
  marketingView.classList.remove('hidden');
  siteHeader.classList.remove('hidden');
  location.hash = '#home';
}

function openPayment(plan = state.selectedPlan, price = state.selectedPrice) {
  state.selectedPlan = plan;
  state.selectedPrice = price;
  $('#payment-plan').textContent = plan;
  $('#payment-price').textContent = `¥${Number(price).toFixed(2)}`;
  openModal(paymentModal);
}

function updateCredits() {
  $('#credit-count').textContent = `${state.credits.toLocaleString()} 积分`;
  localStorage.setItem('yuanjing-credits', String(state.credits));
}

function routeToDestination(destination = state.pendingDestination) {
  if (destination === 'online') return enterWorkspace();
  if (destination === 'offline') return openModal(offlineModal);
  if (destination === 'payment') return openPayment(state.selectedPlan, state.selectedPrice);
  openModal(labEntryModal);
}

function requireStudentVerification(destination) {
  state.pendingDestination = destination;
  if (isAuthRoleVerified()) return routeToDestination(destination);
  if (state.loggedIn) {
    updateVerificationCopy();
    return openModal(verificationModal);
  }
  setAuthMode('register');
}

function openInvite(type) {
  state.inviteType = type;
  const teacher = type === 'teacher';
  $('#invite-title').textContent = teacher ? '邀请老师点评' : '邀请同学共创';
  $('#invite-subtitle').textContent = teacher ? '老师将收到作品查看、批注与评价链接。' : '同学将收到项目邀请，并按权限参与共同创作。';
  const permission = $('#invite-form select');
  permission.value = teacher ? '仅查看与点评' : '可编辑与上传素材';
  openModal(inviteModal);
}

$$('[data-action]').forEach(button => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;
    if (action === 'login') { state.pendingDestination = 'entry'; setAuthMode('login'); }
    if (action === 'register') { state.pendingDestination = 'entry'; setAuthMode('register'); }
    if (action === 'workspace' || action === 'demo') requireStudentVerification('online');
    if (action === 'enter-lab') requireStudentVerification('entry');
    if (action === 'online-lab') {
      closeModal(labEntryModal);
      requireStudentVerification('online');
    }
    if (action === 'offline-lab') {
      closeModal(labEntryModal);
      requireStudentVerification('offline');
    }
    if (action === 'back-home') leaveWorkspace();
    if (action === 'buy') {
      if (membershipPlans[button.dataset.plan]) {
        selectMembershipPlan(button.dataset.plan);
      } else {
        state.selectedPlan = button.dataset.plan || membershipPlans.standard.name;
        state.selectedPrice = Number(button.dataset.price || membershipPlans.standard.price);
      }
      requireStudentVerification('payment');
    }
    if (action === 'projects') showToast('线下实验室与线上创作平台将随学校入驻同步开放');
    if (action === 'invite-teacher') openInvite('teacher');
    if (action === 'invite-classmate') openInvite('classmate');
  });
});

$$('.modal-close').forEach(button => button.addEventListener('click', () => closeModal(button.closest('.modal-backdrop'))));
$$('.modal-backdrop').forEach(backdrop => backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(backdrop); }));

$$('[data-auth-role]').forEach(button => button.addEventListener('click', () => setAuthRole(button.dataset.authRole)));
$('#auth-switch').addEventListener('click', () => setAuthMode(state.authMode === 'register' ? 'login' : 'register'));
$('#send-code').addEventListener('click', e => {
  let count = 60;
  e.currentTarget.disabled = true;
  e.currentTarget.textContent = `${count}s 后重试`;
  const timer = setInterval(() => {
    count -= 1;
    e.currentTarget.textContent = `${count}s 后重试`;
    if (count <= 0) { clearInterval(timer); e.currentTarget.disabled = false; e.currentTarget.textContent = '获取验证码'; }
  }, 1000);
  showToast('演示验证码：123456');
});

$('#auth-form').addEventListener('submit', e => {
  e.preventDefault();
  state.loggedIn = true;
  localStorage.setItem('yuanjing-user', 'true');
  closeModal(authModal);
  if (state.authMode === 'register') {
    state.credits = 20;
    updateCredits();
    showToast(`账户创建成功，请完成${authRoleCopy[state.authRole].name}身份认证`);
    setTimeout(() => {
      updateVerificationCopy();
      openModal(verificationModal);
    }, 250);
  } else if (isAuthRoleVerified()) {
    showToast('登录成功');
    setTimeout(() => routeToDestination(), 250);
  } else {
    showToast(`登录成功，请完成${authRoleCopy[state.authRole].name}身份认证`);
    setTimeout(() => {
      updateVerificationCopy();
      openModal(verificationModal);
    }, 250);
  }
});

$('#student-card-upload').addEventListener('click', e => {
  state.studentCardUploaded = true;
  e.currentTarget.classList.add('uploaded');
  e.currentTarget.querySelector('b').textContent = authRoleCopy[state.authRole].uploadedTitle;
  e.currentTarget.querySelector('small').textContent = authRoleCopy[state.authRole].uploadedHint;
});

$('#verification-form').addEventListener('submit', e => {
  e.preventDefault();
  const copy = authRoleCopy[state.authRole];
  if (!state.studentCardUploaded) return showToast(copy.missingMaterial);
  state.verified = true;
  localStorage.setItem(`yuanjing-${state.authRole}-verified`, 'true');
  localStorage.setItem('yuanjing-auth-role', state.authRole);
  closeModal(verificationModal);
  showToast(copy.successText);
  setTimeout(() => routeToDestination(), 300);
});

$('#offline-form').addEventListener('submit', e => {
  e.preventDefault();
  closeModal(offlineModal);
  e.currentTarget.reset();
  showToast('线下创作预约已提交，等待学校实验室确认');
});

$('#invite-form').addEventListener('submit', e => {
  e.preventDefault();
  closeModal(inviteModal);
  e.currentTarget.reset();
  showToast(state.inviteType === 'teacher' ? '老师点评邀请链接已生成' : '同学共创邀请链接已生成');
});

$$('[data-panel-jump]').forEach(button => button.addEventListener('click', () => {
  const target = button.dataset.panelJump;
  const navButton = $(`.app-sidebar [data-panel="${target}"]`);
  if (navButton) navButton.click();
}));

$$('.billing-switch button').forEach(button => button.addEventListener('click', () => {
  $$('.billing-switch button').forEach(b => b.classList.remove('active'));
  button.classList.add('active');
  const yearly = button.dataset.cycle === 'year';
  $$('[data-month][data-year]').forEach(price => price.textContent = yearly ? price.dataset.year : price.dataset.month);
  $$('.price span').forEach(period => { if (!period.textContent.includes('永久')) period.textContent = yearly ? '/ 月，按年支付' : '/ 月'; });
}));

$$('.payment-method label').forEach(label => label.addEventListener('click', () => {
  $$('.payment-method label').forEach(l => l.classList.remove('selected'));
  label.classList.add('selected');
}));

$('#confirm-payment').addEventListener('click', () => {
  const button = $('#confirm-payment');
  button.disabled = true;
  button.textContent = '正在确认...';
  setTimeout(() => {
    const selectedMembership = Object.values(membershipPlans).find(plan => plan.name === state.selectedPlan);
    state.credits += selectedMembership ? selectedMembership.credits : membershipPlans.standard.credits;
    updateCredits();
    closeModal(paymentModal);
    button.disabled = false;
    button.textContent = '确认支付';
    showToast(`${state.selectedPlan}已开通，积分已到账`);
  }, 900);
});

$$('.app-sidebar [data-panel]').forEach(button => button.addEventListener('click', () => {
  $$('.app-sidebar [data-panel]').forEach(b => b.classList.remove('active'));
  button.classList.add('active');
  $$('.panel').forEach(panel => panel.classList.remove('active'));
  $(`#${button.dataset.panel}-panel`).classList.add('active');
  $('#panel-title').textContent = button.textContent.trim();
}));

$$('.tool-tabs button').forEach(button => button.addEventListener('click', () => {
  $$('.tool-tabs button').forEach(b => b.classList.remove('active'));
  button.classList.add('active');
  $('#tool-title').textContent = button.dataset.tool;
  const prompt = $('#prompt-input');
  const placeholders = {
    '图像生成': '描述画面、风格、光影和构图...',
    '视频生成': '描述主体动作、镜头运动与视频氛围...',
    '智能分镜': '输入故事梗概、人物和场景要求...',
    '数字人': '输入数字人口播内容和表现要求...'
  };
  prompt.placeholder = placeholders[button.dataset.tool];
}));

$$('.model-select-grid button').forEach(button => button.addEventListener('click', () => {
  $$('.model-select-grid button').forEach(b => b.classList.remove('active'));
  button.classList.add('active');
}));

const prompts = [
  '宋代美学风格的现代书店，柔和天光，留白构图，建筑摄影',
  '赛博朋克成都街头，雨夜，红蓝霓虹，一位年轻导演正在取景',
  '中国传统皮影戏角色的未来机械化设计，黑金配色，精细纹理',
  '海边废弃电影院，黄昏，一束光穿过破旧银幕，电影静帧质感'
];
$('#random-prompt').addEventListener('click', () => {
  $('#prompt-input').value = prompts[Math.floor(Math.random() * prompts.length)];
  $('#prompt-count').textContent = $('#prompt-input').value.length;
});
$('#prompt-input').addEventListener('input', e => $('#prompt-count').textContent = e.target.value.length);

$('#generate-button').addEventListener('click', () => {
  const prompt = $('#prompt-input').value.trim();
  if (!prompt) return showToast('请先输入创作描述');
  if (state.credits < 12) return openPayment();
  const button = $('#generate-button');
  button.disabled = true;
  button.innerHTML = '<span>✦</span> AI 正在创作... <small>预计需要 3 秒</small>';
  $('#result-status').textContent = '生成中 36%';
  $('#result-grid').innerHTML = '<div class="empty-result"><div>✦</div><b>正在理解创作描述</b><span>模型调度与画面生成中...</span></div>';
  setTimeout(() => $('#result-status').textContent = '生成中 78%', 900);
  setTimeout(() => {
    $('#result-grid').innerHTML = '<div class="generated-art one"><div class="art-actions"><button title="收藏">♡</button><button title="下载">↓</button></div></div><div class="generated-art two"><div class="art-actions"><button title="收藏">♡</button><button title="下载">↓</button></div></div>';
    $('#result-status').textContent = '已完成 · 2 张';
    button.disabled = false;
    button.innerHTML = '<span>✦</span> 再次生成 <small>预计消耗 12 积分</small>';
    state.credits -= 12;
    updateCredits();
    showToast('创作完成，已消耗 12 积分');
  }, 2600);
});

const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) entry.target.classList.add('visible');
}), { threshold: .12 });
$$('.reveal').forEach(el => observer.observe(el));

window.addEventListener('scroll', () => {
  const sections = $$('.main-nav a').map(link => link.getAttribute('href')).filter(href => href && href.startsWith('#')).map(href => $(href)).filter(Boolean).sort((a, b) => (a.getBoundingClientRect().top + scrollY) - (b.getBoundingClientRect().top + scrollY));
  if (!sections.length) return;
  let current = 'home';
  sections.forEach(section => {
    const documentTop = section.getBoundingClientRect().top + scrollY;
    if (scrollY >= documentTop - 150) current = section.id;
  });
  $$('.main-nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
});

setAuthRole(state.authRole);

const launchParams = new URLSearchParams(location.search);
if (launchParams.get('auth') === 'register') setAuthMode('register');
if (launchParams.get('auth') === 'login') setAuthMode('login');
if (launchParams.get('entry') === 'online') requireStudentVerification('online');
if (launchParams.get('entry') === 'offline') requireStudentVerification('offline');
if (launchParams.get('plan')) {
  const planAliases = { campus: 'standard', vip: 'pro' };
  const planKey = planAliases[launchParams.get('plan')] || launchParams.get('plan');
  selectMembershipPlan(planKey);
  requireStudentVerification('payment');
}
