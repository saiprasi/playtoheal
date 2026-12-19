import {
  getProfile,
  saveProfile,
  regenerateSignInCode,
  resetProfile,
  formatCodeDisplay,
} from '../state/profileStore.js';
import {
  calculateEstKcalPerHour,
  cmToFeetInches,
  feetInchesToCm,
  getSeniorBaselineNote,
} from '../utils/calories.js';
import { escapeHtml } from './header.js';

export function openProfileModal(modalRoot, { onClose } = {}) {
  const opener = document.activeElement;
  let heightUnit = 'cm'; // 'cm' | 'ftin'
  let feedbackMsg = '';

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

  function render() {
    const profile = getProfile();
    const currentCm = profile.heightCm || 170;
    const { feet, inches } = cmToFeetInches(currentCm);
    const previewWeight = profile.weightKg || profile.effectiveWeightKg;
    const neonRunKcal = calculateEstKcalPerHour(8.0, previewWeight);
    const seniorNote = getSeniorBaselineNote(profile.age);

    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-backdrop="true">
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
          <div class="modal-header">
            <div>
              <h2 id="profile-modal-title" class="modal-title">Player Profile &amp; Quest Code</h2>
              <p class="form-hint" style="margin:4px 0 0;">Saved locally on this device so you never type inside VR.</p>
            </div>
            <button type="button" class="modal-close-btn" data-action="close" aria-label="Close modal">×</button>
          </div>

          <div class="modal-body">
            <form id="profile-form">
              <div class="form-grid">
                <div class="form-field form-field--full">
                  <label class="form-label" for="prof-name">Name</label>
                  <input
                    id="prof-name"
                    name="name"
                    type="text"
                    class="form-input"
                    placeholder="e.g. Aarav"
                    maxlength="40"
                    value="${escapeHtml(profile.name)}"
                  />
                </div>

                <div class="form-field">
                  <label class="form-label" for="prof-age">Age (5–110)</label>
                  <input
                    id="prof-age"
                    name="age"
                    type="number"
                    min="5"
                    max="110"
                    class="form-input tabular-nums"
                    placeholder="34"
                    value="${profile.age !== null ? profile.age : ''}"
                  />
                </div>

                <div class="form-field">
                  <label class="form-label" for="prof-weight">Weight (kg)</label>
                  <input
                    id="prof-weight"
                    name="weightKg"
                    type="number"
                    min="25"
                    max="250"
                    step="0.5"
                    class="form-input tabular-nums"
                    placeholder="70"
                    value="${profile.weightKg !== null ? profile.weightKg : ''}"
                  />
                  <span id="prof-kcal-preview" class="form-hint tabular-nums">
                    Neon Run (8.0 MET): ~${neonRunKcal} est. kcal/hr
                  </span>
                </div>

                <div class="form-field form-field--full">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                    <label class="form-label" for="${heightUnit === 'cm' ? 'prof-height-cm' : 'prof-height-ft'}">Height</label>
                    <div class="filter-bar" role="tablist" aria-label="Height input units">
                      <button type="button" role="tab" aria-selected="${heightUnit === 'cm'}" class="filter-tab ${heightUnit === 'cm' ? 'is-active' : ''}" data-unit="cm">cm</button>
                      <button type="button" role="tab" aria-selected="${heightUnit === 'ftin'}" class="filter-tab ${heightUnit === 'ftin' ? 'is-active' : ''}" data-unit="ftin">ft / in</button>
                    </div>
                  </div>

                  ${
                    heightUnit === 'cm'
                      ? `
                        <input
                          id="prof-height-cm"
                          name="heightCm"
                          type="number"
                          min="90"
                          max="240"
                          class="form-input tabular-nums"
                          placeholder="170"
                          value="${profile.heightCm !== null ? profile.heightCm : ''}"
                        />
                        <span id="prof-height-alt" class="form-hint tabular-nums">
                          Approx. ${feet}' ${inches}"
                        </span>
                      `
                      : `
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                          <input
                            id="prof-height-ft"
                            name="heightFt"
                            type="number"
                            min="3"
                            max="7"
                            class="form-input tabular-nums"
                            placeholder="5"
                            aria-label="Height feet"
                            value="${profile.heightCm !== null ? feet : ''}"
                          />
                          <input
                            id="prof-height-in"
                            name="heightIn"
                            type="number"
                            min="0"
                            max="11"
                            class="form-input tabular-nums"
                            placeholder="7"
                            aria-label="Height inches"
                            value="${profile.heightCm !== null ? inches : ''}"
                          />
                        </div>
                        <span id="prof-height-alt" class="form-hint tabular-nums">
                          Approx. ${currentCm} cm
                        </span>
                      `
                  }
                </div>

                <div class="form-field form-field--full">
                  <label class="consent-row">
                    <input
                      id="prof-consent"
                      name="dpdpCloudConsent"
                      type="checkbox"
                      ${profile.dpdpCloudConsent ? 'checked' : ''}
                    />
                    <span>
                      I consent to syncing my profile (Name, Age, Weight, Height) to Firebase Firestore when cloud sync goes live. Leave unchecked to keep everything stored locally on this device.
                    </span>
                  </label>
                </div>
              </div>

              ${seniorNote ? `<div class="inline-notice inline-notice--sage">${escapeHtml(seniorNote)}</div>` : ''}

              <div class="code-card">
                <div>
                  <div style="font-size:0.8rem;color:var(--ink-muted);font-weight:600;">6-Character Quest Sign-In Code (Local Preview)</div>
                  <div class="code-value">${escapeHtml(formatCodeDisplay(profile.questSignInCode))}</div>
                </div>
                <button type="button" class="btn btn-ghost" data-action="regen-code">
                  New Code
                </button>
              </div>

              ${feedbackMsg ? `<div class="inline-notice inline-notice--sage" role="status">${escapeHtml(feedbackMsg)}</div>` : ''}

              <div class="modal-actions">
                <button type="button" class="btn btn-danger-ghost" data-action="reset-profile">
                  Reset Local Guest Data
                </button>
                <div style="display:flex;gap:10px;">
                  <button type="button" class="btn btn-ghost" data-action="close">Cancel</button>
                  <button type="submit" class="btn btn-primary">Save Profile</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    `;
  }

  function readFormDraft() {
    const form = modalRoot.querySelector('#profile-form');
    if (!form) return {};
    const name = form.querySelector('#prof-name')?.value.trim() || '';
    const ageRaw = form.querySelector('#prof-age')?.value;
    const weightRaw = form.querySelector('#prof-weight')?.value;
    const consent = Boolean(form.querySelector('#prof-consent')?.checked);

    let heightCm = null;
    if (heightUnit === 'cm') {
      const hRaw = form.querySelector('#prof-height-cm')?.value;
      if (hRaw !== '' && hRaw !== undefined) {
        heightCm = Math.min(240, Math.max(90, Math.round(Number(hRaw))));
      }
    } else {
      const ftRaw = form.querySelector('#prof-height-ft')?.value;
      const inRaw = form.querySelector('#prof-height-in')?.value;
      if (ftRaw !== '' || inRaw !== '') {
        heightCm = Math.min(240, Math.max(90, feetInchesToCm(ftRaw || 0, inRaw || 0)));
      }
    }

    const age =
      ageRaw !== '' && ageRaw !== undefined
        ? Math.min(110, Math.max(5, Math.round(Number(ageRaw))))
        : null;
    const weightKg =
      weightRaw !== '' && weightRaw !== undefined
        ? Math.min(250, Math.max(25, Number(weightRaw)))
        : null;

    return { name, age, weightKg, heightCm, dpdpCloudConsent: consent };
  }

  function updateLiveReadouts() {
    const weightRaw = modalRoot.querySelector('#prof-weight')?.value;
    const w = weightRaw ? Number(weightRaw) : 70;
    const kcalEl = modalRoot.querySelector('#prof-kcal-preview');
    if (kcalEl) {
      kcalEl.textContent = `Neon Run (8.0 MET): ~${calculateEstKcalPerHour(8.0, w)} est. kcal/hr`;
    }

    const altEl = modalRoot.querySelector('#prof-height-alt');
    if (altEl) {
      if (heightUnit === 'cm') {
        const cmVal = Number(modalRoot.querySelector('#prof-height-cm')?.value || 170);
        const { feet, inches } = cmToFeetInches(cmVal);
        altEl.textContent = `Approx. ${feet}' ${inches}"`;
      } else {
        const ftVal = Number(modalRoot.querySelector('#prof-height-ft')?.value || 5);
        const inVal = Number(modalRoot.querySelector('#prof-height-in')?.value || 7);
        altEl.textContent = `Approx. ${feetInchesToCm(ftVal, inVal)} cm`;
      }
    }
  }

  modalRoot.onclick = (event) => {
    if (event.target.dataset.backdrop === 'true') {
      closeModal();
      return;
    }
    const unitBtn = event.target.closest('[data-unit]');
    if (unitBtn) {
      const draft = readFormDraft();
      saveProfile(draft);
      heightUnit = unitBtn.getAttribute('data-unit');
      render();
      return;
    }
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;

    const action = actionBtn.getAttribute('data-action');
    if (action === 'close') {
      closeModal();
    } else if (action === 'regen-code') {
      regenerateSignInCode();
      feedbackMsg = 'Generated a new 6-character Quest sign-in code.';
      render();
    } else if (action === 'reset-profile') {
      resetProfile();
      feedbackMsg = 'Local guest profile cleared from this browser.';
      render();
    }
  };

  modalRoot.oninput = () => {
    updateLiveReadouts();
  };

  modalRoot.onsubmit = (event) => {
    if (event.target && event.target.id === 'profile-form') {
      event.preventDefault();
      const draft = readFormDraft();
      saveProfile(draft);
      closeModal();
    }
  };

  document.addEventListener('keydown', handleKeyDown);
  render();
  const firstInput = modalRoot.querySelector('#prof-name');
  if (firstInput) firstInput.focus();
}
