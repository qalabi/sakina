const money = n => "$" + Number(n).toFixed(2);
const bySlug = s => PRODUCTS.find(p => p.slug === s);

function cardHTML(p){
  return `<article class="card">
    <a class="thumb" href="product.html?p=${p.slug}"><img src="${p.img}" alt="${p.name}" loading="lazy"></a>
    <div class="body">
      <h3><a href="product.html?p=${p.slug}">${p.name}</a></h3>
      <div class="price">${money(p.price)}</div>
      <div class="meta">${p.short}</div>
      <a class="add" href="product.html?p=${p.slug}" style="text-align:center;display:block">شوف صفحة المنتج</a>
    </div>
  </article>`;
}

function renderGrid(){
  const g = document.getElementById("grid"); if(!g) return;
  g.innerHTML = PRODUCTS.map(cardHTML).join("");
}

function renderProduct(){
  const host = document.getElementById("product"); if(!host) return;
  const slug = new URLSearchParams(location.search).get("p");
  const p = bySlug(slug) || PRODUCTS[0];
  document.title = p.name + " — نموذج تصميم";
  host.innerHTML = `
    <div class="photo"><img src="${p.img}" alt="${p.name}"></div>
    <div>
      <div class="meta" style="color:var(--muted);font-size:14px">${p.nameEn}</div>
      <h1>${p.name}</h1>
      <div class="p">${money(p.price)}</div>
      <div class="note" style="margin-bottom:16px">السعر معروض للتوضيح داخل النموذج، والصفحة مش للبيع.</div>
      <p>${p.desc}</p>
      <ul>${p.specs.map(s=>`<li>${s}</li>`).join("")}</ul>
      <a class="btn green" href="index.html#contact" style="width:100%;max-width:320px;display:inline-block;text-align:center">مهتم بالتصميم؟</a>
      <p class="meta" style="margin-top:14px">الصورة والمواصفات من صفحة المورّد، معروضة هنا لعرض شكل صفحة المنتج فقط.</p>
    </div>`;
}

document.addEventListener("DOMContentLoaded", ()=>{ renderGrid(); renderProduct(); });
