/* سكينة — نموذج تصميم متجر. كل حاجة هنا للعرض: مفيش دفع، ومفيش طلب بيتبعت لوحده.
   التصميم (ثيم + خط) بيتحفظ في المتصفح، وبيتنقل برابط معاينة ?theme=..&font=.. */
const $ = s => document.querySelector(s);
const money = n => "$" + Number(n).toFixed(2);
const bySlug = s => PRODUCTS.find(p => p.slug === s);
const THEMES = [['sand','صحراوي','#0E3B2E'],['night','ليلي','#111A17'],['rose','وردي','#7A2F45']];
const FONTS = [['tajawal','Tajawal'],['cairo','Cairo'],['almarai','Almarai']];

/* ---------- design state ---------- */
function readDesign(){
  const q = new URLSearchParams(location.search);
  let t = q.get('theme'), f = q.get('font');
  try { t = t || localStorage.getItem('sk-theme'); f = f || localStorage.getItem('sk-font'); } catch(e){}
  if (!THEMES.some(x => x[0] === t)) t = 'sand';
  if (!FONTS.some(x => x[0] === f)) f = 'tajawal';
  return {theme:t, font:f};
}
let design = readDesign();
function applyDesign(d, save){
  design = d;
  document.documentElement.dataset.theme = d.theme;
  document.documentElement.dataset.font = d.font;
  if (save) { try { localStorage.setItem('sk-theme', d.theme); localStorage.setItem('sk-font', d.font); } catch(e){} }
  document.querySelectorAll('[data-theme-btn]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeBtn === d.theme)));
  document.querySelectorAll('[data-font-btn]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fontBtn === d.font)));
  const out = $('#preview-url');
  if (out) {
    out.value = previewUrl();
  }
}
function previewUrl(){
  const q = '?theme=' + design.theme + '&font=' + design.font;
  if (location.protocol === 'file:') return 'index.html' + q;
  return location.origin + location.pathname + q;
}

/* ---------- cart ---------- */
const CART_KEY = 'sk-cart';
function readCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch(e){ return []; } }
function writeCart(c){ try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch(e){} renderCart(); }
function addToCart(slug, n){
  const c = readCart(), line = c.find(l => l.slug === slug);
  if (line) line.n += (n || 1); else c.push({slug, n: n || 1});
  writeCart(c); openCart();
}
function cartCount(){ return readCart().reduce((a, l) => a + l.n, 0); }
function cartTotal(){ return readCart().reduce((a, l) => a + (bySlug(l.slug)?.price || 0) * l.n, 0); }

function renderCart(){
  const c = readCart(), body = $('#cart-body'), foot = $('#cart-total');
  document.querySelectorAll('[data-cart-count]').forEach(e => e.textContent = cartCount());
  if (!body) return;
  if (!c.length) {
    body.innerHTML = '<p class="note">السلة فاضية. اختار منتج من الصفحة وارجع هنا.</p>';
    if (foot) foot.innerHTML = '';
    const f = $('#order-form'); if (f) f.hidden = true;
    return;
  }
  body.innerHTML = c.map(l => {
    const p = bySlug(l.slug); if (!p) return '';
    return `<div class="cline"><img src="${p.img}" alt=""><div><div class="n">${p.name}</div>
      <div class="q"><button type="button" data-dec="${p.slug}" aria-label="أقل">−</button><span>${l.n}</span>
      <button type="button" data-inc="${p.slug}" aria-label="أكتر">+</button><span>·</span><span>${money(p.price * l.n)}</span></div></div>
      <button type="button" class="rm" data-rm="${p.slug}">شيل</button></div>`;
  }).join('');
  if (foot) foot.innerHTML = `<span>الإجمالي (توضيحي)</span><span>${money(cartTotal())}</span>`;
  const f = $('#order-form'); if (f) f.hidden = false;
}

/* ---------- order text (WhatsApp only, no payment) ---------- */
function orderText(){
  const c = readCart();
  const name = ($('#o-name')?.value || '').trim();
  const phone = ($('#o-phone')?.value || '').trim();
  const addr = ($('#o-addr')?.value || '').trim();
  const notes = ($('#o-notes')?.value || '').trim();
  const lines = c.map(l => { const p = bySlug(l.slug); return `• ${p.name} × ${l.n} — ${money(p.price * l.n)}`; });
  return ['طلب من نموذج متجر سكينة', '', ...lines, '', `الإجمالي التوضيحي: ${money(cartTotal())}`, '',
    `الاسم: ${name || '—'}`, `الجوال: ${phone || '—'}`, `العنوان: ${addr || '—'}`, notes ? `ملاحظات: ${notes}` : '',
    '', 'الطلب ده على نموذج عرض، والسعر توضيحي.'].filter(Boolean).join('\n');
}
function openCart(){ $('#cart-drawer')?.classList.add('on'); $('#cart-scrim')?.classList.add('on'); }
function closeCart(){ $('#cart-drawer')?.classList.remove('on'); $('#cart-scrim')?.classList.remove('on'); }

/* ---------- rendering ---------- */
function cardHTML(p){
  return `<div class="prow-dense">
    <a href="product.html?p=${p.slug}"><img src="${p.img}" alt="${p.name}" loading="lazy"></a>
    <div>
      <div class="pn"><a href="product.html?p=${p.slug}" style="color:inherit;text-decoration:none">${p.name}</a><small>${p.nameEn}</small></div>
      <div class="pspec">${p.specs.slice(0,3).map(s => `<span>${s}</span>`).join('')}</div>
    </div>
    <div class="pact">
      <div class="pp">${money(p.price)}<em>سعر توضيحي</em></div>
      <button type="button" data-add="${p.slug}">أضف للسلة</button>
    </div>
  </div>`;
}
function renderGrid(){
  const g = $('#grid'); if (!g) return;
  const q = ($('#q')?.value || '').trim().toLowerCase();
  const list = q ? PRODUCTS.filter(p => (p.name + ' ' + p.nameEn + ' ' + p.short + ' ' + p.specs.join(' ')).toLowerCase().includes(q)) : PRODUCTS;
  g.innerHTML = list.length ? list.map(cardHTML).join('')
    : '<div style="padding:22px;color:var(--muted);font-size:13px">مفيش منتج بالاسم ده في النموذج. جرّب كلمة تانية.</div>';
}
function renderProduct(){
  const host = $('#product'); if (!host) return;
  const slug = new URLSearchParams(location.search).get('p');
  const p = bySlug(slug) || PRODUCTS[0];
  document.title = p.name + ' — نموذج تصميم';
  host.innerHTML = `
    <div class="photo"><img src="${p.img}" alt="${p.name}"></div>
    <div>
      <div class="meta" style="color:var(--muted);font-size:14px">${p.nameEn}</div>
      <h1>${p.name}</h1>
      <div class="p">${money(p.price)} <span style="font-size:13px;color:var(--muted);font-weight:400">سعر توضيحي في النموذج</span></div>
      <p>${p.desc}</p>
      <ul>${p.specs.map(s => `<li>${s}</li>`).join('')}</ul>
      <button class="btn green" type="button" data-add="${p.slug}" style="width:100%;max-width:320px">أضف للسلة</button>
      <p class="meta" style="margin-top:14px">الرسومات اتعملت للنموذج، مفيش صور موردين ولا أسماء موردين في الصفحة.</p>
    </div>`;
}

/* ---------- picker + wiring ---------- */
function renderPicker(){
  const box = $('#picker'); if (!box) return;
  box.innerHTML = `<div class="picker-compact">
    <div class="prow"><span class="plabel">الألوان</span>${THEMES.map(t => `<button class="swatch" type="button" data-theme-btn="${t[0]}"><i style="background:${t[2]}"></i>${t[1]}</button>`).join('')}</div>
    <div class="prow"><span class="plabel">الخط</span>${FONTS.map(f => `<button class="swatch fontbtn" type="button" data-font-btn="${f[0]}" style="font-family:'${f[1]}',sans-serif">${f[1]}</button>`).join('')}</div>
    <div class="pshare">
      <button class="btn green" type="button" id="copy-link">انسخ رابط المعاينة للعميل</button>
      <a class="btn" id="open-link" target="_blank" rel="noopener">افتح المعاينة</a>
    </div>
    <p class="hint">الرابط بيحمل التصميم والخط اللي اخترتهم، فتقدر تبعته للعميل يشوفه من غير ما يظبط أي حاجة.</p>
    <input id="preview-url" readonly style="width:100%;margin-top:8px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--cream);color:var(--muted);font-size:12.5px" aria-label="رابط المعاينة"></div>`;
  applyDesign(design, false);
  $('#copy-link').addEventListener('click', async () => {
    const u = previewUrl();
    try { await navigator.clipboard.writeText(u); $('#copy-link').textContent = 'اتنسخ ✓'; }
    catch(e){ const i = $('#preview-url'); i.select(); document.execCommand && document.execCommand('copy'); $('#copy-link').textContent = 'اتنسخ ✓'; }
    setTimeout(() => { $('#copy-link').textContent = 'انسخ رابط المعاينة للعميل'; }, 2200);
  });
  const ol = $('#open-link'); if (ol) ol.href = previewUrl();
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-theme-btn],[data-font-btn],[data-add],[data-inc],[data-dec],[data-rm],#cart-open,#cart-close,#cart-scrim,[data-wa],[data-copy]');
  if (!t) return;
  if (t.dataset.themeBtn) return applyDesign({...design, theme:t.dataset.themeBtn}, true);
  if (t.dataset.fontBtn) return applyDesign({...design, font:t.dataset.fontBtn}, true);
  if (t.dataset.add) return addToCart(t.dataset.add, 1);
  if (t.dataset.inc || t.dataset.dec || t.dataset.rm) {
    const c = readCart(); const slug = t.dataset.inc || t.dataset.dec || t.dataset.rm;
    const line = c.find(l => l.slug === slug); if (!line) return;
    if (t.dataset.inc) line.n++;
    if (t.dataset.dec) line.n = Math.max(0, line.n - 1);
    if (t.dataset.rm) line.n = 0;
    return writeCart(c.filter(l => l.n > 0));
  }
  if (t.id === 'cart-open') return openCart();
  if (t.id === 'cart-close' || t.id === 'cart-scrim') return closeCart();
  if (t.dataset.wa) {
    const name = ($('#o-name')?.value || '').trim(), phone = ($('#o-phone')?.value || '').trim();
    if (!name || !phone) { $('#order-msg').textContent = 'اكتب اسمك ورقم جوالك الأول.'; return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(orderText()), '_blank', 'noopener');
    $('#order-msg').textContent = 'اتفتح واتساب برسالة جاهزة. اختار المحادثة وابعت — النموذج مش بيبعت حاجة لوحده.';
  }
  if (t.dataset.copy) {
    navigator.clipboard.writeText(orderText()).then(() => { $('#order-msg').textContent = 'اتنسخ نص الطلب.'; })
      .catch(() => { $('#order-msg').textContent = 'النسخ مش متاح في المتصفح ده.'; });
  }
});

document.addEventListener('DOMContentLoaded', () => {
  applyDesign(design, false);
  renderPicker(); renderGrid(); renderProduct(); renderCart();
  $('#q')?.addEventListener('input', renderGrid);
});
