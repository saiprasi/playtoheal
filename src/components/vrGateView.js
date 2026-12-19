import { mountVrMultiplex, unmountVrMultiplex } from '../vr/multiplexMount.js';
import { getProfile, hasSavedProfile, formatCodeDisplay } from '../state/profileStore.js';
import { cmToFeetInches } from '../utils/calories.js';
import { navigateTo } from '../state/router.js';
import { escapeHtml } from './header.js';

async function probeWebXrCapability() {
  if (typeof navigator === 'undefined' || !('xr' in navigator) || !navigator.xr) {
    return {
      status: 'preview',
      headline: 'Browser Preview Mode',
      detail:
        'This browser does not expose WebXR headset sessions (standard on desktop browsers and iPhone/iPad Safari). Launch VR inside a WebXR headset browser such as Meta Quest Browser.',
      recommendedSessionMode: null,
    };
  }

  const xr = navigator.xr;
  if (typeof xr.isSessionSupported !== 'function') {
    return {
      status: 'preview',
      headline: 'Browser Preview Mode',
      detail: 'WebXR capability probing is unavailable here. Open playtoheal.in/#/vr in Meta Quest Browser to start a session.',
      recommendedSessionMode: null,
    };
  }

  try {
    const arSupported = await xr.isSessionSupported('immersive-ar');
    if (arSupported) {
      return {
        status: 'ar-ready',
        headline: 'AR Passthrough Ready',
        detail:
          'Recommended dual-mode launch: launches with immersive-ar so switching VR ↔ AR toggles vrWorldGroup.visible and renderer clear alpha smoothly without session teardown.',
        recommendedSessionMode: 'immersive-ar',
      };
    }

    const vrSupported = await xr.isSessionSupported('immersive-vr');
    if (vrSupported) {
      return {
        status: 'vr-ready',
        headline: 'VR Only Ready',
        detail:
          'Headset supports immersive-vr fallback mode. All 13 halls run inside the continuous single-session multiplex.',
        recommendedSessionMode: 'immersive-vr',
      };
    }
  } catch {
    // Fall through safely on restricted environments
  }

  return {
    status: 'preview',
    headline: 'Browser Preview Mode',
    detail:
      'Clicking Launch VR requires a WebXR headset browser such as Meta Quest Browser. Your saved profile and 6-character sign-in code below remain ready.',
    recommendedSessionMode: null,
  };
}

