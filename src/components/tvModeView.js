import { HALLS } from '../config/halls.js';
import { formatHallCalories, getSeniorBaselineNote } from '../utils/calories.js';
import {
  getTvHdmiDiagramSvg,
  getFloorProjectionDiagramSvg,
  renderHallThumbnailHtml,
} from '../utils/setupDiagrams.js';
import { getProfile } from '../state/profileStore.js';
import { navigateTo } from '../state/router.js';
import { escapeHtml } from './header.js';

export function renderTvModeView(mountNode, { onOpenHallDetail, onOpenProfile }) {
  let displayMode = 'tv'; // 'tv' | 'floor'
  let lensMode = '1x'; // '1x' | '0.5x'
  const profile = getProfile();
  const seniorNote = getSeniorBaselineNote(profile.age);

  const tvCompatibleHalls = HALLS.filter((h) => h.tvCompatible);
  const controllerPrimaryHalls = HALLS.filter((h) => !h.tvCompatible);
  const floorCompatibleHalls = HALLS.filter((h) => h.floorProjectionCompatible);

  function renderBanner() {
    if (displayMode === 'tv') {
      return `
        <div class="tv-diagram-grid">
          <div class="setup-diagram-wrap">
            ${getTvHdmiDiagramSvg(lensMode)}
          </div>
          <div class="tv-guide-card">
            <h2 class="tv-guide-title">HDMI TV / Wall Screen &amp; Tripod Distance</h2>
            <p class="tv-guide-copy">
              Mirror your laptop or phone to a TV or wall projector via HDMI, then set a phone on a tripod facing you. Choose your phone camera lens below to preview the exact stand distance:
            </p>
            <div class="filter-bar" role="tablist" aria-label="Tripod camera lens distance">
              <button
                type="button"
                role="tab"
                aria-selected="${lensMode === '1x'}"
                class="filter-tab ${lensMode === '1x' ? 'is-active' : ''}"
                data-lens="1x"
              >
                1× Standard · ~7–9 ft (~2.1–2.7 m)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected="${lensMode === '0.5x'}"
                class="filter-tab ${lensMode === '0.5x' ? 'is-active' : ''}"
                data-lens="0.5x"
              >
                0.5× Ultrawide · ~4–6 ft (~1.2–1.8 m)
              </button>
            </div>
            <div class="inline-notice inline-notice--sage">
              ${
                lensMode === '1x'
                  ? 'Active cone: Standard 1× lens positioned ~7–9 ft (~2.1–2.7 m) away captures head-to-ankle pose cleanly.'
                  : 'Active cone: Ultrawide 0.5× lens works in tighter living rooms at ~4–6 ft (~1.2–1.8 m).'
              }
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="tv-diagram-grid">
        <div class="setup-diagram-wrap">
          ${getFloorProjectionDiagramSvg()}
        </div>
        <div class="tv-guide-card">
          <h2 class="tv-guide-title">Floor Projection Camera Placement</h2>
          <p class="tv-guide-copy">
            Project onto a clear <strong>~6 × 8 ft (~1.8 × 2.4 m)</strong> floor mat. Mount the tripod camera <strong>elevated and angled downward</strong> (~5.5–6.5 ft / ~1.7–2.0 m high) rather than a waist-high frontal shot so ankles and lane footwork stay visible across the whole mat.
          </p>
          <div class="inline-notice">
            Floor Projection uses an elevated downward camera angle; waist-high frontal placement is avoided because it cuts off mat boundaries.
          </div>
        </div>
      </div>
    `;
  }

  function renderHallCard(hall, { muted = false, controllerNote = false } = {}) {
    const num = String(hall.number).padStart(2, '0');
    const kcalLine = formatHallCalories(hall, profile.effectiveWeightKg);
    const isWholeRequired = hall.trackingType === 'whole-only';

    return `
      <article class="hall-card ${muted ? 'is-muted' : ''}">
        ${renderHallThumbnailHtml(hall)}
        <div class="hall-card-body">
          <div class="hall-meta-line">
            <span class="mono">#${num}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(hall.modes.join(' · '))}</span>
            ${
              hall.isFreeDemo
                ? `<span aria-hidden="true">·</span><span class="hall-demo-flag">Free Demo Unlocked</span>`
                : ''
            }
          </div>
          <h3 class="hall-title">${escapeHtml(hall.name)}</h3>
          <p class="hall-summary">${escapeHtml(hall.summary)}</p>
          <p class="hall-tracking ${isWholeRequired ? 'hall-tracking--whole' : ''}">
            ${controllerNote ? 'VR/AR Controllers Primary' : escapeHtml(hall.trackingBadge)}
          </p>
          <p class="hall-kcal tabular-nums">${escapeHtml(kcalLine)}</p>
          ${seniorNote ? `<p class="hall-senior-note">${escapeHtml(seniorNote)}</p>` : ''}
          <div class="hall-card-footer">
            <button type="button" class="hall-card-btn" data-hall-id="${hall.id}">
              ${controllerNote ? 'View VR/AR Specs' : 'Play / Preview Setup'}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function render() {
    mountNode.innerHTML = `
      <div class="container">
        <section class="tv-header-panel" aria-labelledby="tv-heading">
          <div class="tv-header-top">
            <div>
              <p class="eyebrow-text">PlayToHeal Living Room · Safari, Chrome &amp; HDMI Ready</p>
              <h1 id="tv-heading" class="section-title">TV Screen &amp; Projector Mode</h1>
            </div>

            <div class="filter-bar" role="tablist" aria-label="Projection mode">
              <button
                type="button"
                role="tab"
                aria-selected="${displayMode === 'tv'}"
                class="filter-tab ${displayMode === 'tv' ? 'is-active' : ''}"
                data-display="tv"
              >
                TV / Wall Screen
              </button>
              <button
                type="button"
                role="tab"
                aria-selected="${displayMode === 'floor'}"
                class="filter-tab ${displayMode === 'floor' ? 'is-active' : ''}"
                data-display="floor"
              >
                Floor Projection
              </button>
            </div>
          </div>

          ${renderBanner()}
        </section>

        ${
          displayMode === 'tv'
            ? `
              <section class="section-block" aria-labelledby="tv-games-heading">
                <div class="section-head">
                  <div>
                    <h2 id="tv-games-heading" class="section-title">TV &amp; Wall Projector Ready Halls (${tvCompatibleHalls.length})</h2>
                    <p class="section-subtitle">
                      Calorie readouts reflect your current profile weight (<span class="tabular-nums">${profile.effectiveWeightKg} kg</span>).
                      <button type="button" class="btn btn-ghost" style="min-height:32px;padding:4px 10px;margin-left:8px;font-size:0.82rem" data-action="open-profile">Update Weight</button>
                    </p>
                  </div>
                  <button type="button" class="btn btn-secondary" data-nav="/pair-phone">
                    Pair Tripod Phone
                  </button>
                </div>

                <div class="hall-grid">
                  ${tvCompatibleHalls.map((h) => renderHallCard(h)).join('')}
                </div>
              </section>

              <section class="tv-subband" aria-labelledby="controllers-primary-heading">
                <div class="section-head">
                  <div>
                    <h2 id="controllers-primary-heading" class="section-title">VR / AR Controllers Primary (Desktop/TV Demo Later)</h2>
                    <p class="section-subtitle">
                      These two court halls rely on VR/AR hand controllers for paddle and racket angles, with optional phone footwork tracking. Listed here for complete 13-hall transparency.
                    </p>
                  </div>
                </div>
                <div class="hall-grid">
                  ${controllerPrimaryHalls
                    .map((h) => renderHallCard(h, { muted: true, controllerNote: true }))
                    .join('')}
                </div>
              </section>
            `
            : `
              <section class="section-block" aria-labelledby="floor-games-heading">
                <div class="section-head">
                  <div>
                    <h2 id="floor-games-heading" class="section-title">Floor Projection Compatible Halls (${floorCompatibleHalls.length})</h2>
                    <p class="section-subtitle">
                      Additional floor-projected experiences are added only as unlocked in later updates.
                    </p>
                  </div>
                  <button type="button" class="btn btn-secondary" data-nav="/pair-phone">
                    Pair Elevated Camera Phone
                  </button>
                </div>

                <div class="hall-grid">
                  ${floorCompatibleHalls.map((h) => renderHallCard(h)).join('')}
                </div>
              </section>
            `
        }
      </div>
    `;
  }

  function handleClick(event) {
    const displayBtn = event.target.closest('[data-display]');
    if (displayBtn) {
      displayMode = displayBtn.getAttribute('data-display');
      render();
      return;
    }
    const lensBtn = event.target.closest('[data-lens]');
    if (lensBtn) {
      lensMode = lensBtn.getAttribute('data-lens');
      render();
      return;
    }
    const hallBtn = event.target.closest('[data-hall-id]');
    if (hallBtn && typeof onOpenHallDetail === 'function') {
      onOpenHallDetail(hallBtn.getAttribute('data-hall-id'), { source: 'tv', displayMode });
      return;
    }
    const navBtn = event.target.closest('[data-nav]');
    if (navBtn) {
      navigateTo(navBtn.getAttribute('data-nav'));
      return;
    }
    const profileBtn = event.target.closest('[data-action="open-profile"]');
    if (profileBtn && typeof onOpenProfile === 'function') {
      onOpenProfile();
    }
  }

  render();
  mountNode.addEventListener('click', handleClick);

  return () => {
    mountNode.removeEventListener('click', handleClick);
  };
}
