/**
 * Lightweight hash SPA router with view cleanup hooks.
 * Routes: '#/', '#/tv', '#/vr', '#/pair-phone'
 */

const VALID_ROUTES = new Set(['/', '/tv', '/vr', '/pair-phone']);

export function parseHashRoute(hashString = window.location.hash) {
  const raw = String(hashString || '').replace(/^#/, '');
  const path = raw.startsWith('/') ? raw : `/${raw}`;
  const cleanPath = path === '/' ? '/' : path.replace(/\/+$/, '');
  return VALID_ROUTES.has(cleanPath) ? cleanPath : '/';
}

export function navigateTo(routePath) {
  const normalized = parseHashRoute(routePath);
  const targetHash = `#${normalized}`;
  if (window.location.hash !== targetHash) {
    window.location.hash = targetHash;
  } else {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
}

export function createRouter({ mountNode, resolveView, onRouteChanged }) {
  let activeCleanup = null;
  let activeRoute = null;

  function renderCurrentRoute({ scrollToTop = true } = {}) {
    const nextRoute = parseHashRoute(window.location.hash);

    if (typeof activeCleanup === 'function') {
      try {
        activeCleanup();
      } catch {
        // Ignore cleanup failures
      }
      activeCleanup = null;
    }

    activeRoute = nextRoute;
    const renderFn = resolveView(nextRoute);
    mountNode.innerHTML = '';

    if (typeof renderFn === 'function') {
      const cleanup = renderFn(mountNode, nextRoute);
      if (typeof cleanup === 'function') {
        activeCleanup = cleanup;
      }
    }

    if (typeof onRouteChanged === 'function') {
      onRouteChanged(nextRoute);
    }

    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function handleHashChange() {
    renderCurrentRoute({ scrollToTop: true });
  }

  function start() {
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/');
    }
    window.addEventListener('hashchange', handleHashChange);
    renderCurrentRoute({ scrollToTop: false });
  }

  function rerender() {
    renderCurrentRoute({ scrollToTop: false });
  }

  function destroy() {
    window.removeEventListener('hashchange', handleHashChange);
    if (typeof activeCleanup === 'function') {
      activeCleanup();
      activeCleanup = null;
    }
  }

  return {
    start,
    rerender,
    destroy,
    getActiveRoute: () => activeRoute,
  };
}
