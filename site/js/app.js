/* سكينة — نموذج تصميم متجر. المنتجات والأسعار للعرض، والسلة تعمل على جهاز الزائر، والدفع مغلق.
   التصميم (ثيم + خط) بيتحفظ في المتصفح، وبيتنقل برابط معاينة ?theme=..&font=..
   رابط العرض للعميل بيزود view=client فيخفي لوحة التحكم. */
const $ = s => document.querySelector(s);
const EN = document.documentElement.lang === 'en';
const money = n => "$" + Number(n).toFixed(2);
const bySlug = s => PRODUCTS.find(p => p.slug === s);
const CLIENT = new URLSearchParams(location.search).get('view') === 'client';
/* القطع اللي التاجر اختارها وبيبعتهم للعميل في نفس الرابط */
const PICKS = (new URLSearchParams(location.search).get('picks') || '').split(',').map(x => x.trim()).filter(Boolean);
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
    : 'الرابط يحمل التصميم والخط اللذين اخترتموهما، فتستطيع إرساله إلى العميل ليراه من دون أن يضبط أي شيء.',
  previewUrl: EN ? 'Preview link' : 'رابط المعاينة',
  priceNote: EN ? 'estimated price' : 'سعر تقديري',
  recTitle: EN ? 'Recently viewed' : 'شوهد مؤخرًا',
  recHint: EN ? 'Saved on your device only.' : 'محفوظ على جهازك فقط.',
  soon: EN ? 'Payment closed' : 'الدفع مغلق',
  none: EN ? 'No product matches that word in the demo. Try another.' : 'لا منتج بهذا الاسم في النموذج. جرّب كلمة أخرى.',
  productNote: EN ? 'illustrative price in the demo' : 'سعر توضيحي في النموذج',
  soonNote: EN
    ? 'Payment is closed. The cart works and is saved on your device, and no real order is sent.'
    : 'الدفع مغلق. السلة تعمل وبتتحفظ على جهازك، ومفيش طلب حقيقي.',
  soonNote2: EN ? '' : ' المنتجات والأسعار للعرض.',
  drawings: EN
    ? 'The artwork was drawn for this demo. No supplier photos or supplier names on the page.'
    : 'الرسومات أُعدت للنموذج، ولا صور موردين ولا أسماء موردين في الصفحة.',
  productTitle: EN ? 'Demo design' : 'نموذج تصميم',
  clientBar: EN
    ? 'This is a design preview for a client: the products and prices are illustrative, the cart works on the visitor device, and payment is closed.'
    : 'ده عرض تصميم للعميل: المنتجات والأسعار توضيحية، والسلة تعمل على جهاز الزائر، والدفع مغلق.',
  dashboard: EN ? 'Control panel' : 'لوحة التحكم',
  catAll: EN ? 'All' : 'الكل',
  catDevices: EN ? 'Devices' : 'أجهزة',
  catPrayer: EN ? 'Prayer' : 'صلاة',
  catCounter: EN ? 'Counter' : 'عدّاد',
  catGift: EN ? 'Small gifts' : 'هدايا صغيرة',
  catLabel: EN ? 'Category' : 'الصنف',
  sortLabel: EN ? 'Sort' : 'ترتيب',
  sortDefault: EN ? 'Default order' : 'الترتيب الافتراضي',
  sortAsc: EN ? 'Price: low to high' : 'السعر: من الأقل',
  sortDesc: EN ? 'Price: high to low' : 'السعر: من الأعلى',
  sortAz: EN ? 'Name: A to Z' : 'الاسم: أ إلى ي',
  saved: EN ? 'Saved' : 'المفضلة',
  save: EN ? 'Add to the view' : 'أضف للعرض',
  savedOn: EN ? 'In the view ✓' : 'مضاف للعرض ✓',
  noneSaved: EN ? 'No saved products yet. Tap Save on any product.' : 'لا منتج محفوظ بعد. اضغط «احفظ» على أي منتج.',
  similar: EN ? 'Similar products' : 'منتجات مشابهة',
  faq: EN ? 'Common questions' : 'أسئلة شائعة',
  q1: EN ? 'Can I order?' : 'هل الطلب مفتوح؟',
  a1: EN ? 'Not a real order: the cart works and is saved on your device, but payment is closed and nothing is sent to the store owner.' : 'لا، لا طلب حقيقي: السلة تعمل وتُحفظ على جهازك، لكن الدفع مغلق ولا شيء يُرسل إلى صاحب المتجر.',
  q2: EN ? 'Is there any payment on the page?' : 'هل في دفع على الصفحة؟',
  a2: EN ? 'There is no payment: no gateway and no card field anywhere. The cart is a demo cart that lives on your device.' : 'لا دفع إطلاقًا: لا بوابة دفع ولا أي حقل لبيانات بطاقة. والسلة سلة نموذج على جهازك.',
  q3: EN ? 'Are the prices real?' : 'هل الأسعار حقيقية؟',
  a3: EN ? 'The prices are illustrative for the demo only; they change once the store owner catalogue goes in.' : 'الأسعار توضيحية للعرض بس، وبتتغير لما يتحط كتالوج صاحب المتجر.',
  q4: EN ? 'Are the images from suppliers?' : 'هل الصور لموردين؟',
  a4: EN ? 'No. Every drawing is an SVG made for the demo, and there are no supplier names on the page.' : 'لأ. كل الرسومات SVG اتعملت للنموذج، ومفيش أسماء موردين في الصفحة.',
  whyTitle: EN ? 'What makes this demo different?' : 'ما الذي يميّز هذا النموذج؟',
  whyBody: EN ? 'The design changes without touching code: 3 colour palettes x 3 Arabic fonts = 9 combinations, and the choice travels to the client in one link.' : 'التصميم بيتغيّر من غير ما تلمس كود: 3 لوحات ألوان × 3 خطوط عربية = 9 تركيبات، والاختيار بيتبعت للعميل في رابط واحد.',
  whyNote: EN ? 'These numbers are counted from this page own data, not estimates.' : 'هذه الأرقام محسوبة من بيانات الصفحة نفسها، وليست تقديرات.',
  combos: EN ? 'design combinations' : 'تركيبات تصميم',
  searchLabel: EN ? 'Search the products' : 'بحث في المنتجات',
  demoForm: EN ? 'This form is part of the demo: no server receives messages here, so nothing was sent and your text stays in the fields.' : 'هذا النموذج جزء من العرض، ولا يوجد خادم يستقبل رسائل هنا؛ لم يُرسل شيء وبياناتك ما زالت في الخانات.',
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
  const picks = readSaved();
  return u + (u.indexOf('?') >= 0 ? '&' : '?') + 'view=client' + (picks.length ? '&picks=' + picks.map(encodeURIComponent).join(',') : '');
}

