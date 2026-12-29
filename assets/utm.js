(function () {
  var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'msclkid'];
  var STORE_KEY = 't1s_attribution_v1';

  function readStore() {
    try {
      var raw = sessionStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function writeStore(obj) {
    try {
      sessionStorage.setItem(STORE_KEY, JSON.stringify(obj));
    } catch (_) {}
  }

  function capture() {
    var saved = readStore();
    var params = new URLSearchParams(window.location.search || '');
    var changed = false;
    for (var i = 0; i < KEYS.length; i++) {
      var k = KEYS[i];
      var val = (params.get(k) || '').trim();
      if (val && val.length <= 200) {
        saved[k] = val;
        changed = true;
      }
    }
    if (!saved.landing_page) {
      saved.landing_page = (window.location.pathname || '/').slice(0, 200);
      changed = true;
    }
    if (!saved.referrer && document.referrer) {
      try {
        var refUrl = new URL(document.referrer);
        if (refUrl.origin !== window.location.origin) {
          saved.referrer = (refUrl.origin + refUrl.pathname).slice(0, 240);
          changed = true;
        }
      } catch (_) {}
    }
    if (changed) writeStore(saved);
    return saved;
  }

  var initial = capture();

  window.t1sAttribution = function () {
    var data = readStore();
    var out = {};
    for (var k in initial) {
      if (Object.prototype.hasOwnProperty.call(initial, k) && initial[k]) out[k] = initial[k];
    }
    for (var s in data) {
      if (Object.prototype.hasOwnProperty.call(data, s) && data[s]) out[s] = data[s];
    }
    out.source_page = (window.location.pathname || '/').slice(0, 200);
    return out;
  };

  window.t1sAttributionTag = function () {
    var a = window.t1sAttribution();
    var parts = [];
    if (a.utm_source) parts.push('src=' + a.utm_source);
    if (a.utm_medium) parts.push('med=' + a.utm_medium);
    if (a.utm_campaign) parts.push('cmp=' + a.utm_campaign);
    if (a.utm_term) parts.push('term=' + a.utm_term);
    if (a.utm_content) parts.push('cnt=' + a.utm_content);
    if (a.gclid) parts.push('gclid=1');
    if (a.fbclid) parts.push('fbclid=1');
    if (a.msclkid) parts.push('msclkid=1');
    if (a.referrer) parts.push('ref=' + a.referrer);
    if (a.landing_page && a.landing_page !== a.source_page) parts.push('lp=' + a.landing_page);
    parts.push('page=' + a.source_page);
    return '[' + parts.join(' | ') + ']';
  };
})();
