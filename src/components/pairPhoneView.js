import { getProfile, formatCodeDisplay } from '../state/profileStore.js';
import { escapeHtml } from './header.js';

export function renderPairPhoneView(mountNode) {
  const profile = getProfile();
  let roomCode = profile.questSignInCode || '';
  let lensMode = '1x';
  let wakeLockSentinel = null;
  let wakeLockStatus =
    'wakeLock' in navigator
      ? 'Screen Wake Lock available — tap below to test keeping this phone screen awake on a tripod.'
      : 'Screen Wake Lock API is unavailable in this browser; keep auto-lock disabled in phone settings during sessions.';
  let pairingStatus = '';
  const checklist = {
    head: false,
    hands: false,
    ankles: false,
  };

  function releaseWakeLock() {
    if (wakeLockSentinel && typeof wakeLockSentinel.release === 'function') {
      wakeLockSentinel.release().catch(() => {});
      wakeLockSentinel = null;
    }
  }

  function render() {
    const cleanCode = roomCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    const readyCount = Object.values(checklist).filter(Boolean).length;

    mountNode.innerHTML = `
      <div class="container">
        <section class="split-panel-grid" aria-labelledby="pair-phone-heading">
          <div class="panel-card panel-card--mint">
            <p class="eyebrow-text">PlayToHeal Tripod Utility · Portrait-First Shell</p>
            <h1 id="pair-phone-heading" class="section-title">Pair This Phone as Tripod Camera</h1>
            <p class="section-subtitle">
              Use your phone as an on-device pose tracker for TV/Projector or Meta Quest WebXR. Ready for Milestone 1 Firebase WebRTC signaling.
            </p>

            <form id="pair-phone-form" style="margin-top:20px;">
              <label for="pair-room-code" class="form-label">6-Character Room / Sign-In Code</label>
              <div class="code-input-row">
                <input
                  id="pair-room-code"
                  name="roomCode"
                  type="text"
                  maxlength="7"
                  autocomplete="off"
                  autocapitalize="characters"
                  placeholder="ABC-123"
                  value="${escapeHtml(formatCodeDisplay(cleanCode))}"
                  class="code-input"
                />
                <button type="button" class="btn btn-ghost" data-action="use-profile-code">
                  Use My Code (${escapeHtml(formatCodeDisplay(profile.questSignInCode))})
                </button>
              </div>
              <p class="form-hint" style="margin:6px 0 18px;">
                Enter the 6-character alphanumeric session code shown in your TV screen or Quest lobby.
              </p>

              <p class="form-label" style="margin-bottom:8px;">Phone Camera Lens</p>
              <div class="filter-bar" role="tablist" aria-label="Phone tripod camera lens">
                <button
                  type="button"
                  role="tab"
                  aria-selected="${lensMode === '1x'}"
                  class="filter-tab ${lensMode === '1x' ? 'is-active' : ''}"
                  data-lens="1x"
                >
                  1× · ~7–9 ft (~2.1–2.7 m)
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected="${lensMode === '0.5x'}"
                  class="filter-tab ${lensMode === '0.5x' ? 'is-active' : ''}"
                  data-lens="0.5x"
                >
                  0.5× · ~4–6 ft (~1.2–1.8 m)
                </button>
              </div>

              <div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:10px;">
                <button type="submit" class="btn btn-primary">
                  Verify Room Code Preview
                </button>
                <button type="button" class="btn btn-secondary" data-action="test-wakelock">
                  ${wakeLockSentinel ? 'Release Wake Lock' : 'Test Screen Wake Lock'}
                </button>
              </div>
            </form>

            ${
              pairingStatus
                ? `<div class="inline-notice inline-notice--sage" role="status">${escapeHtml(pairingStatus)}</div>`
                : ''
            }
            <div class="inline-notice" role="status">${escapeHtml(wakeLockStatus)}</div>
          </div>

          <aside class="panel-card" aria-labelledby="calibration-preview-heading">
            <h2 id="calibration-preview-heading" class="section-title" style="font-size:1.25rem;">On-Device Processing &amp; Calibration</h2>
            <p class="section-subtitle" style="margin-bottom:16px;">
              Video stays strictly on this phone; once Start is pressed in VR, the preview stream pauses and only lightweight pose landmarks transmit.
            </p>

            <p class="form-label">Interactive Calibration Checklist (${readyCount}/3 verified)</p>
            <div class="checklist-grid">
              <button
                type="button"
                class="check-tile ${checklist.head ? 'is-checked' : ''}"
                data-check="head"
                aria-pressed="${checklist.head}"
              >
                <strong style="display:block;font-size:0.95rem;">Head</strong>
                <span style="font-size:0.82rem;color:var(--ink-muted);">
                  ${checklist.head ? 'Framed cleanly' : 'Tap to simulate framing'}
                </span>
              </button>

              <button
                type="button"
                class="check-tile ${checklist.hands ? 'is-checked' : ''}"
                data-check="hands"
                aria-pressed="${checklist.hands}"
              >
                <strong style="display:block;font-size:0.95rem;">Wide Hands</strong>
                <span style="font-size:0.82rem;color:var(--ink-muted);">
                  ${checklist.hands ? 'Full wing-span visible' : 'Tap to simulate arms out'}
                </span>
              </button>

              <button
                type="button"
                class="check-tile ${checklist.ankles ? 'is-checked' : ''}"
                data-check="ankles"
                aria-pressed="${checklist.ankles}"
              >
                <strong style="display:block;font-size:0.95rem;">Ankles</strong>
                <span style="font-size:0.82rem;color:var(--ink-muted);">
                  ${checklist.ankles ? 'Feet & floor line clear' : 'Tap to simulate floor check'}
                </span>
              </button>
            </div>

            <div class="inline-notice inline-notice--sage" style="margin-top:18px;">
              Stand ${lensMode === '1x' ? '~7–9 ft (~2.1–2.7 m)' : '~4–6 ft (~1.2–1.8 m)'} from the tripod until Head, Wide Hands, and Ankles all turn green.
            </div>
          </aside>
        </section>
      </div>
    `;
  }

  async function handleWakeLockToggle() {
    if (wakeLockSentinel) {
      releaseWakeLock();
      wakeLockStatus = 'Screen Wake Lock released.';
      render();
      return;
    }

    if (!('wakeLock' in navigator) || !navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') {
      wakeLockStatus = 'Screen Wake Lock is not supported in this browser.';
      render();
      return;
    }

    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockStatus = 'Screen Wake Lock active — phone display will remain awake while on tripod.';
      wakeLockSentinel.addEventListener('release', () => {
        wakeLockSentinel = null;
      });
    } catch {
      wakeLockStatus = 'Wake Lock request was blocked (battery saver or browser policy). Keep display awake manually.';
    }
    render();
  }

  function handleInput(event) {
    if (event.target && event.target.id === 'pair-room-code') {
      roomCode = event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    }
  }

  function handleSubmit(event) {
    if (event.target && event.target.id === 'pair-phone-form') {
      event.preventDefault();
      const clean = roomCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (clean.length !== 6) {
        pairingStatus = 'Enter a valid 6-character alphanumeric room code (for example, ABC-123).';
        render();
        return;
      }
      pairingStatus = `Room ${formatCodeDisplay(clean)} verified in shell preview (${lensMode} lens). Live WebRTC landmark signaling connects in Milestone 1.`;
      render();
    }
  }

  function handleClick(event) {
    const lensBtn = event.target.closest('[data-lens]');
    if (lensBtn) {
      lensMode = lensBtn.getAttribute('data-lens');
      render();
      return;
    }
    const checkTile = event.target.closest('[data-check]');
    if (checkTile) {
      const key = checkTile.getAttribute('data-check');
      checklist[key] = !checklist[key];
      render();
      return;
    }
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;

    const action = actionBtn.getAttribute('data-action');
    if (action === 'use-profile-code') {
      roomCode = profile.questSignInCode;
      pairingStatus = `Loaded your local 6-character code (${formatCodeDisplay(roomCode)}).`;
      render();
    } else if (action === 'test-wakelock') {
      handleWakeLockToggle();
    }
  }

  render();
  mountNode.addEventListener('click', handleClick);
  mountNode.addEventListener('input', handleInput);
  mountNode.addEventListener('submit', handleSubmit);

  return () => {
    releaseWakeLock();
    mountNode.removeEventListener('click', handleClick);
    mountNode.removeEventListener('input', handleInput);
    mountNode.removeEventListener('submit', handleSubmit);
  };
}