/* ---------- rendering ---------- */
function cardHTML(p){
  const name = EN ? p.nameEn : p.name;
  const alt = EN ? '' : p.nameEn;
  const specs = EN && p.specsEn ? p.specsEn : p.specs;
  return `<div class="prow-dense">
    <a href="product.html?p=${p.slug}"><img src="${p.img}" alt="${name}" loading="lazy"></a>
    <div>
      <div class="pn"><a href="product.html?p=${p.slug}" style="color:inherit;text-decoration:none">${name}</a>${alt ? '<small>' + alt + '</small>' : ''}</div>
      <div class="pspec">${specs.slice(0,3).map(s => `<span>${s}</span>`).join('')}</div>
    </div>
    <div class="pact">
      <div class="pp">${money(p.price)}<em>${T.priceNote}</em></div>
      <button type="button" class="sk-save${isSaved(p.slug) ? ' on' : ''}" data-save="${p.slug}" aria-pressed="${isSaved(p.slug)}">${isSaved(p.slug) ? T.savedOn : T.save}</button>
    </div>
  </div>`;
}
function renderGrid(){
  const g = $('#grid'); if (!g) return;
  if (g.parentNode && !document.querySelector('.soon-line')) {
    const line = document.createElement('p');
    line.className = 'soon-line';
    line.style.cssText = 'margin:0 0 10px;font-size:12.5px;color:var(--muted)';
    line.textContent = T.soon;
    g.parentNode.insertBefore(line, g);
  }
  const list = visibleProducts();
  g.innerHTML = list.length ? list.map(cardHTML).join('')
    : '<div style="padding:22px;color:var(--muted);font-size:13px">' + (FILTER.saved && !($('#q')?.value || '').trim() ? T.noneSaved : T.none) + '</div>';
  g.querySelectorAll('[data-save]').forEach(b => b.addEventListener('click', () => toggleSaved(b.dataset.save)));
}
function renderProduct(){
  const host = $('#product'); if (!host) return;
  const slug = new URLSearchParams(location.search).get('p');
  const p = bySlug(slug) || PRODUCTS[0];
  const name = EN ? p.nameEn : p.name;
  const alt = EN ? '' : p.nameEn;
  const desc = EN && p.descEn ? p.descEn : p.desc;
  const specs = EN && p.specsEn ? p.specsEn : p.specs;
  document.title = name + ' — ' + T.productTitle;
  host.innerHTML = `
    <div class="photo"><img src="${p.img}" alt="${name}"></div>
    <div>
      ${alt ? '<div class="meta" style="color:var(--muted);font-size:14px">' + alt + '</div>' : ''}
      <h1>${name}</h1>
      <div class="p">${money(p.price)} <span style="font-size:13px;color:var(--muted);font-weight:400">${T.productNote}</span></div>
      <p>${desc}</p>
      <ul>${specs.map(s => `<li>${s}</li>`).join('')}</ul>
      <p class="soon-note"><b>${T.soonNote}</b>${T.soonNote2}</p>
      <p class="meta" style="margin-top:14px">${T.drawings}</p>
    </div>`;
  pushRecent(p.slug);
  renderProductExtras(p);
  renderProductSeo(p);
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


/* ---------- فلترة وترتيب ومفضلة / filters, sort, saved ---------- */
const FILTER = { cat: 'all', sort: 'default', saved: false };
const CATS = [['all','catAll'],['devices','catDevices'],['prayer','catPrayer'],['counter','catCounter'],['gift','catGift']];
function readSaved(){ if (CLIENT && PICKS.length) return PICKS.slice(); try { return JSON.parse(localStorage.getItem('sk-saved') || '[]'); } catch(e){ return []; } }
function writeSaved(x){ try { localStorage.setItem('sk-saved', JSON.stringify(x)); } catch(e){} }
function isSaved(slug){ return readSaved().indexOf(slug) !== -1; }

/* شوهد مؤخرًا — على غرار سلة وShopify: آخر المنتجات اللي الزائر فتحها، على جهازه بس */
function readRecent(){ try { var a = JSON.parse(localStorage.getItem('sk-recent') || '[]'); return Array.isArray(a) ? a : []; } catch(e){ return []; } }
function pushRecent(slug){
  if (!slug) return;
  var a = readRecent().filter(function(x){ return x !== slug; });
  a.unshift(slug);
  try { localStorage.setItem('sk-recent', JSON.stringify(a.slice(0, 8))); } catch(e){}
}
function renderRecent(){
  var host = $('#recent'); if (!host) return;
  var items = readRecent().map(bySlug).filter(Boolean);
  if (!items.length) { host.hidden = true; host.innerHTML = ''; return; }
  host.hidden = false;
  host.innerHTML = '<div class="panel-h">' + T.recTitle + ' <span class="m">' + T.recHint + '</span></div>' +
    '<div class="rec-grid">' + items.slice(0, 6).map(function(p){
      var name = EN ? p.nameEn : p.name;
      return '<a class="rec-card" href="product.html?p=' + p.slug + '">' +
        '<img src="' + p.img + '" alt="' + name + '" loading="lazy">' +
        '<b>' + name + '</b><span>' + money(p.price) + '</span></a>';
    }).join('') + '</div>';
}
function toggleSaved(slug){
  const x = readSaved(), i = x.indexOf(slug);
  if (i === -1) x.push(slug); else x.splice(i, 1);
  writeSaved(x); renderToolbar(); renderGrid();
}
function renderToolbar(){
  const qi = $('#q'); if (qi) { qi.setAttribute('aria-label', T.searchLabel); qi.setAttribute('placeholder', T.searchLabel); }
  const box = $('#toolbar'); if (!box) return;
  const savedCount = readSaved().length;
  box.innerHTML = '<div class="sk-tools">' +
    '<div class="sk-chips" role="group" aria-label="' + T.catLabel + '">' +
      CATS.map(c => '<button type="button" class="sk-chip' + (FILTER.cat === c[0] ? ' on' : '') + '" data-cat="' + c[0] + '" aria-pressed="' + (FILTER.cat === c[0]) + '">' + T[c[1]] + '</button>').join('') +
      '<button type="button" class="sk-chip' + (FILTER.saved ? ' on' : '') + '" data-saved="1" aria-pressed="' + FILTER.saved + '">' + T.saved + ' <b>' + savedCount + '</b></button>' +
    '</div>' +
    '<label class="sk-sort">' + T.sortLabel + ' <select id="sk-sort">' +
      [['default','sortDefault'],['asc','sortAsc'],['desc','sortDesc'],['az','sortAz']]
        .map(o => '<option value="' + o[0] + '"' + (FILTER.sort === o[0] ? ' selected' : '') + '>' + T[o[1]] + '</option>').join('') +
    '</select></label></div>';
  box.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => { FILTER.cat = b.dataset.cat; renderToolbar(); renderGrid(); }));
  const sb = box.querySelector('[data-saved]');
  if (sb) sb.addEventListener('click', () => { FILTER.saved = !FILTER.saved; renderToolbar(); renderGrid(); });
  const sel = box.querySelector('#sk-sort');
  if (sel) sel.addEventListener('change', () => { FILTER.sort = sel.value; renderGrid(); });
}
function visibleProducts(){
  const q = ($('#q')?.value || '').trim().toLowerCase();
  let list = PRODUCTS.slice();
  if (FILTER.cat !== 'all') list = list.filter(p => p.cat === FILTER.cat);
  if (FILTER.saved) { const s = readSaved(); list = list.filter(p => s.indexOf(p.slug) !== -1); }
  if (q) list = list.filter(p => (p.name + ' ' + p.nameEn + ' ' + p.short + ' ' + p.specs.join(' ') + ' ' + (p.specsEn || []).join(' ')).toLowerCase().includes(q));
  if (FILTER.sort === 'asc') list.sort((a,b) => a.price - b.price);
  else if (FILTER.sort === 'desc') list.sort((a,b) => b.price - a.price);
  else if (FILTER.sort === 'az') list.sort((a,b) => a.nameEn.localeCompare(b.nameEn));
  return list;
}
function renderProductExtras(p){
  const host = $('#product'); if (!host) return;
  const old = $('#sk-extra'); if (old) old.remove();
  const wrap = host.parentElement; if (!wrap) return;
  const related = PRODUCTS.filter(x => x.slug !== p.slug)
    .sort((a,b) => (a.cat === p.cat ? -1 : 0) - (b.cat === p.cat ? -1 : 0)).slice(0, 3);
  const box = document.createElement('div');
  box.id = 'sk-extra';
  box.innerHTML =
    '<div class="panel" style="margin-top:22px"><div class="panel-h">' + T.similar + '</div><div class="sk-related">' +
      related.map(x => '<a class="sk-rel" href="product.html?p=' + x.slug + (EN ? '&lang=en' : '') + '"><img src="' + x.img + '" alt="' + (EN ? x.nameEn : x.name) + '" loading="lazy"><b>' + (EN ? x.nameEn : x.name) + '</b><span>' + money(x.price) + '</span></a>').join('') +
    '</div></div>' +
    '<div class="panel" style="margin-top:16px"><div class="panel-h">' + T.faq + '</div><div class="sk-faq">' +
      [[T.q1,T.a1],[T.q2,T.a2],[T.q3,T.a3],[T.q4,T.a4]].map(f => '<details><summary>' + f[0] + '</summary><p>' + f[1] + '</p></details>').join('') +
    '</div></div>';
  wrap.appendChild(box);
}
function renderProductSeo(p){
  const base = location.origin + location.pathname.replace(/product[.]html$/, '');
  const setAttr = (sel, at, v) => { const el = document.querySelector(sel); if (el) el.setAttribute(at, v); };
  setAttr('meta[property="og:title"]', 'content', (EN ? p.nameEn : p.name) + ' - ' + T.productTitle);
  setAttr('meta[property="og:image"]', 'content', base + p.img);
  setAttr('meta[name="description"]', 'content', (EN && p.descEn ? p.descEn : p.desc).slice(0, 180));
  if (!$('#sk-ld')) {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.id = 'sk-ld';
    /* بدون offers: الصفحة مش للبيع، فلا سعر معروض في البيانات المنظمة */
    s.textContent = JSON.stringify({ '@context':'https://schema.org', '@type':'Product', name: EN ? p.nameEn : p.name, description: EN && p.descEn ? p.descEn : p.desc, image: base + p.img, brand: { '@type':'Brand', name:'Sakina' } });
    document.head.appendChild(s);
  }
}

