// Visitor tracking for the public pages: Google Analytics events and, once a
// project ID is set below, Microsoft Clarity (heatmaps and session replays).
// Seller pages do not load this file.

const CLARITY_PROJECT_ID = '';

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

function trackEvent(name, params) {
  if (typeof gtag === 'function') gtag('event', name, params || {});
}

// Which event a clicked link stands for, or null.
function linkEvent(href, data) {
  const url = href || '';
  const item = (data && data.trackItem) || undefined;
  if (url.startsWith('https://wa.me/')) {
    return { name: 'whatsapp_click', params: { button: (data && data.track) || 'other', item_name: item } };
  }
  if (url.startsWith('tel:')) return { name: 'phone_click', params: {} };
  if (url.startsWith('https://www.facebook.com/sharer')) return { name: 'share', params: { method: 'facebook' } };
  return null;
}

if (typeof document !== 'undefined' && document.addEventListener) {
  // One listener for the whole page, so links added later by Vue count too.
  document.addEventListener('click', (e) => {
    const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!link) return;
    const event = linkEvent(link.getAttribute('href'), link.dataset);
    if (event) trackEvent(event.name, event.params);
  });
}

if (CLARITY_PROJECT_ID && typeof window !== 'undefined' && !LOCAL_HOSTS.includes(window.location.hostname)) {
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.clarity.ms/tag/' + CLARITY_PROJECT_ID;
  document.head.appendChild(tag);
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { linkEvent, trackEvent };
}
