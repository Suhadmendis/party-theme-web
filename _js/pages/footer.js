new Vue({
  el: '#footer-app',
  // Starts empty and fills in once loaded, so fallback details never flash.
  data: {
    company: {},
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
