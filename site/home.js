// Signed-in members go straight to the app; everyone else (including search engines) sees the page.
(function () {
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && /^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)) { location.replace('/community/'); return; }
    }
  } catch (e) {}
})();

// Get the app: when the phone offers a one-tap install, do it right here. Otherwise the link opens the app page with the steps.
(function () {
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
  document.querySelectorAll('.getapp').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      if (!deferred) return;
      ev.preventDefault();
      var d = deferred; deferred = null;
      d.prompt();
    });
  });
})();
