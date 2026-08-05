// Backend API client — replaces Supabase (_js/integrations/supabase.js).
// Talks to the PHP endpoints under /server on the same host as this site.

const API_BASE = '/server';
const SESSION_KEY = 'pt_session'; // { token, user }

const COMPANY_FALLBACK = {
  company_name:  'Chasing Dreams Events',
  tagline:       'Make Your Parties Pop!',
  description:   'We provide luxury balloon decor for birthdays, bridal and baby showers, gender reveals, corporate events, and more. Serving Westchester County and surrounding areas.',
  about_text:    'Chasing Dreams is a balloon decor specialist based in Ardsley, New York (Westchester County). We use high-quality, 100% biodegradable, natural latex balloons to construct beautiful garlands.',
  address_line1: 'No: 658/1A, Havlock Road',
  city:          'Colombo 6',
  state:         'NY',
  country:       'US',
  phone:         '076 3755 585',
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
  if (session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

async function apiRequest(path, options) {
  options = options || {};
  const stored = getStoredSession();
  const headers = Object.assign({ 'Content-Type': 'application/json' }, options.headers || {});
  if (stored && stored.token) {
    headers['Authorization'] = 'Bearer ' + stored.token;
  }
  const res = await fetch(API_BASE + path, Object.assign({}, options, { headers }));
  const data = await res.json().catch(function () { return null; });
  if (!res.ok) {
    throw new Error((data && data.error) || ('Request failed with status ' + res.status));
  }
  return data;
}

async function fetchCompanyInfo() {
  try {
    const data = await apiRequest('/company.php');
    console.log('[API] Company info loaded');
    return data;
  } catch (e) {
    console.warn('[API] fetchCompanyInfo failed — using fallback.', e.message);
    return COMPANY_FALLBACK;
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

async function signOutSeller() {
  try {
    await apiRequest('/auth.php?action=logout', { method: 'POST' });
  } finally {
    setStoredSession(null);
  }
}

async function getSellerSession() {
  const stored = getStoredSession();
  if (!stored || !stored.token) return null;

  try {
    const data = await apiRequest('/auth.php?action=session');
    if (!data.user) {
      setStoredSession(null);
      return null;
    }
    return { user: data.user, token: stored.token };
  } catch (e) {
    setStoredSession(null);
    return null;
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

async function sendQuotationEmail(quotationId) {
  return apiRequest('/send_quotation.php', {
    method: 'POST',
    body: JSON.stringify({ quotation_id: quotationId }),
  });
}
