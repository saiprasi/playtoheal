import { getFreeDemoHall } from '../config/halls.js';
import { escapeHtml } from './header.js';

export function openPricingModal(modalRoot, { onClose, onOpenHallDetail } = {}) {
  const opener = document.activeElement;
  const freeDemoHall = getFreeDemoHall();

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
      <div class="modal-dialog modal-dialog--wide" role="dialog" aria-modal="true" aria-labelledby="pricing-modal-title">
        <div class="modal-header">
          <div>
            <h2 id="pricing-modal-title" class="modal-title">playtoheal.in Plans &amp; Free Demo</h2>
            <p class="form-hint" style="margin:4px 0 0;">
              Website-based subscription managed in your phone or desktop browser — zero app-store downloads or in-headset billing friction.
            </p>
          </div>
          <button type="button" class="modal-close-btn" data-action="close" aria-label="Close modal">×</button>
        </div>

        <div class="modal-body">
          <div class="code-card" style="margin-top:0;">
            <div>
              <div style="font-size:0.82rem;color:var(--deep-sage);font-weight:700;">1 Free Demo Auditorium Unlocked Before Subscribing</div>
              <div style="font-family:var(--font-display);font-size:1.12rem;font-weight:700;margin-top:2px;">
                #${String(freeDemoHall.number).padStart(2, '0')} ${escapeHtml(freeDemoHall.name)}
              </div>
              <div style="font-size:0.88rem;color:var(--ink-muted);margin-top:2px;">
                Test Floor Projection, TV/Wall screen, or WebXR VR/AR immediately with no card required.
              </div>
            </div>
            <button type="button" class="btn btn-primary" data-action="preview-demo-hall">
              Preview ${escapeHtml(freeDemoHall.name)}
            </button>
          </div>

          <div class="pricing-grid" aria-label="Configurable subscription plans">
            <article class="plan-card">
              <h3 class="plan-name">Monthly Pass</h3>
              <p class="plan-price">Pricing configurable in Milestone 2</p>
              <p class="form-hint" style="margin:0;">
                Unlocks all 13 active PlayToHeal halls across TV, Floor Projection, and Meta Quest WebXR. Cancel anytime in your browser account page.
              </p>
            </article>

            <article class="plan-card is-featured">
              <h3 class="plan-name">Quarterly Pass</h3>
              <p class="plan-price">Pricing configurable in Milestone 2</p>
              <p class="form-hint" style="margin:0;">
                Multi-month living room &amp; Quest access with Razorpay Subscriptions / UPI AutoPay renewal reminders and 1-click pause or cancellation.
              </p>
            </article>

            <article class="plan-card">
              <h3 class="plan-name">Annual Pass</h3>
              <p class="plan-price">Pricing configurable in Milestone 2</p>
              <p class="form-hint" style="margin:0;">
                Full-year access across all 13 halls for households using HDMI TV, Floor Projection, or Quest passthrough.
              </p>
            </article>
          </div>

          <div class="inline-notice" style="margin-top:18px;">
            <strong>Browser-Only Checkout Flow:</strong> Subscriptions activate via Razorpay Subscriptions (UPI AutoPay &amp; standard browser checkout) on your phone or laptop at <strong>playtoheal.in</strong>. After subscribing, your 6-character code unlocks all 13 halls in VR automatically.
          </div>

          <p class="form-hint" style="margin-top:14px;line-height:1.5;">
            Developer &amp; DPDP billing context: No live payment keys or charges are active in this Milestone 0 shell. Gateway notes for Milestone 2 integration: UPI AutoPay currently carries ₹0 setup / ₹0 AMC; standard transaction fees are ~2% + 18% GST domestic and ~3% + GST international (recurring fee terms vary by method and plan). Subscriptions can be cancelled directly in-browser with explicit DPDP data-control transparency.
          </p>

          <div class="modal-actions">
            <span></span>
            <button type="button" class="btn btn-ghost" data-action="close">Close</button>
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
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) return;

    const action = actionBtn.getAttribute('data-action');
    if (action === 'close') {
      closeModal();
    } else if (action === 'preview-demo-hall') {
      closeModal();
      if (typeof onOpenHallDetail === 'function') {
        onOpenHallDetail(freeDemoHall.id, { source: 'pricing' });
      }
    }
  };

  document.addEventListener('keydown', handleKeyDown);
  const closeBtn = modalRoot.querySelector('.modal-close-btn');
  if (closeBtn) closeBtn.focus();
}
