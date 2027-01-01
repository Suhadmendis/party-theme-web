// Backend API client. Talks to the PHP endpoints in server/ on the same site.
// Paths are relative, so the site also works from a subfolder.

const API_BASE = 'server';
const API_TIMEOUT_MS = 15000;
const SESSION_KEY = 'pt_session'; // { token, user }

// Shown only when the company details cannot be loaded from the server.
// It holds no street address or phone, so nothing wrong is ever shown.
const COMPANY_FALLBACK = {
  company_name:  'Chasing Dreams Events',
  tagline:       'Make Your Parties Pop!',
  description:   'We provide luxury balloon decor for birthdays, bridal and baby showers, gender reveals, corporate events, and more. Serving Westchester County and surrounding areas.',
  about_text:    'Chasing Dreams is a balloon decor specialist based in Ardsley, New York (Westchester County). We use high-quality, 100% biodegradable, natural latex balloons to construct beautiful garlands.',
  address_line1: null,
  city:          'Ardsley',
  state:         'NY',
  country:       'US',
  phone:         null,
  email:         null,
  website:       'https://partytheme.lk',
  service_area:  'Westchester County, NY and surrounding areas',
  logo_url:      'images/logo_result.webp'
};

function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setStoredSession(session) {
  try {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  } catch (e) { /* storage blocked: nothing to do */ }
}

// An error that carries the HTTP status (0 = network problem or timeout).
function ApiError(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function apiRequest(path, options) {
  options = options || {};
  const stored = getStoredSession();
  const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
  if (stored && stored.token) {
    headers['Authorization'] = 'Bearer ' + stored.token;
  }
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(function () { controller.abort(); }, API_TIMEOUT_MS) : null;

  let res;
  try {
    res = await fetch(API_BASE + path, Object.assign({}, options, { headers: headers, signal: controller ? controller.signal : undefined }));
  } catch (e) {
    throw ApiError('Could not reach the server. Check your connection and try again.', 0);
  } finally {
    if (timer) clearTimeout(timer);
  }

  const data = await res.json().catch(function () { return undefined; });
  if (!res.ok) {
    throw ApiError((data && data.error) || ('Request failed with status ' + res.status), res.status);
  }
  if (data === undefined || data === null || typeof data !== 'object') {
    throw ApiError('The server sent an unexpected reply.', res.status);
  }
  return data;
}

async function fetchCompanyInfo() {
  try {
    const data = await apiRequest('/company.php');
    return Object.assign({}, COMPANY_FALLBACK, data);
  } catch (e) {
    console.warn('[API] Company details could not be loaded, using fallback.', e.message);
    return Object.assign({}, COMPANY_FALLBACK);
  }
}

// ── Auth ─────────────────────────────────────────────────────────────────
async function signInSeller(email, password) {
  const data = await apiRequest('/auth.php?action=login', {
    method: 'POST',
    body: JSON.stringify({ email: email, password: password }),
  });
  setStoredSession({ token: data.token, user: data.user });
  return data;
}

// Always clears the local session. Returns true if the server also ended it,
// false if it could not be reached (the caller tells the seller).
async function signOutSeller() {
  try {
    await apiRequest('/auth.php?action=logout', { method: 'POST' });
    return true;
  } catch (e) {
    return false;
  } finally {
    setStoredSession(null);
  }
}

// Returns { user, token } or null. Only a real "not logged in" answer ends
// the session; a network problem or server error keeps the stored session.
async function getSellerSession() {
  const stored = getStoredSession();
  if (!stored || !stored.token) return null;

  try {
    const data = await apiRequest('/auth.php?action=session');
    if (!data.user) {
      setStoredSession(null);
      return null;
    }
    setStoredSession({ token: stored.token, user: data.user });
    return { user: data.user, token: stored.token };
  } catch (e) {
    if (e.status === 401 || e.status === 403) {
      setStoredSession(null);
      return null;
    }
    return stored.user ? { user: stored.user, token: stored.token, offline: true } : null;
  }
}

// ── Quotations ───────────────────────────────────────────────────────────
async function createQuotation(payload) {
  return apiRequest('/quotations.php?action=create', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

async function getQuotation(id) {
  return apiRequest('/quotations.php?action=get&id=' + encodeURIComponent(id));
}

async function searchQuotations(query) {
  return apiRequest('/quotations.php?action=search&q=' + encodeURIComponent(query));
}

async function fetchQuotationEmails(quotationId) {
  return apiRequest('/quotations.php?action=emails&quotation_id=' + encodeURIComponent(quotationId));
}

async function setQuotationEmail(quotationId, email) {
  return apiRequest('/quotations.php?action=set_email', {
    method: 'POST',
    body: JSON.stringify({ id: quotationId, customer_email: email }),
  });
}

async function sendQuotationEmail(quotationId) {
  return apiRequest('/send_quotation.php', {
    method: 'POST',
    body: JSON.stringify({ quotation_id: quotationId }),
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { apiRequest, getSellerSession, signOutSeller, fetchCompanyInfo, COMPANY_FALLBACK };
}
