import { getBrandMarkSvg } from '../utils/setupDiagrams.js';
import { getProfile, hasSavedProfile } from '../state/profileStore.js';

const NAV_ITEMS = [
  { route: '/', label: 'Home' },
  { route: '/tv', label: 'TV & Projector' },
  { route: '/vr', label: 'VR Multiplex' },
  { route: '/pair-phone', label: 'Pair Phone' },
];

export function renderHeader(mountNode, { activeRoute, onOpenProfile, onOpenPricing }) {
  const profile = getProfile();
  const saved = hasSavedProfile();
  const profileLabel = saved
    ? `${profile.name ? profile.name : 'Guest'} · ${profile.effectiveWeightKg} kg`
    : 'Set Up Profile';

  mountNode.innerHTML = `
    <div class="container header-inner">
      <a class="brand-link" href="#/" aria-label="PlayToHeal Home">
        ${getBrandMarkSvg()}
        <span>PlayToHeal</span>
      </a>

      <nav class="header-nav" aria-label="Primary navigation">
        ${NAV_ITEMS.map((item) => {
          const isActive = item.route === activeRoute;
          return `
            <a
              class="nav-link ${isActive ? 'is-active' : ''}"
              href="#${item.route}"
              ${isActive ? 'aria-current="page"' : ''}
            >
              ${item.label}
            </a>
          `;
        }).join('')}
      </nav>

      <div class="header-actions">
        <button type="button" class="header-action-btn" data-action="open-profile">
          <span class="tabular-nums">${escapeHtml(profileLabel)}</span>
        </button>
        <button type="button" class="header-action-btn header-action-btn--primary" data-action="open-pricing">
          <span>Plans &amp; Demo</span>
        </button>
      </div>
    </div>
  `;

  const profileBtn = mountNode.querySelector('[data-action="open-profile"]');
  const pricingBtn = mountNode.querySelector('[data-action="open-pricing"]');

  if (profileBtn && typeof onOpenProfile === 'function') {
    profileBtn.addEventListener('click', onOpenProfile);
  }
  if (pricingBtn && typeof onOpenPricing === 'function') {
    pricingBtn.addEventListener('click', onOpenPricing);
  }
}

export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
