import { HALLS } from '../config/halls.js';
import { formatHallCalories, getSeniorBaselineNote } from '../utils/calories.js';
import { renderHallThumbnailHtml } from '../utils/setupDiagrams.js';
import { getProfile } from '../state/profileStore.js';
import { navigateTo } from '../state/router.js';
import { escapeHtml } from './header.js';

const DIRECTORY_FILTERS = [
  { id: 'all', label: 'All 13' },
  { id: 'tv', label: 'TV Ready' },
  { id: 'floor', label: 'Floor Projection' },
  { id: 'mr-chair', label: 'MR / Chair' },
  { id: 'calm', label: 'Seated / Calm' },
];

function matchesFilter(hall, filterId) {
  if (filterId === 'all') return true;
  if (filterId === 'tv') return hall.tvCompatible === true;
  if (filterId === 'floor') return hall.floorProjectionCompatible === true;
  if (filterId === 'mr-chair') return hall.trackingType === 'chair-mr' || hall.modes.includes('MR-first');
  if (filterId === 'calm') {
    return (
      hall.id === 'yoga-room' ||
      hall.id === 'stretch-hall' ||
      hall.id === 'breathing-hall' ||
      hall.trackingType === 'seated-friendly' ||
      hall.trackingType === 'no-phone'
    );
  }
  return true;
}

