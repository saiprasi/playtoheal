import { getHallById, getFreeDemoHall } from '../config/halls.js';
import { formatCodeDisplay } from '../state/profileStore.js';
import { escapeHtml } from '../components/header.js';

let mountedContainer = null;

/**
 * Clean SPA mount adapter for Milestone 1 continuous WebXR Lobby.
 * Drops straight into #/vr without reloading HTML pages.
 */
export function mountVrMultiplex(container, profile, probeResult = {}) {
  if (!container) return;
  mountedContainer = container;

  const demoHall = getFreeDemoHall() || getHallById('neon-run');
  const modeNote =
    probeResult.recommendedSessionMode === 'immersive-ar'
      ? 'Recommended mode detected: immersive-ar (enables instant VR ↔ AR toggle via vrWorldGroup.visible & renderer clear alpha).'
      : probeResult.recommendedSessionMode === 'immersive-vr'
        ? 'Detected mode: immersive-vr fallback.'
        : 'Waiting for WebXR headset browser (Meta Quest Browser) — SPA shell mount slot is live.';

  container.innerHTML = `
    <div>
      <p style="margin:0 0 6px;font-weight:700;font-family:var(--font-display);font-size:1.02rem;">
        WebXR Multiplex Mount Slot (#vr-session-root)
      </p>
      <p style="margin:0 0 10px;font-size:0.9rem;color:var(--ink-muted);">
        Milestone 1's continuous Three.js WebXR Lobby attaches directly to this container without leaving <span class="mono">#/vr</span> or reloading the page.
      </p>
      <p data-vr-launch-note style="margin:0;font-size:0.88rem;color:var(--deep-sky);font-weight:600;">
        ${escapeHtml(modeNote)} Active profile: ${escapeHtml(profile.name || 'Guest')} (${profile.effectiveWeightKg} kg) · Code ${escapeHtml(formatCodeDisplay(profile.questSignInCode))} · Free Demo: ${escapeHtml(demoHall.name)}.
      </p>
    </div>
  `;
}

export function unmountVrMultiplex() {
  if (mountedContainer) {
    mountedContainer.innerHTML = '';
    mountedContainer = null;
  }
}
