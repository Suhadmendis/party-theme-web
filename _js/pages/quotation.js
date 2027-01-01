// Seller quotation builder: search products, build a quotation, save, find,
// view, send by email and clone.

const QT_SEARCH_DEBOUNCE_MS = 300;
const QT_DEFAULT_CURRENCY = 'USD';

function qtRoundMoney(value) {
  const n = parseFloat(value);
  if (!isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function qtNewRequestId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
}

// Problems that stop a quotation being saved, one message per line item.
function qtValidateItems(items) {
  const problems = [];
  items.forEach(function (item, i) {
    const line = i + 1;
    if (!item.item_name || !String(item.item_name).trim()) problems.push('Item ' + line + ' needs a name.');
    const qty = parseFloat(item.quantity);
    if (!isFinite(qty) || qty <= 0) problems.push('Item ' + line + ' needs a quantity above 0.');
    const price = parseFloat(item.unit_price);
    if (!isFinite(price) || price < 0) problems.push('Item ' + line + ' needs a price of 0 or more.');
  });
  return problems;
}

function qtPriceOf(item) {
  const raw = (item.metadata && item.metadata.amount) || item.amount || '';
  const n = parseFloat(String(raw).replace(/,/g, ''));
  return isFinite(n) && n >= 0 ? qtRoundMoney(n) : 0;
}

if (typeof Vue !== 'undefined' && typeof document !== 'undefined' && document.getElementById('quotation-section')) new Vue({
  el: '#quotation-section',
  data: {
    pageMode: 'new', // 'new' | 'view'
    currency: QT_DEFAULT_CURRENCY,

    // New quotation: product search
    SEARCH_QUERY: '',
    QUOTATION_ITEMS: [],
    filteredResults: [],
    productSearching: false,
    productSearchDone: false,
    productSearchError: null,
    showProductResults: false,
    pickMessage: null,
    customerName: '',
    customerEmail: '',
    saving: false,
    saveSuccess: false,
    saveError: null,
    savedReference: null,
    savedId: null,
    requestId: qtNewRequestId(),
    isClone: false,
    clonedFromReference: null,

    // Find existing quotation
    qtSearchQuery: '',
    qtSearchResults: [],
    qtSearching: false,
    qtSearchDone: false,
    qtSearchError: null,
    showQtResults: false,

    // Viewed quotation
    viewedQuotation: null,
    viewedItems: [],
    loadingQuotation: false,
    loadError: null,
    emailHistory: [],
    newCustomerEmail: '',
    savingEmail: false,
    emailEditError: null,

    // Email sending
    sendingEmail: false,
    emailSuccess: false,
    emailSuccessRef: null,
    emailError: null,
  },

  computed: {
    itemCount: function () {
      return this.QUOTATION_ITEMS.length;
    },
    subtotal: function () {
      return qtRoundMoney(this.QUOTATION_ITEMS.reduce(function (sum, item) {
        return sum + (parseFloat(item.subtotal) || 0);
      }, 0));
    },
    grandTotal: function () {
      return this.subtotal;
    },
    hasDraft: function () {
      return this.QUOTATION_ITEMS.length > 0 || !!this.customerName.trim() || !!this.customerEmail.trim();
    },
  },

  mounted: function () {
    // Close the product list when clicking anywhere outside it.
    this._outsideClick = (e) => {
      const wrap = this.$el.querySelector('.qt-search-wrap');
      if (wrap && !wrap.contains(e.target)) this.showProductResults = false;
    };
    document.addEventListener('click', this._outsideClick);
  },

  beforeDestroy: function () {
    document.removeEventListener('click', this._outsideClick);
  },

  methods: {
    // ── Product search (new quotation) ─────────────────────────────────────
    onSearchInput: function () {
      clearTimeout(this._productTimer);
      this.pickMessage = null;
      if (this.SEARCH_QUERY.trim() === '') { this.resetSearch(); return; }
      this._productTimer = setTimeout(() => this.fetchDBDataSearch(), QT_SEARCH_DEBOUNCE_MS);
    },
    fetchDBDataSearch: async function () {
      const query = this.SEARCH_QUERY.trim();
      const requestNo = (this._productRequestNo || 0) + 1;
      this._productRequestNo = requestNo;
      this.productSearching = true;
      this.productSearchError = null;
      this.showProductResults = true;
      let results = [];
      let error = null;
      try {
        results = await searchProducts(query);
      } catch (e) {
        error = 'Product search failed. Check your connection and try again.';
      }
      // A slower, older reply must not replace the results for newer text.
      if (requestNo !== this._productRequestNo || query !== this.SEARCH_QUERY.trim()) return;
      this.filteredResults = results;
      this.productSearchError = error;
      this.productSearching = false;
      this.productSearchDone = true;
    },
    getTruncatedDescription: function (description) {
      if (!description) return '';
      return description.length > 50 ? description.slice(0, 50) + '…' : description;
    },
    resetSearch: function () {
      clearTimeout(this._productTimer);
      this._productRequestNo = (this._productRequestNo || 0) + 1;
      this.SEARCH_QUERY = '';
      this.filteredResults = [];
      this.productSearching = false;
      this.productSearchDone = false;
      this.productSearchError = null;
      this.showProductResults = false;
    },
    isDuplicated: function (asset_id) {
      return !!asset_id && this.QUOTATION_ITEMS.some(function (item) { return item.asset_id === asset_id; });
    },
    pickItem: function (item) {
      if (this.isDuplicated(item.asset_id)) {
        this.pickMessage = (item.name || 'This item') + ' is already on the quotation. Change its quantity in the list below.';
        return;
      }
      this.resetSearch();
      this.pickMessage = null;
      const price = qtPriceOf(item);
      const sourceName = item.name || 'Unnamed item';
      this.QUOTATION_ITEMS.push({
        asset_id:           item.asset_id || null,
        item_name:          sourceName, // seller-editable display name
        original_item_name: sourceName, // preserved source name (read-only)
        quantity:   1,
        unit_price: price,
        subtotal:   price,
      });
      this.saveSuccess = false;
    },
    addManualItem: function () {
      this.QUOTATION_ITEMS.push({
        asset_id:           null,
        item_name:          '',
        original_item_name: null,
        quantity:   1,
        unit_price: 0,
        subtotal:   0,
      });
      this.saveSuccess = false;
      this.$nextTick(() => {
        const inputs = this.$el.querySelectorAll('.qt-name-input');
        if (inputs.length) inputs[inputs.length - 1].focus();
      });
    },
    removeItem: function (index) {
      this.QUOTATION_ITEMS.splice(index, 1);
      this.saveSuccess = false;
    },
    updateSubtotal: function (item) {
      item.subtotal = qtRoundMoney((parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0));
    },

    // ── Formatting helpers ──────────────────────────────────────────────────
    formatAmount: function (val) {
      const num = parseFloat(val) || 0;
      return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    formatMoney: function (val) {
      return this.currency + ' ' + this.formatAmount(val);
    },
    formatDate: function (dateStr) {
      if (!dateStr) return '—';
      const d = new Date(String(dateStr).replace(' ', 'T'));
      if (isNaN(d.getTime())) return String(dateStr);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    },
    formatQty: function (val) {
      const n = parseFloat(val);
      if (!isFinite(n)) return val;
      return Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
    },

    // ── Save new quotation ──────────────────────────────────────────────────
    saveQuotation: async function () {
      if (this.QUOTATION_ITEMS.length === 0 || this.saving) return;
      this.saveError = null;
      this.saveSuccess = false;
      this.savedReference = null;
      this.savedId = null;

      const problems = qtValidateItems(this.QUOTATION_ITEMS);
      const email = this.customerEmail.trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.unshift('The customer email address is not valid.');
      if (problems.length) { this.saveError = problems.join(' '); return; }

      // The form is locked while saving, so nothing typed now can be lost.
      this.saving = true;
      try {
        const payload = {
          request_id: this.requestId,
          customer_name: this.customerName.trim() || null,
          customer_email: email || null,
          items: this.QUOTATION_ITEMS.map(function (item) {
            return {
              asset_id:           item.asset_id || null,
              item_name:          String(item.item_name).trim(),
              original_item_name: item.original_item_name || null,
              quantity:   parseFloat(item.quantity),
              unit_price: qtRoundMoney(item.unit_price),
            };
          }),
        };
        if (this.isClone && this.clonedFromReference) {
          payload.cloned_from = this.clonedFromReference;
        }

        const result = await createQuotation(payload);

        this.savedReference = result.reference;
        this.savedId = result.id;
        this.saveSuccess = true;
        this.QUOTATION_ITEMS = [];
        this.customerName = '';
        this.customerEmail = '';
        this.isClone = false;
        this.clonedFromReference = null;
        this.requestId = qtNewRequestId();
      } catch (e) {
        // The same request_id is kept, so retrying cannot create a duplicate.
        if (e.status === 401) {
          this.saveError = 'Your login has ended. Log in again in another tab, then press Save again.';
        } else {
          this.saveError = e.message || 'The quotation could not be saved. Please try again.';
        }
      } finally {
        this.saving = false;
      }
    },
    dismissSuccess: function () {
      this.saveSuccess = false;
      this.savedReference = null;
      this.savedId = null;
    },
    viewSaved: function () {
      if (this.savedId) this.loadQuotation(this.savedId);
    },

    // ── Quotation search ────────────────────────────────────────────────────
    onQtSearchInput: function () {
      clearTimeout(this._qtTimer);
      if (this.qtSearchQuery.trim().length < 2) {
        this._qtRequestNo = (this._qtRequestNo || 0) + 1;
        this.qtSearchResults = [];
        this.qtSearchDone = false;
        this.qtSearchError = null;
        this.qtSearching = false;
        this.showQtResults = false;
        return;
      }
      this._qtTimer = setTimeout(() => this.searchQuotations(), QT_SEARCH_DEBOUNCE_MS);
    },
    searchQuotations: async function () {
      const q = this.qtSearchQuery.trim();
      const requestNo = (this._qtRequestNo || 0) + 1;
      this._qtRequestNo = requestNo;
      this.qtSearching = true;
      this.qtSearchError = null;
      let data = [];
      let error = null;
      try {
        data = await searchQuotations(q);
      } catch (e) {
        error = e.message || 'Search failed. Please try again.';
      }
      if (requestNo !== this._qtRequestNo) return;
      this.qtSearchResults = Array.isArray(data) ? data : [];
      this.qtSearchError = error;
      this.qtSearching = false;
      this.qtSearchDone = true;
      this.showQtResults = true;
    },
    hideQtResultsDelayed: function () {
      setTimeout(() => { this.showQtResults = false; }, 200);
    },
    selectQuotation: async function (result) {
      this.showQtResults = false;
      this.qtSearchQuery = result.reference;
      await this.loadQuotation(result.id);
    },

    // ── View mode ───────────────────────────────────────────────────────────
    loadQuotation: async function (id) {
      this.loadingQuotation = true;
      this.loadError = null;
      this.pageMode = 'view';
      this.viewedQuotation = null;
      this.viewedItems = [];
      this.emailHistory = [];
      this.emailSuccess = false;
      this.emailError = null;
      this.emailEditError = null;
      this.newCustomerEmail = '';

      try {
        const result = await getQuotation(id);
        this.viewedQuotation = result.quotation;
        this.viewedItems = result.items || [];
        this.emailHistory = result.emails || [];
        if (result.currency) this.currency = result.currency;
      } catch (e) {
        this.viewedQuotation = null;
        this.loadError = e.status === 404
          ? 'That quotation could not be found.'
          : 'The quotation could not be loaded. ' + (e.message || 'Please try again.');
      } finally {
        this.loadingQuotation = false;
      }
    },
    backToNew: function () {
      this.pageMode = 'new';
      this.viewedQuotation = null;
      this.viewedItems = [];
      this.emailHistory = [];
      this.emailSuccess = false;
      this.emailError = null;
      this.loadError = null;
      // The draft (items, customer, clone source) is kept on purpose.
    },

    // ── Add a missing customer email in view mode ──────────────────────────
    saveCustomerEmail: async function () {
      const q = this.viewedQuotation;
      if (!q) return;
      const email = this.newCustomerEmail.trim();
      this.emailEditError = null;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        this.emailEditError = 'Enter a valid email address.';
        return;
      }
      this.savingEmail = true;
      try {
        const result = await setQuotationEmail(q.id, email);
        if (this.viewedQuotation && this.viewedQuotation.id === q.id) {
          this.viewedQuotation.customer_email = result.customer_email;
          this.newCustomerEmail = '';
        }
      } catch (e) {
        this.emailEditError = e.message || 'The email address could not be saved.';
      } finally {
        this.savingEmail = false;
      }
    },

    // ── Email ───────────────────────────────────────────────────────────────
    sendQuotation: async function () {
      const q = this.viewedQuotation;
      if (!q || !q.customer_email || this.sendingEmail) return;
      this.sendingEmail = true;
      this.emailError = null;
      this.emailSuccess = false;

      let result;
      try {
        result = await sendQuotationEmail(q.id);
      } catch (e) {
        if (this.viewedQuotation && this.viewedQuotation.id === q.id) {
          this.emailError = e.message || 'The email was not sent. Please try again.';
        }
        this.sendingEmail = false;
        return;
      }

      // The send worked. Only show it on the quotation it was for.
      this.sendingEmail = false;
      if (!this.viewedQuotation || this.viewedQuotation.id !== q.id) return;
      this.emailSuccess = true;
      this.emailSuccessRef = q.reference;
      this.viewedQuotation.last_sent_at = new Date().toISOString();
      this.viewedQuotation.last_sent_to = (result && result.sent_to) || q.customer_email;
      try {
        await this.loadEmailHistory(q.id);
      } catch (e) {
        // History could not be refreshed; the email itself was sent.
      }
    },
    loadEmailHistory: async function (quotation_id) {
      const data = await fetchQuotationEmails(quotation_id);
      if (this.viewedQuotation && this.viewedQuotation.id === quotation_id) {
        this.emailHistory = data || [];
      }
    },

    // ── Clone ───────────────────────────────────────────────────────────────
    cloneQuotation: function () {
      if (!this.viewedQuotation) return;
      if (this.hasDraft && !window.confirm('You have an unsaved quotation in progress. Replace it with a copy of ' + this.viewedQuotation.reference + '?')) {
        return;
      }

      this.customerName  = this.viewedQuotation.customer_name  || '';
      this.customerEmail = this.viewedQuotation.customer_email || '';
      this.QUOTATION_ITEMS = this.viewedItems.map(function (item) {
        const qty = parseFloat(item.quantity);
        const price = qtRoundMoney(item.unit_price);
        return {
          asset_id:           item.asset_id || null,
          item_name:          item.item_name,
          original_item_name: item.original_item_name || item.item_name,
          quantity:   isFinite(qty) ? qty : 1,
          unit_price: price,
          subtotal:   qtRoundMoney((isFinite(qty) ? qty : 1) * price),
        };
      });

      this.isClone = true;
      this.clonedFromReference = this.viewedQuotation.reference;
      this.requestId = qtNewRequestId();

      this.pageMode        = 'new';
      this.viewedQuotation = null;
      this.viewedItems     = [];
      this.emailHistory    = [];
      this.emailSuccess    = false;
      this.emailError      = null;
      this.saveSuccess     = false;
      this.saveError       = null;
      this.savedReference  = null;

      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
  },
});

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { qtRoundMoney, qtValidateItems, qtPriceOf };
}
