// Single product page: shows one product, lets the visitor pick an event
// date, book on WhatsApp, share the page, and see related products.

const BOOKING_WHATSAPP_NUMBER = '94763755585';
const SITE_ORIGIN = 'https://partytheme.lk';
const MAX_RELATED = 12;

function productPageUrl(assetId) {
  return SITE_ORIGIN + '/product.html?asset_id=' + encodeURIComponent(assetId);
}

// WhatsApp message naming the product, its page and the chosen date.
function bookingMessage(product, date) {
  const name = (product.data && product.data.name) || 'this item';
  const lines = ['Hello, I would like to book: ' + name];
  if (product.categoryName) lines.push('Category: ' + product.categoryName);
  if (date) lines.push('Event date: ' + date);
  lines.push('Link: ' + productPageUrl(product.asset_id));
  return lines.join('\n');
}

function bookingUrl(product, date) {
  return 'https://wa.me/' + BOOKING_WHATSAPP_NUMBER + '?text=' + encodeURIComponent(bookingMessage(product, date));
}

// Related products: each shown once, without the current product.
function pickRelated(products, currentId, max) {
  const seen = {};
  const out = [];
  for (const p of products) {
    if (!p || !p.asset_id || p.asset_id === currentId || seen[p.asset_id]) continue;
    seen[p.asset_id] = true;
    out.push(p);
    if (out.length >= max) break;
  }
  return out;
}

function todayIso() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

function setMeta(selector, attr, value) {
  const el = document.querySelector(selector);
  if (el && value) el.setAttribute(attr, value);
}

if (typeof Vue !== 'undefined' && typeof document !== 'undefined' && document.getElementById('product')) new Vue({
  el: '#product',
  data: {
    PRODUCT: null,
    loading: true,
    selectedDate: '',
    asset_id: '',
    relatedProducts: [],
    copyStatus: '',
  },
  created() {
    const params = new URLSearchParams(window.location.search);
    this.asset_id = params.get('asset_id') || '';
    this.fetchCloudinaryData();
  },
  computed: {
    bookingHref() {
      return this.PRODUCT ? bookingUrl(this.PRODUCT, this.selectedDate) : '#';
    },
    pageUrl() {
      return this.PRODUCT ? productPageUrl(this.PRODUCT.asset_id) : SITE_ORIGIN + '/shop.html';
    },
    facebookShareHref() {
      return 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(this.pageUrl);
    },
  },
  methods: {
    initCalendar() {
      if (typeof flatpickr !== 'function') return;
      flatpickr('#calendar', {
        inline: true,
        dateFormat: 'Y-m-d',
        minDate: todayIso(), // no bookings for past dates
        onChange: (selected, dateStr) => {
          this.selectedDate = dateStr;
          if (typeof trackEvent === 'function') trackEvent('select_event_date', { item_name: this.PRODUCT.data.name });
        },
      });
    },
    async fetchCloudinaryData() {
      const product = this.asset_id ? await fetchProductById(this.asset_id) : null;
      if (!product) { window.location.replace('shop.html?missing=1'); return; }
      this.PRODUCT = this.refactorProduct(product);
      this.loading = false;
      if (typeof trackEvent === 'function') trackEvent('view_item', {
        items: [{ item_id: this.PRODUCT.asset_id, item_name: this.PRODUCT.data.name, item_category: this.PRODUCT.categoryName }],
      });
      this.updatePageMeta(product);
      this.getRelatedProducts(product.asset_folder);
      this.$nextTick(() => this.initCalendar());
    },
    updatePageMeta(product) {
      const name = (product.metadata && product.metadata.name) || 'Party Decor';
      const desc = (product.metadata && product.metadata.description) || 'Party decor rental from Party Theme, Colombo.';
      const url = productPageUrl(product.asset_id);
      const title = name + ' | Party Theme';
      document.title = title;
      setMeta('meta[name="description"]', 'content', desc.slice(0, 155));
      setMeta('link[rel="canonical"]', 'href', url);
      setMeta('meta[property="og:url"]', 'content', url);
      setMeta('meta[property="og:title"]', 'content', title);
      setMeta('meta[property="og:description"]', 'content', desc);
      setMeta('meta[name="twitter:title"]', 'content', title);
      setMeta('meta[name="twitter:description"]', 'content', desc);
      if (product.secure_url) {
        setMeta('meta[property="og:image"]', 'content', product.large_url || product.secure_url);
        setMeta('meta[name="twitter:image"]', 'content', product.large_url || product.secure_url);
      }
    },
    refactorProduct(product) {
      return {
        asset_folder: product.asset_folder,
        asset_id: product.asset_id,
        categoryName: (product.asset_folder || '').replace(/_/g, ' '),
        last_updated: product.last_updated && product.last_updated.update_at,
        data: product.metadata || {},
        created_at: product.created_at,
        image_secure_url: product.secure_url,
        image_url: product.large_url || product.secure_url || product.url,
      };
    },
    async getRelatedProducts(asset_folder) {
      if (!asset_folder) return;
      const products = await fetchProductsByFolder(asset_folder);
      this.relatedProducts = pickRelated(products, this.PRODUCT && this.PRODUCT.asset_id, MAX_RELATED);
    },
    async copyLink() {
      const url = this.pageUrl;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(url);
        } else {
          const input = document.createElement('textarea');
          input.value = url;
          input.setAttribute('readonly', '');
          input.style.position = 'fixed';
          input.style.opacity = '0';
          document.body.appendChild(input);
          input.select();
          document.execCommand('copy');
          document.body.removeChild(input);
        }
        this.copyStatus = 'Link copied.';
        if (typeof trackEvent === 'function') trackEvent('share', { method: 'copy_link' });
      } catch (e) {
        this.copyStatus = 'Could not copy. The link is: ' + url;
      }
      clearTimeout(this._copyTimer);
      this._copyTimer = setTimeout(() => { this.copyStatus = ''; }, 4000);
    },
  },
});

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { bookingMessage, bookingUrl, pickRelated, productPageUrl };
}
