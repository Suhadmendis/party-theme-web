new Vue({
  el: "#app",
  data: {
    offer_title: "Featured Decor",
    fetchedData: [],
    // The questions and answers are written out in index.html (and match the
    // FAQPage data there); Vue only opens and closes them.
    faqItems: [
      { id: 1, open: true },
      { id: 2, open: false },
      { id: 3, open: false }
    ]
  },
  created() {
    this.fetchCloudinaryData();
  },
  methods: {
    toggleFaq(id) {
      this.faqItems.forEach(item => {
        if (item.id === id) item.open = !item.open;
        else item.open = false;
      });
    },
    async fetchCloudinaryData() {
      const folders = await fetchFolders();
      this.fetchedData = await fetchFirstProducts(folders, 6);
    },
    productUrl(asset_id) {
      return 'product.html?asset_id=' + encodeURIComponent(asset_id);
    },
    shortDescription(product) {
      const d = (product.metadata && product.metadata.description) || product.description || '';
      return d.length > 60 ? d.substring(0, 60) + '…' : d;
    }
  }
});
