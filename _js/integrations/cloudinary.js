// Cloudinary access via the PHP proxy (the browser never holds the API secret).
// Catalogue browsing falls back to STATIC_* sample data from static-data.js if
// the proxy is unreachable. Search and single-product lookups never fall back
// to sample data, so demo items cannot be quoted or booked as real ones.

const CLOUDINARY_PROXY = 'server/cloudinary_proxy.php';
const CLOUDINARY_TIMEOUT_MS = 15000;

// Folders with internal files (logos and branding), never shown as products.
const HIDDEN_FOLDERS = ['My Brand'];

function isPublicFolderName(name) {
  return HIDDEN_FOLDERS.indexOf(name) === -1;
}

// Adds Cloudinary resize and format options to an image address, so phones
// get a small WebP or AVIF file instead of the full-size original.
function cloudinaryImageUrl(url, width) {
  if (!url || typeof url !== 'string') return '';
  if (url.indexOf('/image/upload/') === -1) return url;
  var opts = 'f_auto,q_auto' + (width ? ',c_limit,w_' + Math.round(width) : '');
  return url.replace('/image/upload/', '/image/upload/' + opts + '/');
}

function _normalizeResource(r) {
  const meta = r.metadata || {};
  const name = (meta.name || r.display_name || '').trim();
  const url = r.secure_url || r.url || '';
  return {
    asset_id: r.asset_id,
    asset_folder: r.asset_folder,
    name: name,
    description: meta.description || '',
    url: url,
    secure_url: url,
    thumb_url: cloudinaryImageUrl(url, 600),
    large_url: cloudinaryImageUrl(url, 1400),
    metadata: {
      name: name,
      description: meta.description || '',
      amount: meta.amount || ''
    },
    last_updated: { update_at: r.last_updated || r.created_at || '' },
    created_at: r.created_at || ''
  };
}

// GET from the proxy. Throws unless the reply is a JSON object.
async function _proxyGet(query, options) {
  const headers = {};
  if (options && options.auth && typeof getStoredSession === 'function') {
    const session = getStoredSession();
    if (session && session.token) headers['Authorization'] = 'Bearer ' + session.token;
  }
  const res = await axios.get(CLOUDINARY_PROXY + query, { headers: headers, timeout: CLOUDINARY_TIMEOUT_MS });
  if (!res || !res.data || typeof res.data !== 'object') {
    throw new Error('Unexpected reply from the catalogue');
  }
  return res.data;
}

// Public folders only, unless includeHidden is set (seller admin page).
async function fetchFolders(options) {
  const includeHidden = !!(options && options.includeHidden);
  let folders;
  try {
    const data = await _proxyGet('?action=folders');
    folders = data.folders || [];
  } catch (e) {
    console.warn('[Cloudinary] fetchFolders failed, using sample data.', e.message);
    folders = STATIC_FOLDERS;
  }
  return includeHidden ? folders : folders.filter(function (f) { return isPublicFolderName(f.name); });
}

// Loads folders one at a time until `limit` products are found. One failing
// folder is skipped instead of replacing everything with sample data.
async function fetchFirstProducts(folders, limit) {
  const products = [];
  let anyLoaded = false;
  for (const f of folders) {
    if (products.length >= limit) break;
    try {
      const data = await _proxyGet('?action=products&folder=' + encodeURIComponent(f.name));
      anyLoaded = true;
      (data.resources || []).forEach(function (r) { products.push(_normalizeResource(r)); });
    } catch (e) {
      console.warn('[Cloudinary] Folder could not be loaded:', f.name, e.message);
    }
  }
  if (!anyLoaded) return STATIC_PRODUCTS.filter(function (p) { return isPublicFolderName(p.asset_folder); }).slice(0, limit);
  return products.slice(0, limit);
}

async function fetchProductsByFolder(folderName) {
  try {
    const data = await _proxyGet('?action=products&folder=' + encodeURIComponent(folderName));
    return (data.resources || []).map(_normalizeResource);
  } catch (e) {
    console.warn('[Cloudinary] fetchProductsByFolder failed, using sample data.', e.message);
    const sample = STATIC_PRODUCTS.filter(function (p) { return p.asset_folder === folderName; });
    sample.isFallback = true; // callers should not keep this in a cache
    return sample;
  }
}

// Returns the product, or null when it does not exist or cannot be loaded.
async function fetchProductById(assetId) {
  try {
    const data = await _proxyGet('?action=product&asset_id=' + encodeURIComponent(assetId));
    const resources = data.resources || [];
    if (resources.length > 0) return _normalizeResource(resources[0]);
  } catch (e) {
    console.warn('[Cloudinary] fetchProductById failed.', e.message);
  }
  const match = STATIC_PRODUCTS.find(function (p) { return p.asset_id === assetId; });
  return match ? Object.assign({}, match) : null;
}

// Raw Cloudinary resources for the seller-only folder structure page.
async function fetchFolderAssetsRaw(folderName) {
  const data = await _proxyGet('?action=raw_assets&folder=' + encodeURIComponent(folderName), { auth: true });
  return data.resources || [];
}

// Searches product names and descriptions. Throws on failure so the page can
// say the search failed; it never returns sample products.
async function searchProducts(query, limit) {
  const max = limit || 10;
  const data = await _proxyGet('?action=search&query=' + encodeURIComponent(query) + '&limit=' + max);
  return (data.resources || [])
    .map(_normalizeResource)
    .filter(function (p) { return isPublicFolderName(p.asset_folder); });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { cloudinaryImageUrl, isPublicFolderName, _normalizeResource, fetchFirstProducts, fetchProductById, searchProducts, fetchFolders };
}
