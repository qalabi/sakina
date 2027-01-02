/* سكينة — السلة والدفع (نموذج تصميم).
   السلة بتتحفظ في المتصفح، والأسعار دولار، والتحويل لعملة الزائر للعرض بس.
   الدفع مغلق ورا SAKINA_FLAGS.paymentsLive. */
(function () {
  'use strict';
  var F = window.SAKINA_FLAGS || { paymentsLive: false, paypalClientId: '', baseCurrency: 'USD' };
  var EN = document.documentElement.lang === 'en';
  function T(ar, en) { return EN ? en : ar; }
  /* data.js بيعرّف PRODUCTS كـ const — ليس على window، فبنقراه من النطاق العام */
  function allProducts() {
    try { if (typeof PRODUCTS !== 'undefined' && Array.isArray(PRODUCTS)) return PRODUCTS; } catch (e) {}
    return window.PRODUCTS || [];
  }
  var CART_KEY = 'sk-cart';
  var FX_KEY = 'sk-fx-v1';
  var CUR_KEY = 'sk-cur';

  /* ---------- السلة ---------- */
  function readCart() {
    try { var a = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function writeCart(a) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(a)); } catch (e) {}
    paintBadge(); renderCartPage();
  }
  function addToCart(slug, qty) {
    qty = Math.max(1, parseInt(qty || 1, 10));
    var a = readCart(), hit = null;
    for (var i = 0; i < a.length; i++) if (a[i].slug === slug) hit = a[i];
    if (hit) hit.qty = Math.min(99, hit.qty + qty); else a.push({ slug: slug, qty: qty });
    writeCart(a);
  }
  function setQty(slug, n) {
    n = parseInt(n, 10); if (isNaN(n)) n = 1;
    var a = readCart();
    for (var i = 0; i < a.length; i++) if (a[i].slug === slug) a[i].qty = Math.max(1, Math.min(99, n));
    writeCart(a);
  }
  function removeFromCart(slug) { writeCart(readCart().filter(function (x) { return x.slug !== slug; })); }
  function cartLines() {
    var out = [];
    readCart().forEach(function (row) {
      var p = allProducts().filter(function (x) { return x.slug === row.slug; })[0];
      if (p) out.push({ p: p, qty: row.qty, sum: p.price * row.qty });
    });
    return out;
  }
  function subtotal() { return cartLines().reduce(function (s, l) { return s + l.sum; }, 0); }
  function count() { return readCart().reduce(function (s, r) { return s + r.qty; }, 0); }
  function usd(n) { return '$' + Number(n).toFixed(2); }

  /* ---------- عملة الزائر (عرض بس، الأساس دولار) ---------- */
  var CUR = { code: 'USD', rate: 1, at: 0, rates: null };
  var CUR_LIST = ['USD', 'EUR', 'GBP', 'SAR', 'AED', 'QAR', 'KWD', 'BHD', 'OMR', 'JOD', 'CAD', 'AUD', 'TRY', 'MYR', 'SGD', 'INR', 'PKR', 'IDR', 'NGN', 'ZAR', 'JPY', 'CNY', 'BRL', 'MXN'];
  var REGION = { US: 'USD', GB: 'GBP', SA: 'SAR', AE: 'AED', QA: 'QAR', KW: 'KWD', BH: 'BHD', OM: 'OMR', JO: 'JOD', CA: 'CAD', AU: 'AUD', NZ: 'AUD', TR: 'TRY', MY: 'MYR', SG: 'SGD', IN: 'INR', PK: 'PKR', ID: 'IDR', NG: 'NGN', ZA: 'ZAR', JP: 'JPY', CN: 'CNY', BR: 'BRL', MX: 'MXN' };
  var EU = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'];
  function guessCur() {
    try {
      var saved = localStorage.getItem(CUR_KEY); if (saved) return saved;
      var langs = navigator.languages || [navigator.language || ''];
      for (var i = 0; i < langs.length; i++) {
        var m = /[-_]([A-Za-z]{2})\b/.exec(langs[i] || ''); if (!m) continue;
        var cc = m[1].toUpperCase();
        if (EU.indexOf(cc) > -1) return 'EUR';
        if (REGION[cc]) return REGION[cc];
      }
    } catch (e) {}
    return 'USD';
  }
  function loadFx(cb) {
    try {
      var c = JSON.parse(localStorage.getItem(FX_KEY) || 'null');
      if (c && c.rates && (Date.now() - c.at) < 6 * 3600 * 1000) { CUR.rates = c.rates; CUR.at = c.at; cb(); }
    } catch (e) {}
    fetch('https://open.er-api.com/v6/latest/USD').then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.result === 'success' && d.rates) {
        CUR.rates = d.rates; CUR.at = Date.now();
        try { localStorage.setItem(FX_KEY, JSON.stringify({ rates: d.rates, at: CUR.at })); } catch (e) {}
        cb();
      }
    }).catch(function () {});
  }
  function rate() { return (CUR.rates && CUR.rates[CUR.code]) || 1; }
  function conv(n) {
    if (!CUR.rates || CUR.code === 'USD') return '';
    var v = n * rate();
    var digits = v >= 100 ? 0 : 2;
    try { return new Intl.NumberFormat(EN ? 'en' : 'ar', { style: 'currency', currency: CUR.code, maximumFractionDigits: digits }).format(v); }
    catch (e) { return CUR.code + ' ' + v.toFixed(digits); }
  }
  function convHTML(n) {
    var c = conv(n);
    return c ? '<span class="sk-conv" data-conv="' + n + '">' + c + '</span>' : '';
  }

  /* ---------- واجهة: شارة السلة ---------- */
  function paintBadge() {
    var n = count();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = n ? String(n) : '';
      el.hidden = !n;
    });
  }
  function cartLink() {
    var a = document.createElement('a');
    a.className = 'sk-cart-btn';
    a.href = 'cart.html';
    a.setAttribute('aria-label', T('السلة', 'Cart'));
    a.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 5h2l2.2 10.2a2 2 0 0 0 2 1.6h7.2a2 2 0 0 0 2-1.6L21 8H7"/><circle cx="10.5" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>' +
      '<span>' + T('السلة', 'Cart') + '</span><b data-cart-count hidden></b>';
    return a;
  }
  function mountCartButton() {
    if (document.querySelector('.sk-cart-btn')) return;
    var host = document.querySelector('.topbar') || document.querySelector('.bar') || document.querySelector('header');
    if (!host) return;
    var btn = cartLink();
    if (host.classList.contains('topbar')) host.appendChild(btn); else host.appendChild(btn);
  }

  /* ---------- واجهة: زرار أضف للسلة ---------- */
  function decorateCards() {
    document.querySelectorAll('.prow-dense').forEach(function (card) {
      if (card.dataset.skDone) return;
      var link = card.querySelector('a[href*="product.html?p="]');
      if (!link) return;
      var slug = (link.getAttribute('href').split('p=')[1] || '').split('&')[0];
      if (!slug) return;
      var act = card.querySelector('.pact');
      if (!act) return;
      card.dataset.skDone = '1';
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'sk-add'; b.setAttribute('data-add', slug);
      b.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' + T('أضف', 'Add');
      act.appendChild(b);
    });
  }
  function decorateProduct() {
    var host = document.getElementById('product');
    if (!host || host.dataset.skDone) return;
    var m = /[?&]p=([^&]+)/.exec(location.search);
    if (!m) return;
    var slug = decodeURIComponent(m[1]);
    var p = allProducts().filter(function (x) { return x.slug === slug; })[0];
    if (!p) return;
    host.dataset.skDone = '1';
    var box = document.createElement('div');
    box.className = 'sk-buy';
    box.innerHTML =
      '<div class="sk-qty"><button type="button" data-step="-1" aria-label="' + T('أقل', 'Less') + '">−</button>' +
      '<input type="number" min="1" max="99" value="1" aria-label="' + T('الكمية', 'Quantity') + '">' +
      '<button type="button" data-step="1" aria-label="' + T('أكثر', 'More') + '">+</button></div>' +
      '<button type="button" class="sk-addbig" data-add="' + slug + '">' + T('أضف للسلة', 'Add to cart') + '</button>' +
      '<p class="sk-demo">' + T('السلة جزء من نموذج التصميم — ليست طلبًا حقيقيًا، ولا دفع.', 'The cart is part of the design demo — not a real order, and no payment.') + '</p>';
    var price = host.querySelector('.pp, .price, [data-price]');
    (price && price.parentNode ? price.parentNode : host).appendChild(box);
    var inp = box.querySelector('input');
    box.addEventListener('click', function (e) {
      var s = e.target.closest('[data-step]');
      if (s) { inp.value = Math.max(1, Math.min(99, (parseInt(inp.value, 10) || 1) + parseInt(s.getAttribute('data-step'), 10))); }
    });
    box.dataset.qtyRef = '1';
  }
  function qtyFor(slug) {
    var inp = document.querySelector('.sk-buy input');
    return inp ? (parseInt(inp.value, 10) || 1) : 1;
  }

  /* ---------- صفحة السلة ---------- */
  function renderCartPage() {
    var root = document.getElementById('cart-root');
    if (!root) return;
    var lines = cartLines();
    if (!lines.length) {
      root.innerHTML = '<div class="sk-empty"><p>' + T('السلة فاضية.', 'Your cart is empty.') + '</p>' +
        '<p><a class="sk-btn" href="index.html#products">' + T('شوف المنتجات', 'Browse products') + '</a></p></div>';
      paintTotals();
      return;
    }
    var rows = lines.map(function (l) {
      var name = EN && l.p.nameEn ? l.p.nameEn : l.p.name;
      return '<tr data-slug="' + l.p.slug + '">' +
        '<td class="sk-cell"><img src="' + l.p.img + '" alt="" width="56" height="56"><div><b>' + name + '</b><small>' + usd(l.p.price) + ' × ' + l.qty + '</small></div></td>' +
        '<td><div class="sk-qty sm"><button type="button" data-step="-1">−</button><input type="number" min="1" max="99" value="' + l.qty + '"><button type="button" data-step="1">+</button></div></td>' +
        '<td class="sk-sum">' + usd(l.sum) + convHTML(l.sum) + '</td>' +
        '<td><button type="button" class="sk-del" data-del="' + l.p.slug + '" aria-label="' + T('امسح', 'Remove') + '">✕</button></td></tr>';
    }).join('');
    root.innerHTML = '<table class="sk-table"><thead><tr><th>' + T('المنتج', 'Item') + '</th><th>' + T('الكمية', 'Qty') + '</th><th>' + T('الإجمالي', 'Total') + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>';
    paintTotals();
  }
  function paintTotals() {
    var el = document.getElementById('cart-subtotal');
    if (el) el.innerHTML = usd(subtotal()) + convHTML(subtotal());
    var c = document.getElementById('cart-count-line');
    if (c) c.textContent = String(count());
    paintBadge();
  }

  /* ---------- الدفع ---------- */
  function renderPay() {
    var box = document.getElementById('pay-box');
    if (!box) return;
    if (!F.paymentsLive) {
      box.innerHTML =
        '<div class="sk-closed"><b>' + T('الدفع مغلق', 'Payment is closed') + '</b>' +
        '<p>' + T('سكينة نموذج تصميم الآن: المنتجات والصور والأسعار كلها للعرض، ولا بيع ولا استلام أموال. الدفع هيفتح لما يكون في منتج حقيقي بصور حقيقية وسعر حقيقي ومورد بيشحن قطعة واحدة.', 'Sakina is a design demo right now: the products, images and prices are for display, and there is no selling and no money collected. Payment opens when there is a real product with real photos, a real price, and a supplier that ships a single piece.') + '</p>' +
        '<p class="sk-note">' + T('لو حابب تعرف لما يفتح: ', 'Want to know when it opens? ') + '<a href="index.html#contact">' + T('كلّمنا', 'Contact us') + '</a></p></div>';
      return;
    }
    if (!F.paypalClientId) {
      box.innerHTML = '<div class="sk-closed"><b>' + T('الدفع غير مُهيّأ بعد', 'Payment is not configured yet') + '</b><p>' + T('العلم مفتوح لكن لا يوجد Client ID.', 'The flag is on but no Client ID is set.') + '</p></div>';
      return;
    }
    box.innerHTML = '<div id="paypal-buttons"></div><p class="sk-note">' + T('الدفع بالدولار الأمريكي.', 'Charged in US dollars.') + '</p>';
    loadPayPal();
  }
  function loadPayPal() {
    var s = document.createElement('script');
    s.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(F.paypalClientId) + '&currency=' + (F.paypalCurrency || 'USD') + '&components=buttons';
    s.onload = function () {
      if (!window.paypal) return;
      window.paypal.Buttons({
        style: { shape: 'rect', color: 'gold', layout: 'vertical', label: 'paypal' },
        createOrder: function (data, actions) {
          return actions.order.create({
            purchase_units: [{
              description: 'Sakina order',
              amount: {
                currency_code: F.paypalCurrency || 'USD',
                value: subtotal().toFixed(2),
                breakdown: {
                  item_total: { currency_code: F.paypalCurrency || 'USD', value: subtotal().toFixed(2) }
                }
              },
              items: cartLines().map(function (l) {
                return {
                  name: (l.p.nameEn || l.p.name).slice(0, 120),
                  quantity: String(l.qty),
                  unit_amount: { currency_code: F.paypalCurrency || 'USD', value: l.p.price.toFixed(2) }
                };
              })
            }]
          });
        },
        onApprove: function (data, actions) {
          return actions.order.capture().then(function (d) {
            document.getElementById('pay-box').innerHTML = '<div class="sk-ok"><b>' + T('تم الدفع', 'Payment complete') + '</b><p>' + T('رقم العملية: ', 'Order: ') + (d && d.id ? d.id : '') + '</p></div>';
            writeCart([]);
          });
        },
        onError: function () {
          var n = document.getElementById('pay-note');
          if (n) n.textContent = T('لم يتم الدفع — جرّب مرة أخرى.', 'Payment did not go through — try again.');
        }
      }).render('#paypal-buttons');
    };
    document.body.appendChild(s);
  }

  /* ---------- ربط ---------- */
  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (add) { e.preventDefault(); addToCart(add.getAttribute('data-add'), qtyFor()); flash(add); return; }
    var del = e.target.closest('[data-del]');
    if (del) { removeFromCart(del.getAttribute('data-del')); return; }
    var st = e.target.closest('[data-step]');
    if (st) {
      var row = st.closest('[data-slug]');
      if (row) {
        var inp = row.querySelector('input');
        var v = Math.max(1, Math.min(99, (parseInt(inp.value, 10) || 1) + parseInt(st.getAttribute('data-step'), 10)));
        inp.value = v; setQty(row.getAttribute('data-slug'), v);
      }
    }
  });
  document.addEventListener('change', function (e) {
    var inp = e.target.closest('[data-slug] input');
    if (inp) { var row = inp.closest('[data-slug]'); setQty(row.getAttribute('data-slug'), inp.value); }
    if (e.target.id === 'sk-cur') {
      CUR.code = e.target.value;
      try { localStorage.setItem(CUR_KEY, CUR.code); } catch (x) {}
      renderCartPage(); repaintConversions();
    }
  });
  function flash(el) {
    el.classList.add('sk-flash');
    var old = el.innerHTML;
    el.innerHTML = '✓ ' + T('اتضافت', 'Added');
    setTimeout(function () { el.classList.remove('sk-flash'); el.innerHTML = old; }, 1100);
  }
  function repaintConversions() {
    document.querySelectorAll('[data-conv]').forEach(function (el) {
      var v = conv(parseFloat(el.getAttribute('data-conv')));
      if (v) el.textContent = v;
    });
  }
  function buildCurSelect() {
    var sel = document.getElementById('sk-cur');
    if (!sel) return;
    CUR_LIST.forEach(function (c) {
      var o = document.createElement('option'); o.value = c; o.textContent = c; sel.appendChild(o);
    });
    sel.value = CUR.code;
  }

  function init() {
    CUR.code = guessCur();
    mountCartButton();
    paintBadge();
    decorateCards();
    decorateProduct();
    renderCartPage();
    buildCurSelect();
    renderPay();
    loadFx(function () { renderCartPage(); repaintConversions(); });
    var obs = new MutationObserver(function () { decorateCards(); });
    var g = document.getElementById('grid'); if (g) obs.observe(g, { childList: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.SakinaShop = { add: addToCart, count: count, subtotal: subtotal, lines: cartLines };
})();
