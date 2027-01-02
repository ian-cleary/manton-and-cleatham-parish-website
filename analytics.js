// Cloudflare Web Analytics, with a private opt-out for the site editor.
// Visit any page with ?analytics=off once per browser to stop this browser
// being counted. Visit with ?analytics=on to count it again.
// No cookies. The flag lives in this browser's local storage only.
(function () {
  var KEY = 'parish-analytics-off';
  try {
    var setting = new URLSearchParams(window.location.search).get('analytics');
    if (setting === 'off') localStorage.setItem(KEY, '1');
    if (setting === 'on') localStorage.removeItem(KEY);
    if (localStorage.getItem(KEY) === '1') return;
  } catch (e) { /* storage unavailable: count the visit as normal */ }
  var s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon', '{"token": "aec74083454045c794a800193ac3af6a"}');
  document.body.appendChild(s);
})();
