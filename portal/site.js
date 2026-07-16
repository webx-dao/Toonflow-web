const sitePath = window.location.pathname.split('/').pop() || 'index.html';

function normalizeSiteChrome() {
  const navItems = [
    ['index.html', '首页'],
    ['online.html', '创作引擎'],
    ['offline.html', '校园实验室'],
    ['explore.html', '创星工场'],
    ['pricing.html', '会员中心']
  ];
  const activeMap = {
    'about.html': 'index.html',
    'contact.html': 'offline.html',
    'works.html': 'explore.html',
    'work-player.html': 'explore.html'
  };
  const activeHref = activeMap[sitePath] || sitePath;
  const header = document.querySelector('.site-header');

  if (header && document.body.classList.contains('inner-page')) {
    header.innerHTML = `
      <a class="brand" href="index.html" aria-label="元镜视界首页">
        <span class="brand-mark"><i></i><i></i></span>
        <span>元镜 <b>AI 创作实验室</b></span>
      </a>
      <nav class="main-nav" aria-label="主导航">
        ${navItems.map(([href, label]) => `<a${href === activeHref ? ' class="active"' : ''} href="${href}">${label}</a>`).join('')}
      </nav>
      <div class="header-actions">
        <a class="text-button" href="index.html?auth=login">登录</a>
        <a class="primary-button compact" href="index.html?auth=register">注册 <span>↗</span></a>
      </div>
      <button class="menu-button" aria-label="打开菜单">☰</button>
    `;
  }

  const pageFooter = document.querySelector('.page-footer');
  if (pageFooter) {
    pageFooter.outerHTML = `
      <footer class="ref-footer site-footer-unified">
        <div class="ref-footer-inner">
          <a class="ref-footer-logo" href="index.html" aria-label="元镜视界首页"><img loading="lazy" decoding="async" src="assets/yuanjing-logo.png" alt="元镜视界"></a>
          <nav><b>产品</b><a href="pricing.html">体验中心</a><a href="works.html">更新日志</a></nav>
          <nav><b>帮助</b><a href="contact.html">帮助中心</a><a href="contact.html">隐私政策</a><a href="contact.html">用户协议</a></nav>
          <nav><b>关于</b><a href="https://metamirror.me/" target="_blank" rel="noopener noreferrer">关于我们</a><a href="contact.html">联系我们</a></nav>
          <img class="ref-qr" loading="lazy" decoding="async" src="assets/footer-qr.jpg?v=20260702-1618" alt="元镜视界二维码">
        </div>
      </footer>
    `;
  }
}

normalizeSiteChrome();

const siteMenuButton = document.querySelector('.menu-button');
const siteNav = document.querySelector('.main-nav');
const siteHeaderEl = document.querySelector('.site-header');
if (siteMenuButton && siteNav) {
  const closeSiteMenu = () => {
    siteNav.classList.remove('open');
    siteHeaderEl?.classList.remove('nav-open');
    document.body.classList.remove('nav-menu-open');
    siteMenuButton.setAttribute('aria-expanded', 'false');
    siteMenuButton.setAttribute('aria-label', '打开导航');
  };

  const openSiteMenu = () => {
    siteNav.classList.add('open');
    siteHeaderEl?.classList.add('nav-open');
    document.body.classList.add('nav-menu-open');
    siteMenuButton.setAttribute('aria-expanded', 'true');
    siteMenuButton.setAttribute('aria-label', '关闭导航');
  };

  siteMenuButton.setAttribute('aria-label', '打开导航');
  siteMenuButton.setAttribute('aria-expanded', 'false');
  siteMenuButton.addEventListener('click', () => {
    const open = !siteNav.classList.contains('open');
    if (open) openSiteMenu();
    else closeSiteMenu();
  });
  siteNav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeSiteMenu));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    closeSiteMenu();
  });
  document.addEventListener('click', event => {
    if (!siteNav.classList.contains('open')) return;
    if (siteHeaderEl?.contains(event.target)) return;
    closeSiteMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 1050) closeSiteMenu();
  });
}

if (siteHeaderEl) {
  const updateHeaderState = () => {
    siteHeaderEl.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });
}

const pageToast = document.querySelector('#page-toast');
function showPageToast(message) {
  if (!pageToast) return;
  pageToast.textContent = message;
  pageToast.classList.add('show');
  clearTimeout(showPageToast.timer);
  showPageToast.timer = setTimeout(() => pageToast.classList.remove('show'), 2200);
}

