new Vue({
  el: '#footer-app',
  // Starts with the same details the page's HTML shows, then takes the
  // saved ones once loaded. The HTML has real text, so nothing flashes.
  data: {
    company: Object.assign({}, typeof COMPANY_FALLBACK !== 'undefined' ? COMPANY_FALLBACK : {}),
    loaded: false
  },
  async created() {
    this.company = await fetchCompanyInfo();
    this.loaded = true;
  },
  computed: {
    displayAddress() {
      const c = this.company;
      if (!c) return '';
      return [c.address_line1, c.city, c.state].filter(Boolean).join(', ');
    }
  }
});
