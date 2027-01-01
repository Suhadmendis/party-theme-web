// Folders excluded from the customer-facing shop UI.
// "My Brand" contains internal branding assets — not for public browsing.
// The Cloudinary folder itself is not modified; this is a UI-only filter.
const SHOP_EXCLUDED_FOLDERS = ['My Brand'];

const SEARCH_DEBOUNCE_MS = 350;

new Vue({
  el: "#app",
  data: {
    folderNames: [],
    selectedFolderName: "",
    currentProducts: [],
    productsByFolder: {}, // cache: folder name -> products already fetched
    SEARCH_QUERY: "",
    searchResults: [],
    isSearching: false,
    pageVisibilityLock: true,
  },
  async created() {
    await this.loadFolders();
  },
  methods: {
    async loadFolders() {
      const allFolders = await fetchFolders();
      // Exclude internal/brand folders from customer-facing navigation
      const publicFolders = allFolders.filter(f => !SHOP_EXCLUDED_FOLDERS.includes(f.name));
      this.folderNames = publicFolders;
      if (publicFolders.length > 0) {
        await this.selectFolder(publicFolders[0].name);
      }
      this.pageVisibilityLock = false;
    },
    async selectFolder(name) {
      this.selectedFolderName = name;

      if (this.isSearching) {
        this.currentProducts = this.searchResults.filter(p => p.asset_folder === name);
        return;
      }

      if (this.productsByFolder[name]) {
        this.currentProducts = this.productsByFolder[name];
        return;
      }

      const products = await fetchProductsByFolder(name);
      this.productsByFolder[name] = products;
      this.currentProducts = products;
    },
    onSearchInput() {
      clearTimeout(this._searchTimer);
      this._searchTimer = setTimeout(() => this.performSearch(), SEARCH_DEBOUNCE_MS);
    },
    async performSearch() {
      const query = this.SEARCH_QUERY.trim();

      if (query === '') {
        this.isSearching = false;
        this.searchResults = [];
        await this.selectFolder(this.selectedFolderName || (this.folderNames[0] && this.folderNames[0].name));
        return;
      }

      this.isSearching = true;
      try {
        this.searchResults = await searchProducts(query, 100);
      } catch (e) {
        this.searchResults = [];
      }

      const folderWithResults = this.folderNames.find(f =>
        this.searchResults.some(p => p.asset_folder === f.name)
      );
      this.selectedFolderName = folderWithResults ? folderWithResults.name : (this.folderNames[0] && this.folderNames[0].name) || "";
      this.currentProducts = this.searchResults.filter(p => p.asset_folder === this.selectedFolderName);
    },
    getProductCountByFolder(name) {
      if (this.isSearching) {
        return this.searchResults.filter(p => p.asset_folder === name).length;
      }
      return this.selectedFolderName === name ? this.currentProducts.length : null;
    },
    GoTo(navigate, asset_id) {
      if (navigate === "PRODUCT") {
        window.location.href = `product.html?asset_id=${asset_id}`;
      }
    },
  },
});
