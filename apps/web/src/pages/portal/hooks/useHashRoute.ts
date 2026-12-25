import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { scrollToElement, resetScroll } from './useSiteMotion';
import type { PortalRouteName, RouteState } from '../portalTypes';

export function parseHashRoute(rawHash: string): RouteState {
  const cleaned = (rawHash || '#/portal').replace(/^#/, '');
  const [pathPart, queryPart = ''] = cleaned.split('?');
  const path = pathPart || '/portal';
  const query: Record<string, string> = {};
  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    params.forEach((v, k) => {
      query[k] = v;
    });
  }

  if (path === '/' || path === '' || path === '/portal' || path === '/portal/') {
    return { name: 'portal', params: {}, query, path: '/portal' };
  }
  if (path.startsWith('/portal/engine')) {
    return { name: 'portal-engine', params: {}, query, path };
  }
  if (path.startsWith('/portal/campus')) {
    return { name: 'portal', params: {}, query, path: '/portal' };
  }
  if (path.startsWith('/portal/explore')) {
    return { name: 'portal-explore', params: {}, query, path };
  }
  if (path.startsWith('/portal/pricing')) {
    return { name: 'portal-pricing', params: {}, query, path };
  }
  if (path.startsWith('/portal/works')) {
    return { name: 'portal-works', params: {}, query, path };
  }
  if (path.startsWith('/portal/play/')) {
    const id = path.replace('/portal/play/', '').split('/')[0] || 'stone-bay';
    return { name: 'portal-work', params: { id }, query, path };
  }
  if (path.startsWith('/portal/about')) {
    return { name: 'portal-about', params: {}, query, path };
  }
  if (path.startsWith('/portal/contact')) {
    return { name: 'portal-contact', params: {}, query, path };
  }
  return { name: 'portal', params: {}, query, path: '/portal' };
}

export function buildRouteHash(
  name: PortalRouteName,
  params?: Record<string, string>,
  query?: Record<string, string>
): string {
  let path = '/portal';
  switch (name) {
    case 'portal':
      path = '/portal';
      break;
    case 'portal-engine':
      path = '/portal/engine';
      break;
    case 'portal-campus':
      path = '/portal';
      break;
    case 'portal-explore':
      path = '/portal/explore';
      break;
    case 'portal-pricing':
      path = '/portal/pricing';
      break;
    case 'portal-works':
      path = '/portal/works';
      break;
    case 'portal-work':
      path = `/portal/play/${params?.id || 'stone-bay'}`;
      break;
    case 'portal-about':
      path = '/portal/about';
      break;
    case 'portal-contact':
      path = '/portal/contact';
      break;
  }
  if (query && Object.keys(query).length > 0) {
    const qs = new URLSearchParams(query).toString();
    return `#${path}?${qs}`;
  }
  return `#${path}`;
}

export function useHashRoute() {
  const initialRoute = (): RouteState => {
    if (typeof window === 'undefined') {
      return { name: 'portal', params: {}, query: {}, path: '/portal' };
    }
    if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#/') {
      window.history.replaceState(null, '', '#/portal');
    }
    return parseHashRoute(window.location.hash);
  };

  const route = ref<RouteState>(initialRoute());

  const onHashChange = () => {
    const next = parseHashRoute(window.location.hash);
    route.value = next;
    if (next.query.section) {
      void nextTick(() => scrollToElement(next.query.section));
    } else {
      resetScroll();
    }
  };

  onMounted(() => {
    window.addEventListener('hashchange', onHashChange);
  });

  onBeforeUnmount(() => {
    window.removeEventListener('hashchange', onHashChange);
  });

  const navigate = (
    name: PortalRouteName,
    params?: Record<string, string>,
    query?: Record<string, string>
  ) => {
    const hash = buildRouteHash(name, params, query);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    } else {
      route.value = parseHashRoute(hash);
      resetScroll();
    }
  };

  return { route, navigate };
}
