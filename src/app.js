import { createRouter, parseHashRoute } from './state/router.js';
import { subscribeProfile } from './state/profileStore.js';
import { renderHeader } from './components/header.js';
import { renderLandingView } from './components/landingView.js';
import { renderTvModeView } from './components/tvModeView.js';
import { renderVrGateView } from './components/vrGateView.js';
import { renderPairPhoneView } from './components/pairPhoneView.js';
import { openProfileModal } from './components/profileModal.js';
import { openPricingModal } from './components/pricingModal.js';
import { openHallDetailModal } from './components/hallDetailModal.js';

const headerRoot = document.getElementById('app-header');
const mainRoot = document.getElementById('app-main');
const footerRoot = document.getElementById('app-footer');
const modalRoot = document.getElementById('modal-root');

function handleOpenProfile() {
  openProfileModal(modalRoot);
}

function handleOpenHallDetail(hallId) {
  openHallDetailModal(modalRoot, hallId, {
    onOpenPricing: handleOpenPricing,
  });
}

function handleOpenPricing() {
  openPricingModal(modalRoot, {
    onOpenHallDetail: handleOpenHallDetail,
  });
}

function renderFooter() {
  if (!footerRoot) return;
  footerRoot.innerHTML = `
    <div class="container footer-inner">
      <div>
        <strong>PlayToHeal</strong> · <span>playtoheal.in</span> · Browser-based VR, AR, TV &amp; Floor Projection Fitness Multiplex
      </div>
      <div class="footer-links">
        <a href="#/">Home</a>
        <a href="#/tv">TV &amp; Projector</a>
        <a href="#/vr">VR Multiplex</a>
        <a href="#/pair-phone">Pair Phone</a>
        <button type="button" style="background:none;border:none;padding:0;cursor:pointer;color:inherit;" data-footer-action="profile">Profile</button>
        <button type="button" style="background:none;border:none;padding:0;cursor:pointer;color:inherit;" data-footer-action="pricing">Plans &amp; Free Demo</button>
      </div>
    </div>
  `;

  footerRoot.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-footer-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-footer-action');
    if (action === 'profile') handleOpenProfile();
    if (action === 'pricing') handleOpenPricing();
  });
}

const routeHandlers = {
  '/': (mountNode) =>
    renderLandingView(mountNode, {
      onOpenProfile: handleOpenProfile,
      onOpenPricing: handleOpenPricing,
      onOpenHallDetail: handleOpenHallDetail,
    }),
  '/tv': (mountNode) =>
    renderTvModeView(mountNode, {
      onOpenHallDetail: handleOpenHallDetail,
      onOpenProfile: handleOpenProfile,
    }),
  '/vr': (mountNode) =>
    renderVrGateView(mountNode, {
      onOpenProfile: handleOpenProfile,
      onOpenPricing: handleOpenPricing,
    }),
  '/pair-phone': (mountNode) => renderPairPhoneView(mountNode),
};

const router = createRouter({
  mountNode: mainRoot,
  resolveView: (route) => routeHandlers[route] || routeHandlers['/'],
  onRouteChanged: (route) => {
    renderHeader(headerRoot, {
      activeRoute: route,
      onOpenProfile: handleOpenProfile,
      onOpenPricing: handleOpenPricing,
    });
  },
});

subscribeProfile(() => {
  const activeRoute = parseHashRoute(window.location.hash);
  renderHeader(headerRoot, {
    activeRoute,
    onOpenProfile: handleOpenProfile,
    onOpenPricing: handleOpenPricing,
  });
  router.rerender();
});

renderFooter();
router.start();
