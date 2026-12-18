/**
 * Inquire modal: pre-select requested size from trigger's data-inquire-size when modal opens.
 * If "Signup for updates" is checked, also POST a Shopify customer form — the same
 * payload as the newsletter popup — without blocking the inquiry contact submit.
 */

function subscribeInquireToNewsletter(contactForm) {
  const newsletterForm = document.getElementById('InquireNewsletterForm');
  if (!newsletterForm) return;

  const email =
    contactForm.querySelector('#InquireContactForm-email')?.value.trim() || '';
  if (!email) return;

  const first =
    contactForm.querySelector('#InquireContactForm-first-name')?.value.trim() ||
    '';
  const last =
    contactForm.querySelector('#InquireContactForm-last-name')?.value.trim() ||
    '';
  const size =
    contactForm.querySelector('#InquireContactForm-size')?.value || '';

  const nameInput = newsletterForm.querySelector('[data-newsletter-name]');
  const sizeInput = newsletterForm.querySelector('[data-newsletter-size]');
  const emailInput = newsletterForm.querySelector('[data-newsletter-email]');
  if (nameInput) nameInput.value = [first, last].filter(Boolean).join(' ');
  if (sizeInput) sizeInput.value = size;
  if (emailInput) emailInput.value = email;

  const params = new URLSearchParams();
  new FormData(newsletterForm).forEach((value, key) => {
    params.append(key, value);
  });

  const action = newsletterForm.getAttribute('action') || '/contact';
  fetch(action, {
    method: 'POST',
    body: params,
    credentials: 'same-origin',
    keepalive: true,
    redirect: 'manual',
  }).catch(() => {});
}

function maybeSubscribeInquire(form) {
  if (!form || form.id !== 'InquireContactForm') return;
  if (form.dataset.newsletterSent === 'true') return;

  const optIn = form.querySelector('#InquireContactForm-signup');
  if (!optIn?.checked) return;

  const email =
    form.querySelector('#InquireContactForm-email')?.value.trim() || '';
  if (!email) return;

  form.dataset.newsletterSent = 'true';
  subscribeInquireToNewsletter(form);
}

function initInquireModal() {
  // Click runs before Shopify's contact-form captcha, which resubmits
  // without a second submit event. Enter-key submit is covered below.
  document.addEventListener(
    'click',
    (event) => {
      const button = event.target.closest?.(
        '#InquireContactForm button[type="submit"]',
      );
      if (!button?.form) return;
      if (
        typeof button.form.reportValidity === 'function' &&
        !button.form.reportValidity()
      ) {
        return;
      }
      maybeSubscribeInquire(button.form);
    },
    true,
  );

  document.addEventListener('submit', (event) => {
    const contactForm = event.target;
    if (!(contactForm instanceof HTMLFormElement)) return;
    maybeSubscribeInquire(contactForm);
  });

  document.addEventListener('modal:opened', (event) => {
    const { modal, trigger } = event.detail || {};
    if (!modal || modal.id !== 'inquire-modal' || !trigger) return;

    const size = trigger.getAttribute('data-inquire-size');
    if (!size) return;

    const select = modal.querySelector('select[name="contact[Size]"]');
    if (!select) return;

    const option = Array.from(select.options).find((opt) => opt.value === size);
    if (option) {
      select.value = size;
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initInquireModal);
} else {
  initInquireModal();
}
