import { getHallById } from '../config/halls.js';
import { getProfile } from '../state/profileStore.js';
import {
  calculateEstKcalPerHour,
  formatHallCalories,
  getSeniorBaselineNote,
} from '../utils/calories.js';
import { renderHallThumbnailHtml } from '../utils/setupDiagrams.js';
import { navigateTo } from '../state/router.js';
import { escapeHtml } from './header.js';

export function openHallDetailModal(modalRoot, hallId, { onClose, onOpenPricing } = {}) {
  const hall = getHallById(hallId);
  if (!hall) return;

  const opener = document.activeElement;
  const profile = getProfile();
  const num = String(hall.number).padStart(2, '0');
  const wholeKcal = calculateEstKcalPerHour(hall.metWhole, profile.effectiveWeightKg);
  const upperKcal =
    hall.metUpper !== null && hall.metUpper !== undefined
      ? calculateEstKcalPerHour(hall.metUpper, profile.effectiveWeightKg)
      : null;
  const seniorNote = getSeniorBaselineNote(profile.age);

  function closeModal() {
    document.removeEventListener('keydown', handleKeyDown);
    modalRoot.innerHTML = '';
    if (opener && typeof opener.focus === 'function') {
      opener.focus();
    }
    if (typeof onClose === 'function') {
      onClose();
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      closeModal();
    }
  }

  modalRoot.innerHTML = `
    <div class="modal-backdrop" data-backdrop="true">
      <div class="modal-dialog modal-dialog--wide" role="dialog" aria-modal="true" aria-labelledby="hall-modal-title">
        <div class="modal-header">
          <div>
            <div class="hall-meta-line">
              <span class="mono">#${num}</span>
              <span aria-hidden="true">·</span>
              <span>${escapeHtml(hall.modes.join(' · '))}</span>
              ${
                hall.isFreeDemo
                  ? `<span aria-hidden="true">·</span><span class="hall-demo-flag">Free Demo Unlocked</span>`
                  : `<span aria-hidden="true">·</span><span>Included in Subscription</span>`
              }
            </div>
            <h2 id="hall-modal-title" class="modal-title" style="margin-top:4px;">${escapeHtml(hall.name)}</h2>
          </div>
          <button type="button" class="modal-close-btn" data-action="close" aria-label="Close modal">×</button>
        </div>

        <div class="modal-body">
          <div style="border-radius:14px;overflow:hidden;border:1px solid var(--border);margin-bottom:18px;">
            ${renderHallThumbnailHtml(hall)}
          </div>

          <p style="margin:0 0 16px;font-size:0.98rem;color:var(--ink);">
            ${escapeHtml(hall.summary)}
          </p>

          <dl style="margin:0;display:grid;grid-template-columns:160px 1fr;gap:10px 16px;font-size:0.92rem;padding:16px;border-radius:14px;background:var(--surface-cream);border:1px solid var(--border);">
            <dt style="color:var(--ink-muted);font-weight:600;">Tracking Mode</dt>
            <dd style="margin:0;font-weight:600;">${escapeHtml(hall.trackingBadge)}</dd>

            <dt style="color:var(--ink-muted);font-weight:600;">Primary Input</dt>
            <dd style="margin:0;">${escapeHtml(hall.primaryInputLabel)}</dd>

            <dt style="color:var(--ink-muted);font-weight:600;">Clearance Check</dt>
            <dd style="margin:0;">${escapeHtml(hall.clearanceNote)}</dd>

            <dt style="color:var(--ink-muted);font-weight:600;">Est. Calorie Rate</dt>
            <dd style="margin:0;" class="tabular-nums">
              <strong>${escapeHtml(formatHallCalories(hall, profile.effectiveWeightKg))}</strong>
              <span style="display:block;font-size:0.83rem;color:var(--ink-muted);margin-top:2px;">
                At ${profile.effectiveWeightKg} kg: Whole Body (${hall.metWhole} MET ≈ ${wholeKcal} est. kcal/hr)${
                  upperKcal !== null ? ` · Upper Body (${hall.metUpper} MET ≈ ${upperKcal} est. kcal/hr)` : ''
                }${hall.metRangeNote ? ` — ${escapeHtml(hall.metRangeNote)}` : ''}.
              </span>
            </dd>

            <dt style="color:var(--ink-muted);font-weight:600;">Design Notes</dt>
            <dd style="margin:0;">${escapeHtml(hall.designNotes)}</dd>
          </dl>

          ${seniorNote ? `<div class="inline-notice inline-notice--sage">${escapeHtml(seniorNote)}</div>` : ''}

          <div class="inline-notice">
            ${
              hall.tvCompatible
                ? 'Ready for TV / Wall Projector (and Floor Projection if supported) when Milestone 1/2 hall modules mount into the SPA.'
                : 'VR / AR Controllers Primary hall: paddle/racket angles run best inside Quest WebXR; listed transparently across the 13-hall directory.'
            }
          </div>

          <div class="modal-actions">
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              ${
                hall.tvCompatible
                  ? `<button type="button" class="btn btn-primary" data-nav="/tv">Open TV / Projector Mode</button>`
                  : ''
              }
              <button type="button" class="btn btn-sky" data-nav="/vr">Open VR Multiplex Gate</button>
              <button type="button" class="btn btn-secondary" data-nav="/pair-phone">Pair Tripod Phone</button>
            </div>
            <div style="display:flex;gap:10px;">
              ${
                !hall.isFreeDemo
                  ? `<button type="button" class="btn btn-ghost" data-action="open-pricing">View Plans</button>`
                  : ''
              }
              <button type="button" class="btn btn-ghost" data-action="close">Close</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  modalRoot.onclick = (event) => {
    if (event.target.dataset.backdrop === 'true') {
      closeModal();
      return;
    }
    const navBtn = event.target.closest('[data-nav]');
    if (navBtn) {
      const target = navBtn.getAttribute('data-nav');
      closeModal();
      navigateTo(target);
      return;
    }
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;

    const action = actionBtn.getAttribute('data-action');
    if (action === 'close') {
      closeModal();
    } else if (action === 'open-pricing') {
      closeModal();
      if (typeof onOpenPricing === 'function') {
        onOpenPricing();
      }
    }
  };

  document.addEventListener('keydown', handleKeyDown);
  const closeBtn = modalRoot.querySelector('.modal-close-btn');
  if (closeBtn) closeBtn.focus();
}
