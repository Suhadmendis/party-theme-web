// Only pages of this site may be used as the after-login target, so a crafted
// ?redirect= link cannot send the seller elsewhere or run script.
function safeRedirectTarget(raw) {
  var fallback = 'index.html';
  if (typeof raw !== 'string') return fallback;
  var value = raw.trim();
  // A page name such as quotation.html, optionally with a query or hash.
  if (/^[A-Za-z0-9_-]+(\.html)?([?#][^\s\\]*)?$/.test(value)) return value;
  return fallback;
}

if (typeof Vue !== 'undefined' && document.getElementById('seller-login-app')) new Vue({
  el: '#seller-login-app',
  data: {
    email: '',
    password: '',
    loading: false,
    error: null
  },
  async created() {
    // Already logged in — redirect away from login page
    const session = await getSellerSession();
    if (session) {
      window.location.href = this.redirectTarget();
    }
  },
  methods: {
    redirectTarget() {
      var params = new URLSearchParams(window.location.search);
      return safeRedirectTarget(params.get('redirect'));
    },
    async login() {
      this.error = null;
      if (!this.email || !this.password) {
        this.error = 'Please enter your email and password.';
        return;
      }
      this.loading = true;
      try {
        await signInSeller(this.email.trim(), this.password);
        window.location.href = this.redirectTarget();
      } catch (e) {
        if (e.status === 401) {
          this.error = 'Invalid email or password. Please try again.';
        } else if (e.status === 403) {
          this.error = 'This account is inactive. Please contact the business owner.';
        } else if (e.status === 429) {
          this.error = e.message;
        } else if (e.status === 0) {
          this.error = 'Could not reach the server. Check your connection and try again.';
        } else {
          this.error = 'Login failed. Please try again later.';
        }
      } finally {
        this.loading = false;
      }
    }
  }
});
