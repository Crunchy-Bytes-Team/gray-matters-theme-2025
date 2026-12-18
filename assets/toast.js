/**
 * Shows [data-toast] notices already in the page, then dismisses them.
 */
(function () {
  var DISMISS_MS = 6000;

  function hideToast(toast) {
    toast.hidden = true;
  }

  function clearPostedQuery() {
    if (!window.history || !window.history.replaceState || !window.URL) return;

    var url = new URL(window.location.href);
    if (!url.searchParams.has('contact_posted')) return;

    url.searchParams.delete('contact_posted');
    window.history.replaceState(
      window.history.state,
      '',
      url.pathname + url.search + url.hash,
    );
  }

  function initToast(toast) {
    if (toast.dataset.toastInit === 'true') return;
    toast.dataset.toastInit = 'true';

    if (toast.parentElement !== document.body) {
      document.body.appendChild(toast);
    }

    clearPostedQuery();

    var closeButton = toast.querySelector('[data-toast-close]');
    if (closeButton) {
      closeButton.addEventListener('click', function () {
        hideToast(toast);
      });
    }

    window.setTimeout(function () {
      hideToast(toast);
    }, DISMISS_MS);
  }

  function initToasts() {
    document.querySelectorAll('[data-toast]').forEach(initToast);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initToasts);
  } else {
    initToasts();
  }
})();
