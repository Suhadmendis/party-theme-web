new Vue({
  el: "#app",
  data: {
    offer_title: "Featured Decor",
    fetchedData: [],
    faqItems: [
      {
        id: 1,
        question: "What areas do you serve for balloon decor and party rentals?",
        answer: "We are based in Havelock Town, Colombo and serve Colombo and surrounding areas. Contact us to confirm availability for your specific location.",
        open: true
      },
      {
        id: 2,
        question: "What types of events do you provide decor for?",
        answer: "We provide balloon decor and party rentals for birthdays, bridal showers, baby showers, gender reveals, weddings, corporate events, and more.",
        open: false
      },
      {
        id: 3,
        question: "How do I book a balloon arch or event decor package?",
        answer: "Browse our <a href=\"shop.html\">Shop</a> or <a href=\"packages.html\">Packages</a> page, select the items you want, and contact us on WhatsApp to confirm your booking.",
        open: false
      }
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
