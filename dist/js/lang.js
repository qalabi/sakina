/* سكينة — طبقة اللغات: تقرأ ?lang، تحوّل نصوص الواجهة من كتالوج js/sk-cat.js،
   وتضيف قائمة اللغات. النصوص اللي مش في الكتالوج (أسماء منتجات وأسعار) تفضل زي ما هي. */
(function () {
  'use strict';
  var LANGS = window.SK_LANGS || ['ar', 'en'];
  var NAMES = {ar:'العربية', en:'English', fr:'Français', es:'Español', de:'Deutsch', pt:'Português',
               ru:'Русский', zh:'中文', hi:'हिन्दी', id:'Bahasa Indonesia', tr:'Türkçe', ur:'اردو'};
  var RTL = {ar:1, ur:1};
  var q = null;
  try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  var stored = null;
  try { stored = localStorage.getItem('sk-lang'); } catch (e) {}
  /* المسار بيحكم: /fr/ يعني فرنسي، و?lang= بقى تحويل بيتعمل قبل الرسم */
  var pathLang = null;
  try {
    var mm = /^\/([a-z]{2})(\/|$)/.exec(location.pathname);
    if (mm && mm[1] !== 'ar' && LANGS.indexOf(mm[1]) > -1) pathLang = mm[1];
  } catch (e) {}
  var lang = pathLang || q || stored || 'ar';
  if (LANGS.indexOf(lang) < 0) lang = 'ar';
  if (q) { try { localStorage.setItem('sk-lang', lang); } catch (e) {} }
  window.SK_LANG = lang;
  window.SK_T = function (ar) {
    var c = window.SK_CAT && window.SK_CAT[lang];
    return (c && c[ar]) || ar;
  };
  function setDir() {
    document.documentElement.lang = lang;
    document.documentElement.dir = RTL[lang] ? 'rtl' : 'ltr';
  }
  var SKIP = {SCRIPT:1, STYLE:1, NOSCRIPT:1, TEMPLATE:1, OPTION:1, TEXTAREA:1};
  var store = new Map();
  function apply() {
    setDir();
    if (lang === 'ar') return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode: function (n) {
      var p = n.parentNode && n.parentNode.nodeName;
      if (SKIP[p]) return NodeFilter.FILTER_REJECT;
      return n.nodeValue && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }});
    while (w.nextNode()) {
      var n = w.currentNode;
      if (!store.has(n)) store.set(n, n.nodeValue);
      var o = store.get(n);
      var k = o.replace(/\s+/g, ' ').trim();
      if (!k) continue;
      var v = window.SK_T(k);
      if (v === k) { if (n.nodeValue !== o) n.nodeValue = o; continue; }
      var lead = o.match(/^\s*/)[0], trail = o.match(/\s*$/)[0];
      n.nodeValue = lead + v + trail;
    }
    ['placeholder', 'aria-label', 'title', 'alt'].forEach(function (a) {
      var els = document.querySelectorAll('[' + a + ']');
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (!el.__sk) el.__sk = {};
        if (!(a in el.__sk)) el.__sk[a] = el.getAttribute(a);
        var o = el.__sk[a];
        if (!o) continue;
        var kk = o.replace(/\s+/g, ' ').trim();
        var v = window.SK_T(kk);
        el.setAttribute(a, v === kk ? o : v);
      }
    });
    var titles = window.SK_CAT && window.SK_CAT.titles && window.SK_CAT.titles[lang];
    if (titles && titles[document.title]) document.title = titles[document.title];
  }
  function buildSwitch() {
    if (document.getElementById('sk-lang')) return;
    var host = document.querySelector('.topbar') || document.querySelector('.wrap.bar') || document.querySelector('header') || document.body;
    if (!host) return;
    var sel = document.createElement('select');
    sel.id = 'sk-lang';
    sel.setAttribute('aria-label', 'اللغة / Language');
    sel.style.cssText = 'font:inherit;font-size:14px;padding:4px 8px;border:1px solid rgba(0,0,0,.15);border-radius:8px;background:transparent;color:inherit;max-width:150px;margin-inline-start:8px';
    LANGS.forEach(function (l) {
      var o = document.createElement('option');
      o.value = l;
      o.textContent = NAMES[l] || l;
      if (l === lang) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', function () {
      /* تبديل اللغة = مسار تاني، مش باراميتر */
      var M = {}; LANGS.forEach(function (l) { M[l] = (l === 'ar') ? '/' : '/' + l + '/'; });
      var rest = location.pathname.replace(/^\/[a-z]{2}(\/|$)/, '/');
      if (!rest) rest = '/';
      var u = M[sel.value] + rest.replace(/^\//, '');
      var s = location.search.replace(/([?&])lang=[^&]*/, '').replace(/^[?&]/, '');
      location.href = u + (s ? '?' + s : '') + location.hash;
    });
    host.appendChild(sel);
  }
  function boot() {
    setDir();
    buildSwitch();
    apply();
    [60, 300, 900, 2000].forEach(function (t) { setTimeout(apply, t); });
    if (window.MutationObserver) {
      new MutationObserver(function () { apply(); }).observe(document.body, {childList: true, subtree: true});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