export function renderVrGateView(mountNode, { onOpenProfile, onOpenPricing }) {
  let isDisposed = false;
  let probeResult = {
    status: 'probing',
    headline: 'Checking WebXR Readiness…',
    detail: 'Safely inspecting browser support for immersive-ar and immersive-vr.',
    recommendedSessionMode: null,
  };

  function render() {
    if (isDisposed) return;

    const profile = getProfile();
    const saved = hasSavedProfile();
    const heightFtIn = profile.heightCm ? cmToFeetInches(profile.heightCm) : null;
    const heightText = profile.heightCm
      ? `${heightFtIn.feet}' ${heightFtIn.inches}" (${profile.heightCm} cm)`
      : 'Not set';

    const stateBoxClass =
      probeResult.status === 'ar-ready' || probeResult.status === 'vr-ready'
        ? 'probe-state-box is-ready'
        : 'probe-state-box is-preview';

    mountNode.innerHTML = `
      <div class="container">
        <section class="split-panel-grid" aria-labelledby="vr-gate-heading">
          <div class="panel-card panel-card--sky">
            <p class="eyebrow-text">PlayToHeal WebXR · Continuous Single-Session Lobby</p>
            <h1 id="vr-gate-heading" class="section-title">VR Fitness Multiplex Gate</h1>
            <p class="section-subtitle">
              One WebXR session hosts all 13 halls without reloading HTML pages, with instant VR ↔ AR passthrough toggle and left-wrist calorie readout.
            </p>

            <div class="${stateBoxClass}" role="status" aria-live="polite">
              <strong style="display:block;font-size:1.05rem;margin-bottom:4px;">${escapeHtml(probeResult.headline)}</strong>
              <span style="font-size:0.92rem;color:var(--ink);">${escapeHtml(probeResult.detail)}</span>
            </div>

            <div class="setup-strip-actions">
              <button type="button" class="btn btn-sky" data-action="launch-vr-preview">
                ${
                  probeResult.recommendedSessionMode
                    ? `Launch ${probeResult.recommendedSessionMode === 'immersive-ar' ? 'AR / VR Multiplex' : 'VR Multiplex'}`
                    : 'Launch VR (Quest Browser Required)'
                }
              </button>
              <button type="button" class="btn btn-ghost" data-nav="/pair-phone">
                Pair Tripod Phone
              </button>
              <button type="button" class="btn btn-ghost" data-action="open-pricing">
                Plans &amp; Free Demo
              </button>
            </div>

            <div id="vr-session-root" class="vr-mount-host"></div>
          </div>

          <aside class="panel-card panel-card--mint" aria-labelledby="vr-profile-heading">
            <h2 id="vr-profile-heading" class="section-title" style="font-size:1.25rem;">Phone-First Player Profile</h2>
            <p class="section-subtitle" style="margin-bottom:16px;">
              Update stats on your phone or laptop before entering the headset.
            </p>

            <dl style="margin:0;display:grid;grid-template-columns:auto 1fr;gap:10px 18px;font-size:0.94rem;">
              <dt style="color:var(--ink-muted);font-weight:600;">Name</dt>
              <dd style="margin:0;font-weight:600;">${escapeHtml(profile.name || (saved ? 'Guest' : 'Not set (Guest 70 kg)'))}</dd>

              <dt style="color:var(--ink-muted);font-weight:600;">Age</dt>
              <dd style="margin:0;" class="tabular-nums">${profile.age !== null ? `${profile.age} yrs` : 'Not set'}</dd>

              <dt style="color:var(--ink-muted);font-weight:600;">Weight</dt>
              <dd style="margin:0;" class="tabular-nums">${profile.weightKg !== null ? `${profile.weightKg} kg` : `${profile.effectiveWeightKg} kg (default)`}</dd>

              <dt style="color:var(--ink-muted);font-weight:600;">Height</dt>
              <dd style="margin:0;" class="tabular-nums">${escapeHtml(heightText)}</dd>

              <dt style="color:var(--ink-muted);font-weight:600;">DPDP Cloud Sync</dt>
              <dd style="margin:0;">${profile.dpdpCloudConsent ? 'Consented (ready for cloud sync)' : 'Local-only on this device'}</dd>
            </dl>

            <div class="code-card">
              <div>
                <div style="font-size:0.8rem;color:var(--ink-muted);font-weight:600;">6-Character Quest Sign-In Code</div>
                <div class="code-value">${escapeHtml(formatCodeDisplay(profile.questSignInCode))}</div>
              </div>
              <button type="button" class="btn btn-ghost" style="min-height:38px;padding:6px 12px;font-size:0.85rem;" data-action="open-profile">
                Edit Profile
              </button>
            </div>
          </aside>
        </section>
      </div>
    `;

    const vrRoot = mountNode.querySelector('#vr-session-root');
    if (vrRoot) {
      mountVrMultiplex(vrRoot, profile, probeResult);
    }
  }

  function handleClick(event) {
    const navBtn = event.target.closest('[data-nav]');
    if (navBtn) {
      navigateTo(navBtn.getAttribute('data-nav'));
      return;
    }
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;

    const action = actionBtn.getAttribute('data-action');
    if (action === 'open-profile' && typeof onOpenProfile === 'function') {
      onOpenProfile();
    } else if (action === 'open-pricing' && typeof onOpenPricing === 'function') {
      onOpenPricing();
    } else if (action === 'launch-vr-preview') {
      const vrRoot = mountNode.querySelector('#vr-session-root');
      if (vrRoot) {
        vrRoot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        const statusEl = vrRoot.querySelector('[data-vr-launch-note]');
        if (statusEl) {
          statusEl.textContent = probeResult.recommendedSessionMode
            ? `Ready for Milestone 1 ${probeResult.recommendedSessionMode} session mount inside #vr-session-root.`
            : 'Preview notice: Open playtoheal.in/#/vr inside Meta Quest Browser (or another WebXR headset browser) to launch an immersive session.';
        }
      }
    }
  }

  render();
  mountNode.addEventListener('click', handleClick);

  probeWebXrCapability().then((result) => {
    if (isDisposed) return;
    probeResult = result;
    render();
  });

  return () => {
    isDisposed = true;
    mountNode.removeEventListener('click', handleClick);
    unmountVrMultiplex();
  };
}