document.querySelectorAll('[data-like]').forEach(button => {
  const id = button.dataset.like;
  const stored = localStorage.getItem(`yuanjing-like-${id}`) === 'true';
  if (stored) {
    button.classList.add('liked');
    button.querySelector('span').textContent = Number(button.querySelector('span').textContent) + 1;
  }
  button.addEventListener('click', () => {
    const liked = button.classList.toggle('liked');
    const count = button.querySelector('span');
    count.textContent = Number(count.textContent) + (liked ? 1 : -1);
    localStorage.setItem(`yuanjing-like-${id}`, String(liked));
    showPageToast(liked ? '已点赞该作品' : '已取消点赞');
  });
});

document.querySelectorAll('[data-share]').forEach(button => button.addEventListener('click', async () => {
  const card = button.closest('.work-community-card');
  const title = card?.querySelector('h3')?.textContent || '高校 AI 作品';
  const shareData = { title, text: `来自元镜 AI 创作实验室的高校作品：${title}`, url: location.href };
  try {
    if (navigator.share) await navigator.share(shareData);
    else await navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
    showPageToast(navigator.share ? '分享面板已打开' : '作品链接已复制');
  } catch (error) {
    if (error?.name !== 'AbortError') showPageToast('暂时无法分享，请稍后再试');
  }
}));

document.querySelectorAll('[data-ip-action]').forEach(button => button.addEventListener('click', () => {
  showPageToast('项目参与申请将在正式上线后开放');
}));

const membershipPlanCards = [...document.querySelectorAll('[data-plan-card]')];
if (membershipPlanCards.length) {
  const selectMembershipCard = selectedCard => {
    membershipPlanCards.forEach(card => {
      const selected = card === selectedCard;
      card.classList.toggle('selected-plan', selected);
      card.classList.toggle('featured', selected);
      card.classList.toggle('offline-featured', selected);
      const badge = card.querySelector('.plan-status');
      if (!badge) return;
      const defaultBadge = badge.dataset.defaultBadge || '';
      badge.textContent = selected ? '当前选中' : defaultBadge;
      badge.classList.toggle('hidden', !selected && !defaultBadge);
    });
    localStorage.setItem('yuanjing-selected-plan', selectedCard.dataset.planCard);
  };

  membershipPlanCards.forEach(card => {
    card.tabIndex = 0;
    card.addEventListener('click', () => selectMembershipCard(card));
    card.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      selectMembershipCard(card);
    });
  });

  const storedPlan = localStorage.getItem('yuanjing-selected-plan');
  const initialCard = membershipPlanCards.find(card => card.dataset.planCard === storedPlan) || document.querySelector('.membership-page .selected-plan') || membershipPlanCards[0];
  selectMembershipCard(initialCard);
}

document.querySelectorAll('[data-hover-preview]').forEach(card => {
  const video = card.querySelector('video');
  const source = card.dataset.previewSrc || video?.dataset.previewSrc || '';

  const startPreview = () => {
    card.classList.add('is-previewing');
    if (!video || !source) return;
    if (!video.src) video.src = source;
    const playAttempt = video.play();
    if (playAttempt?.catch) {
      playAttempt
        .then(() => card.classList.add('is-playing'))
        .catch(() => card.classList.remove('is-playing'));
    } else {
      card.classList.add('is-playing');
    }
  };

  const stopPreview = () => {
    card.classList.remove('is-previewing', 'is-playing');
    if (!video) return;
    video.pause();
    video.currentTime = 0;
  };

  card.addEventListener('pointerenter', startPreview);
  card.addEventListener('pointerleave', stopPreview);
  card.addEventListener('mouseenter', startPreview);
  card.addEventListener('mouseleave', stopPreview);
  card.addEventListener('focusin', startPreview);
  card.addEventListener('focusout', stopPreview);
});

const workGrid = document.querySelector('.works-grid');
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-filter]').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const filter = button.dataset.filter;
  document.querySelectorAll('.work-community-card').forEach(card => {
    card.hidden = filter !== 'all' && card.dataset.category !== filter;
  });
}));

document.querySelectorAll('[data-sort]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-sort]').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  if (!workGrid) return;
  const cards = [...workGrid.querySelectorAll('.work-community-card')];
  if (button.dataset.sort === 'hot') cards.sort((a, b) => Number(b.dataset.likes) - Number(a.dataset.likes));
  if (button.dataset.sort === 'new') cards.sort((a, b) => Number(b.dataset.date) - Number(a.dataset.date));
  if (button.dataset.sort === 'recommend') cards.sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
  cards.forEach(card => workGrid.appendChild(card));
}));

const cooperationForm = document.querySelector('#cooperation-form');
if (cooperationForm) cooperationForm.addEventListener('submit', event => {
  event.preventDefault();
  cooperationForm.reset();
  showPageToast('合作需求已提交，正式上线后将由合作团队跟进');
});
