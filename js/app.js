/* سكينة — نموذج تصميم متجر. كل حاجة هنا للعرض فقط: الطلب لسه مش مفتوح.
   التصميم (ثيم + خط) بيتحفظ في المتصفح، وبيتنقل برابط معاينة ?theme=..&font=..
   رابط العرض للعميل بيزود view=client فيخفي لوحة التحكم. */
const $ = s => document.querySelector(s);
const EN = document.documentElement.lang === 'en';
const money = n => "$" + Number(n).toFixed(2);
const bySlug = s => PRODUCTS.find(p => p.slug === s);
const CLIENT = new URLSearchParams(location.search).get('view') === 'client';
const THEMES = [['sand','صحراوي','#0E3B2E'],['night','ليلي','#111A17'],['rose','وردي','#7A2F45']];
const THEME_EN = {sand:'Sand', night:'Night', rose:'Rose'};
const FONTS = [['tajawal','Tajawal'],['cairo','Cairo'],['almarai','Almarai']];
const T = {
  colors: EN ? 'Colours' : 'الألوان',
  font: EN ? 'Font' : 'الخط',
  copyClient: EN ? 'Copy the client link' : 'انسخ رابط العرض للعميل',
  copied: EN ? 'Copied ✓' : 'اتنسخ ✓',
  copyPreview: EN ? 'Copy the preview link' : 'انسخ رابط المعاينة',
  openPreview: EN ? 'Open the preview' : 'افتح المعاينة',
  hint: EN
    ? 'The link carries the colours and font you picked, so you can send it to the client as it is.'
    : 'الرابط بيحمل التصميم والخط اللي اخترتهم، فتقدر تبعته للعميل يشوفه من غير ما يظبط أي حاجة.',
  previewUrl: EN ? 'Preview link' : 'رابط المعاينة',
  priceNote: EN ? 'illustrative price' : 'سعر توضيحي',
  soon: EN ? 'Ordering not open yet' : 'الطلب لسه مش مفتوح',
  none: EN ? 'No product matches that word in the demo. Try another.' : 'مفيش منتج بالاسم ده في النموذج. جرّب كلمة تانية.',
  productNote: EN ? 'illustrative price in the demo' : 'سعر توضيحي في النموذج',
  soonNote: EN
    ? 'Ordering is not open yet. This page shows the product and the price only.'
    : 'الطلب لسه مش مفتوح.',
  soonNote2: EN ? '' : ' الصفحة دي عرض للمنتج والسعر بس.',
  drawings: EN
    ? 'The artwork was drawn for this demo. No supplier photos or supplier names on the page.'
    : 'الرسومات اتعملت للنموذج، مفيش صور موردين ولا أسماء موردين في الصفحة.',
  productTitle: EN ? 'Demo design' : 'نموذج تصميم',
  clientBar: EN
    ? 'This is a design preview for a client: the products and prices are illustrative, and ordering is not open yet.'
    : 'ده عرض تصميم للعميل: المنتجات والأسعار توضيحية، والطلب لسه مش مفتوح.',
  dashboard: EN ? 'Control panel' : 'لوحة التحكم',
};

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
  if (out) out.value = previewUrl();
}
function previewUrl(){
  const q = '?theme=' + design.theme + '&font=' + design.font;
  if (location.protocol === 'file:') return 'index.html' + q;
  return location.origin + location.pathname + q;
}
/* رابط العرض للعميل: نفس التصميم من غير لوحة التحكم (view=client). */
function clientUrl(){
  const u = previewUrl();
  return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'view=client';
}