/* فورم التواصل: النموذج ملوش سيرفر، فبنقول الحقيقة بدل ما الصفحة تعمل reload بالبيانات في الرابط */
function wireContactForm(){
  const f = $('#inq'); if (!f || f.dataset.wired) return;
  f.dataset.wired = '1';
  f.addEventListener('submit', e => {
    e.preventDefault();
    if (!f.reportValidity()) return;
    let p = $('#inq-msg');
    if (!p) { p = document.createElement('p'); p.id = 'inq-msg'; p.className = 'sk-inqmsg'; p.setAttribute('role', 'status'); f.appendChild(p); }
    p.textContent = T.demoForm;
  });
}

function renderWhy(){
  const host = $('#why'); if (!host) return;
  const combos = THEMES.length * FONTS.length;
  host.innerHTML = '<div class="panel"><div class="panel-h">' + T.whyTitle + '</div><div style="padding:14px">' +
    '<div class="kpis" style="margin:0 0 12px">' +
      '<div class="kpi"><b>' + PRODUCTS.length + '</b><span>' + (EN ? 'products in the demo' : 'منتجات في النموذج') + '</span></div>' +
      '<div class="kpi"><b>' + combos + '</b><span>' + T.combos + '</span></div>' +
      '<div class="kpi"><b>0</b><span>' + (EN ? 'payment on the page' : 'دفع على الصفحة') + '</span></div>' +
      '<div class="kpi"><b>1</b><span>' + (EN ? 'client preview link' : 'رابط معاينة للعميل') + '</span></div>' +
    '</div>' +
    '<p style="margin:0">' + T.whyBody + '</p>' +
    '<p class="meta" style="margin:8px 0 0;font-size:12px;color:var(--muted)">' + T.whyNote + '</p>' +
  '</div></div>';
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
  renderPicker(); renderToolbar(); renderGrid(); renderRecent(); renderProduct(); renderWhy(); wireContactForm();
  if (CLIENT && PICKS.length) {
    FILTER.saved = true;
    const g = $('#grid');
    if (g && g.parentNode) {
      const note = document.createElement('p');
      note.className = 'picks-note';
      note.style.cssText = 'margin:0 0 12px;font-size:13px;color:var(--muted)';
      note.textContent = EN ? 'These are the pieces picked for you (' + PICKS.length + ').' : 'هذه القطع المختارة لك (' + PICKS.length + ').';
      g.parentNode.insertBefore(note, g);
    }
    renderToolbar(); renderGrid();
  }
  $('#q')?.addEventListener('input', renderGrid);
});
