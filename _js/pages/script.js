// Shop page: category tabs, product grid and search.
// Brand folders are hidden by fetchFolders() in _js/integrations/cloudinary.js.

const SEARCH_DEBOUNCE_MS = 350;
const SHOP_SEARCH_LIMIT = 100;

if (typeof Vue !== 'undefined' && typeof document !== 'undefined' && document.getElementById('app')) new Vue({
  el: "#app",
  data: {
    folderNames: [],
    selectedFolderName: "",
    currentProducts: [],
    productsByFolder: {}, // folder name -> products already loaded
    SEARCH_QUERY: "",
    searchResults: [],
    isSearching: false,
    searchFailed: false,
    missingItem: false,
    loadingProducts: false,
    pageVisibilityLock: true,
  },
  async created() {
    this._pending = {}; // folder name -> request in progress
    const params = new URLSearchParams(window.location.search);
    this.missingItem = params.get('missing') === '1';
    const q = params.get('q');
    if (q) this.SEARCH_QUERY = q;
    await this.loadFolders();
    if (this.SEARCH_QUERY.trim()) await this.performSearch();
  },
  computed: {
    // Categories known to be empty are not offered.
    visibleFolders() {
      return this.folderNames.filter(f => {
        const loaded = this.productsByFolder[f.name];
        return !loaded || loaded.length > 0;
      });
    },
    statusMessage() {
      if (this.loadingProducts) return 'Loading products…';
      if (this.isSearching && this.searchFailed) return 'Search is not available right now. Please try again shortly.';
      if (this.isSearching && !this.searchResults.length) return 'No products match "' + this.SEARCH_QUERY.trim() + '".';
      if (!this.currentProducts.length && this.selectedFolderName) return 'No products in this category yet.';
      return '';
    },
  },
  methods: {
    async loadFolders() {
      this.folderNames = await fetchFolders();
      if (this.folderNames.length > 0 && !this.SEARCH_QUERY.trim()) {
        await this.selectFolder(this.folderNames[0].name);
      }
      this.pageVisibilityLock = false;
      this.loadRemainingFolders();
    },
    // Loads the other categories quietly, so every tab shows its count.
    async loadRemainingFolders() {
      for (const f of this.folderNames) await this.loadFolderProducts(f.name);
    },
    // One request per folder at a time; later calls share it.
    loadFolderProducts(name) {
      if (this.productsByFolder[name]) return Promise.resolve(this.productsByFolder[name]);
      if (!this._pending[name]) {
        this._pending[name] = fetchProductsByFolder(name).then((products) => {
          delete this._pending[name];
          // Sample data shown after a failure is not cached, so the next visit retries.
          if (!products.isFallback) this.$set(this.productsByFolder, name, products);
          return products;
        });
      }
      return this._pending[name];
    },
    // A tab the visitor clicked (selectFolder also runs on its own).
    chooseCategory(name) {
      if (typeof trackEvent === 'function') trackEvent('select_category', { category: name });
      return this.selectFolder(name);
    },
    async selectFolder(name) {
      if (!name) return;
      this.selectedFolderName = name;

      if (this.isSearching) {
        this.currentProducts = this.searchResults.filter(p => p.asset_folder === name);
        return;
      }

      if (this.productsByFolder[name]) {
        this.currentProducts = this.productsByFolder[name];
        return;
      }

      // Clear the grid so old products are not shown under the new tab.
      this.currentProducts = [];
      this.loadingProducts = true;
      const products = await this.loadFolderProducts(name);
      // Ignore the reply if the visitor has moved to another tab or a search.
      if (this.selectedFolderName !== name || this.isSearching) return;
      this.loadingProducts = false;
      this.currentProducts = products;
    },
    onSearchInput() {
      clearTimeout(this._searchTimer);
      this._searchTimer = setTimeout(() => this.performSearch(), SEARCH_DEBOUNCE_MS);
    },
    submitSearch() {
      clearTimeout(this._searchTimer);
      this.performSearch();
    },
    async performSearch() {
      const query = this.SEARCH_QUERY.trim();
      const requestNo = (this._searchNo || 0) + 1;
      this._searchNo = requestNo;

      if (query === '') {
        this.isSearching = false;
        this.searchFailed = false;
        this.searchResults = [];
        this.loadingProducts = false;
        await this.selectFolder(this.selectedFolderName || (this.folderNames[0] && this.folderNames[0].name));
        return;
      }

      this.isSearching = true;
      this.loadingProducts = true;
      let results = [];
      let failed = false;
      try {
        results = await searchProducts(query, SHOP_SEARCH_LIMIT);
      } catch (e) {
        failed = true;
      }
      // A slower, older reply must not overwrite a newer search.
      if (requestNo !== this._searchNo) return;
      this.loadingProducts = false;
      this.searchFailed = failed;
      this.searchResults = results;
      // Wait until typing has stopped, so half-typed words are not counted.
      clearTimeout(this._trackTimer);
      if (!failed) {
        this._trackTimer = setTimeout(() => {
          if (typeof trackEvent === 'function') trackEvent('search', { search_term: query, results: results.length });
        }, 1500);
      }

      const folderWithResults = this.folderNames.find(f =>
        results.some(p => p.asset_folder === f.name)
      );
      this.selectedFolderName = folderWithResults ? folderWithResults.name : (this.folderNames[0] && this.folderNames[0].name) || "";
      this.currentProducts = results.filter(p => p.asset_folder === this.selectedFolderName);
    },
    getProductCountByFolder(name) {
      if (this.isSearching) {
        return this.searchResults.filter(p => p.asset_folder === name).length;
      }
      return this.productsByFolder[name] ? this.productsByFolder[name].length : null;
    },
    productUrl(asset_id) {
      return 'product.html?asset_id=' + encodeURIComponent(asset_id);
    },
    productTitle(product) {
      return product.name || (product.asset_folder || 'Party decor').replace(/_/g, ' ');
    },
    shortDescription(product) {
      const d = (product.metadata && product.metadata.description) || product.description || '';
      return d.length > 40 ? d.substring(0, 40) + '…' : d;
    },
  },
});