/* ---------- rendering ---------- */
function cardHTML(p){
  const name = EN ? p.nameEn : p.name;
  const alt = EN ? p.name : p.nameEn;
  const specs = EN && p.specsEn ? p.specsEn : p.specs;
  return `<div class="prow-dense">
    <a href="product.html?p=${p.slug}"><img src="${p.img}" alt="${name}" loading="lazy"></a>
    <div>
      <div class="pn"><a href="product.html?p=${p.slug}" style="color:inherit;text-decoration:none">${name}</a><small>${alt}</small></div>
      <div class="pspec">${specs.slice(0,3).map(s => `<span>${s}</span>`).join('')}</div>
    </div>
    <div class="pact">
      <div class="pp">${money(p.price)}<em>${T.priceNote}</em></div>
      <span class="soon">${T.soon}</span>
    </div>
  </div>`;
}
function renderGrid(){
  const g = $('#grid'); if (!g) return;
  const q = ($('#q')?.value || '').trim().toLowerCase();
  const list = q ? PRODUCTS.filter(p => (p.name + ' ' + p.nameEn + ' ' + p.short + ' ' + p.specs.join(' ')).toLowerCase().includes(q)) : PRODUCTS;
  g.innerHTML = list.length ? list.map(cardHTML).join('')
    : '<div style="padding:22px;color:var(--muted);font-size:13px">' + T.none + '</div>';
}
function renderProduct(){
  const host = $('#product'); if (!host) return;
  const slug = new URLSearchParams(location.search).get('p');
  const p = bySlug(slug) || PRODUCTS[0];
  const name = EN ? p.nameEn : p.name;
  const alt = EN ? p.name : p.nameEn;
  const desc = EN && p.descEn ? p.descEn : p.desc;
  const specs = EN && p.specsEn ? p.specsEn : p.specs;
  document.title = name + ' — ' + T.productTitle;
  host.innerHTML = `
    <div class="photo"><img src="${p.img}" alt="${name}"></div>
    <div>
      <div class="meta" style="color:var(--muted);font-size:14px">${alt}</div>
      <h1>${name}</h1>
      <div class="p">${money(p.price)} <span style="font-size:13px;color:var(--muted);font-weight:400">${T.productNote}</span></div>
      <p>${desc}</p>
      <ul>${specs.map(s => `<li>${s}</li>`).join('')}</ul>
      <p class="soon-note"><b>${T.soonNote}</b>${T.soonNote2}</p>
      <p class="meta" style="margin-top:14px">${T.drawings}</p>
    </div>`;
}

/* ---------- picker + wiring ---------- */
function renderPicker(){
  const box = $('#picker'); if (!box) return;
  box.innerHTML = `<div class="picker-compact">
    <div class="prow"><span class="plabel">${T.colors}</span>${THEMES.map(t => `<button class="swatch" type="button" data-theme-btn="${t[0]}"><i style="background:${t[2]}"></i>${EN ? THEME_EN[t[0]] : t[1]}</button>`).join('')}</div>
    <div class="prow"><span class="plabel">${T.font}</span>${FONTS.map(f => `<button class="swatch fontbtn" type="button" data-font-btn="${f[0]}" style="font-family:'${f[1]}',sans-serif">${f[1]}</button>`).join('')}</div>
    <div class="pshare">
      <button class="btn green" type="button" id="copy-client">${T.copyClient}</button>
      <button class="btn" type="button" id="copy-link">${T.copyPreview}</button>
      <a class="btn" id="open-link" target="_blank" rel="noopener">${T.openPreview}</a>
    </div>
    <p class="hint">${T.hint}</p>
    <input id="preview-url" readonly style="width:100%;margin-top:8px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--cream);color:var(--muted);font-size:12.5px" aria-label="${T.previewUrl}"></div>`;
  applyDesign(design, false);
  $('#copy-link').addEventListener('click', async () => {
    const u = previewUrl();
    try { await navigator.clipboard.writeText(u); $('#copy-link').textContent = T.copied; }
    catch(e){ const i = $('#preview-url'); i.select(); document.execCommand && document.execCommand('copy'); $('#copy-link').textContent = T.copied; }
    setTimeout(() => { $('#copy-link').textContent = T.copyPreview; }, 2200);
  });
  const cc = $('#copy-client');
  if (cc) cc.addEventListener('click', async () => {
    const u = clientUrl();
    try { await navigator.clipboard.writeText(u); cc.textContent = T.copied; }
    catch(e){ const i = $('#preview-url'); i.value = u; i.select(); document.execCommand && document.execCommand('copy'); i.value = previewUrl(); cc.textContent = T.copied; }
    setTimeout(() => { cc.textContent = T.copyClient; }, 2200);
  });
  const ol = $('#open-link'); if (ol) ol.href = previewUrl();
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-theme-btn],[data-font-btn]');
  if (!t) return;
  if (t.dataset.themeBtn) return applyDesign({...design, theme:t.dataset.themeBtn}, true);
  if (t.dataset.fontBtn) return applyDesign({...design, font:t.dataset.fontBtn}, true);
});

function fillCounts(){
  document.querySelectorAll('[data-count="products"]').forEach(el => { el.textContent = String(PRODUCTS.length); });
}

/* وضع العميل: نفس المتجر من غير لوحة التحكم، للرابط اللي بيتبعت للعميل. */
function clientView(){
  if (!CLIENT) return;
  document.documentElement.classList.add('client-view');
  const host = document.querySelector('.content');
  if (!host) return;
  const bar = document.createElement('div');
  bar.className = 'clientbar';
  bar.innerHTML = '<span>' + T.clientBar + '</span>' +
    '<a href="' + previewUrl() + '">' + T.dashboard + '</a>';
  host.insertBefore(bar, host.firstChild);
}

document.addEventListener('DOMContentLoaded', () => {
  fillCounts();
  clientView();
  applyDesign(design, false);
  renderPicker(); renderGrid(); renderProduct();
  $('#q')?.addEventListener('input', renderGrid);
});