export function renderLandingView(mountNode, { onOpenProfile, onOpenPricing, onOpenHallDetail }) {
  let activeFilter = 'all';
  const profile = getProfile();
  const seniorNote = getSeniorBaselineNote(profile.age);

  function render() {
    const filteredHalls = HALLS.filter((hall) => matchesFilter(hall, activeFilter));

    mountNode.innerHTML = `
      <div class="container">
        <section aria-labelledby="hero-heading">
          <p class="eyebrow-text">PlayToHeal · Browser Subscription Platform · Zero App Download</p>
          <h1 id="hero-heading" class="hero-headline">Your Living Room &amp; Quest Fitness Multiplex</h1>
          <p class="hero-lead">
            <strong>playtoheal.in</strong> runs 13 active movement, martial arts, sport, and calm recovery halls directly in your browser across HDMI TVs, wall or floor projectors, iPhone/iPad Safari, and Meta Quest WebXR.
          </p>

          <div class="entry-grid">
            <article class="entry-card entry-card--tv">
              <div>
                <p class="entry-kicker">No VR Headset Required</p>
                <h2 class="entry-title">TV Screen / Projector Mode</h2>
                <p class="entry-desc">
                  Connect a laptop or phone via HDMI to your TV or projector, prop a second phone on a tripod, and play full-body or upper-body routines in your living room.
                </p>
                <ul class="entry-points">
                  <li>Works smoothly in desktop Chrome, Edge, Android, and iPhone/iPad Safari</li>
                  <li>Includes instant Wall/TV vs. Floor Projection setup toggle</li>
                  <li>On-device MediaPipe pose landmarks with zero video uploads</li>
                </ul>
              </div>
              <div>
                <button type="button" class="btn btn-primary" data-nav="/tv">
                  Open TV &amp; Projector Games
                </button>
              </div>
            </article>

            <article class="entry-card entry-card--vr">
              <div>
                <p class="entry-kicker">Meta Quest Browser · WebXR</p>
                <h2 class="entry-title">VR Mode — VR Fitness Multiplex</h2>
                <p class="entry-desc">
                  Step into a continuous single-session WebXR multiplex with instant VR and AR passthrough switching without tearing down your headset session.
                </p>
                <ul class="entry-points">
                  <li>Continuous single-session lobby across all 13 active halls</li>
                  <li>Instant VR ↔ AR passthrough toggle inside supported headsets</li>
                  <li>Left-wrist estimated calorie monitor synced to your weight</li>
                </ul>
              </div>
              <div>
                <button type="button" class="btn btn-sky" data-nav="/vr">
                  Enter VR Multiplex
                </button>
              </div>
            </article>
          </div>
        </section>

        <section class="setup-strip" aria-labelledby="phone-first-heading">
          <div class="setup-strip-copy">
            <h2 id="phone-first-heading" class="setup-strip-title">Set Up on Your Phone or Laptop First</h2>
            <p class="setup-strip-text">
              Save your Name, Age, Weight, and Height here before putting on a headset so you never have to type inside VR. Manage your <strong>playtoheal.in</strong> subscription in a normal browser, then enter Quest with your 6-character sign-in code (<span class="mono">${escapeHtml(profile.questSignInCode)}</span>).
            </p>
          </div>
          <div class="setup-strip-actions">
            <button type="button" class="btn btn-secondary" data-action="open-profile">Set Up Profile</button>
            <button type="button" class="btn btn-ghost" data-nav="/pair-phone">Pair as Tripod Phone</button>
            <button type="button" class="btn btn-ghost" data-action="open-pricing">View Plans &amp; Free Demo</button>
          </div>
        </section>

        <section class="section-block" aria-labelledby="directory-heading">
          <div class="section-head">
            <div>
              <h2 id="directory-heading" class="section-title">13-Hall Multiplex Directory</h2>
              <p class="section-subtitle">
                Every auditorium in the active PlayToHeal catalog. Calorie estimates update live using your saved weight (<span class="tabular-nums">${profile.effectiveWeightKg} kg</span>).
              </p>
            </div>

            <div class="filter-bar" role="tablist" aria-label="Filter multiplex halls">
              ${DIRECTORY_FILTERS.map(
                (f) => `
                  <button
                    type="button"
                    role="tab"
                    aria-selected="${activeFilter === f.id}"
                    class="filter-tab ${activeFilter === f.id ? 'is-active' : ''}"
                    data-filter="${f.id}"
                  >
                    ${f.label}
                  </button>
                `
              ).join('')}
            </div>
          </div>

          <div class="hall-grid">
            ${filteredHalls
              .map((hall) => {
                const num = String(hall.number).padStart(2, '0');
                const modeLine = hall.modes.join(' · ');
                const kcalLine = formatHallCalories(hall, profile.effectiveWeightKg);
                const isWholeRequired = hall.trackingType === 'whole-only';
                return `
                  <article class="hall-card">
                    ${renderHallThumbnailHtml(hall)}
                    <div class="hall-card-body">
                      <div class="hall-meta-line">
                        <span class="mono">#${num}</span>
                        <span aria-hidden="true">·</span>
                        <span>${escapeHtml(modeLine)}</span>
                        ${
                          hall.isFreeDemo
                            ? `<span aria-hidden="true">·</span><span class="hall-demo-flag">Free Demo Unlocked</span>`
                            : ''
                        }
                      </div>
                      <h3 class="hall-title">${escapeHtml(hall.name)}</h3>
                      <p class="hall-summary">${escapeHtml(hall.summary)}</p>
                      <p class="hall-tracking ${isWholeRequired ? 'hall-tracking--whole' : ''}">
                        ${escapeHtml(hall.trackingBadge)}
                      </p>
                      <p class="hall-kcal tabular-nums">${escapeHtml(kcalLine)}</p>
                      ${
                        seniorNote
                          ? `<p class="hall-senior-note">${escapeHtml(seniorNote)}</p>`
                          : ''
                      }
                      <div class="hall-card-footer">
                        <button type="button" class="hall-card-btn" data-hall-id="${hall.id}">
                          View Hall &amp; Clearances
                        </button>
                      </div>
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>
        </section>

        <section class="trust-strip" aria-labelledby="dpdp-heading">
          <div class="trust-grid">
            <div>
              <h2 id="dpdp-heading" class="trust-title">Privacy &amp; On-Device Video Guarantee (DPDP Act &amp; Rules, 2025)</h2>
              <p class="trust-text">
                Webcam and tripod phone MediaPipe Pose estimation runs <strong>strictly on-device</strong> inside your browser. Raw video frames are never recorded or uploaded to Firebase or any remote server. Guest profiles stay in local browser storage until you explicitly opt in to cloud sync.
              </p>
            </div>
            <ul class="trust-milestones" aria-label="DPDP Act rollout timeline">
              <li><strong>Phase 1 (Nov 13, 2025):</strong> Core notice, consent &amp; local-first guest defaults</li>
              <li><strong>Consent Manager (Nov 13, 2026):</strong> Registered consent auditability alignment</li>
              <li><strong>Full Obligations (May 13, 2027):</strong> Full statutory retention &amp; erasure readiness</li>
            </ul>
          </div>
        </section>
      </div>
    `;
  }

  function handleClick(event) {
    const navBtn = event.target.closest('[data-nav]');
    if (navBtn) {
      navigateTo(navBtn.getAttribute('data-nav'));
      return;
    }
    const filterBtn = event.target.closest('[data-filter]');
    if (filterBtn) {
      activeFilter = filterBtn.getAttribute('data-filter');
      render();
      return;
    }
    const hallBtn = event.target.closest('[data-hall-id]');
    if (hallBtn && typeof onOpenHallDetail === 'function') {
      onOpenHallDetail(hallBtn.getAttribute('data-hall-id'), { source: 'landing' });
      return;
    }
    const actionBtn = event.target.closest('[data-action]');
    if (actionBtn) {
      const action = actionBtn.getAttribute('data-action');
      if (action === 'open-profile' && typeof onOpenProfile === 'function') {
        onOpenProfile();
      } else if (action === 'open-pricing' && typeof onOpenPricing === 'function') {
        onOpenPricing();
      }
    }
  }

  render();
  mountNode.addEventListener('click', handleClick);

  return () => {
    mountNode.removeEventListener('click', handleClick);
  };
}
