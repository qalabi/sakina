/* سكينة — نموذج تصميم متجر. كل حاجة هنا للعرض فقط: الطلب لسه مش مفتوح.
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
      <span class="soon">الطلب لسه مش مفتوح</span>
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
      <p class="soon-note"><b>الطلب لسه مش مفتوح.</b> الصفحة دي عرض للمنتج والسعر بس.</p>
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
  const t = e.target.closest('[data-theme-btn],[data-font-btn]');
  if (!t) return;
  if (t.dataset.themeBtn) return applyDesign({...design, theme:t.dataset.themeBtn}, true);
  if (t.dataset.fontBtn) return applyDesign({...design, font:t.dataset.fontBtn}, true);
});

document.addEventListener('DOMContentLoaded', () => {
  applyDesign(design, false);
  renderPicker(); renderGrid(); renderProduct();
  $('#q')?.addEventListener('input', renderGrid);
});
