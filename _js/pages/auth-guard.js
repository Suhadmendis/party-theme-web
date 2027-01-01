// Runs on every page. Checks seller session and updates the UI accordingly.
(async function () {
  const session = await getSellerSession();
  const isLoggedIn = !!session;

  // Redirect unauthenticated users to home on protected pages
  var rawPage = window.location.pathname.split('/').pop() || 'index.html';
  var currentPage = rawPage.indexOf('.') === -1 ? rawPage + '.html' : rawPage;
  var PROTECTED = ['quotation.html', 'cloudinary-structure.html'];
  if (PROTECTED.indexOf(currentPage) !== -1 && !isLoggedIn) {
    window.location.href = 'index.html';
    return;
  }

  // Show or hide seller-only nav items based on login state
  var NAV_PROTECTED = ['quotation.html', 'cloudinary-structure.html'];
  document.querySelectorAll('.navbar-nav .nav-item').forEach(function (item) {
    var link = item.querySelector('a.nav-link');
    if (!link) return;
    var href = link.getAttribute('href') || '';
    var hrefPage = href.split('/').pop() || '';
    var hrefNorm = hrefPage.indexOf('.') === -1 ? hrefPage + '.html' : hrefPage;
    if (NAV_PROTECTED.indexOf(hrefNorm) !== -1) {
      item.style.display = isLoggedIn ? '' : 'none';
    }
  });

  // Show access banner on protected pages
  var banner = document.getElementById('auth-banner');
  if (banner) {
    if (isLoggedIn) {
      banner.innerHTML = '<div class="auth-banner auth-banner-success"><i class="fa-solid fa-circle-check"></i> You are logged in and allowed to access this page.</div>';
    } else {
      banner.innerHTML = '<div class="auth-banner auth-banner-warning"><i class="fa-solid fa-triangle-exclamation"></i> You are not logged in. Some features on this page may be restricted.</div>';
    }
  }

  // Inject seller name + logout button when logged in
  if (isLoggedIn) {
    var sellerName = session.user.name || session.user.email;

    var navbarCollapse = document.querySelector('.navbar-collapse');
    if (navbarCollapse) {
      var info = document.createElement('div');
      info.id = 'seller-nav-info';
      // Build with textContent so a seller name can never add markup to the page.
      var nameSpan = document.createElement('span');
      nameSpan.className = 'seller-nav-name';
      var icon = document.createElement('i');
      icon.className = 'fa-solid fa-circle-user';
      icon.setAttribute('aria-hidden', 'true');
      nameSpan.appendChild(icon);
      nameSpan.appendChild(document.createTextNode(' ' + sellerName));
      var logoutBtn = document.createElement('button');
      logoutBtn.type = 'button';
      logoutBtn.className = 'seller-nav-logout';
      logoutBtn.id = 'seller-logout-btn';
      logoutBtn.textContent = 'Logout';
      info.appendChild(nameSpan);
      info.appendChild(logoutBtn);
      navbarCollapse.appendChild(info);

      document.getElementById('seller-logout-btn').addEventListener('click', async function () {
        logoutBtn.disabled = true;
        logoutBtn.textContent = 'Logging out…';
        var serverEnded = await signOutSeller();
        if (!serverEnded) {
          // This browser is logged out either way; say that the server did not confirm.
          alert('You are logged out on this device, but the server could not be reached to end the session. If this is a shared computer, log in and out again later.');
        }
        window.location.href = 'index.html';
      });
    }
  }
})();
