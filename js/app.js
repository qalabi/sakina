const PAYPAL = "AlamAlden795";
const W3F_KEY = "5540ae43-bff3-4137-b36d-840a585f30c6"; // same Web3Forms key the qalabi forms use — orders land in the owner inbox
const W3F_URL = "https://api.web3forms.com/submit";
const CART_KEY = "sakina_cart_v1";

const money = n => "$" + Number(n).toFixed(2);
const bySlug = s => PRODUCTS.find(p => p.slug === s);

function getCart(){
  try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); } catch(e){ return []; }
}
function setCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); paintCartCount(); }
function addToCart(slug, qty){
  const c = getCart(); const line = c.find(l => l.slug === slug);
  if (line) line.qty += (qty||1); else c.push({slug, qty: qty||1});
  setCart(c); toast("تمت الإضافة إلى السلة");
}
function cartCount(){ return getCart().reduce((n,l)=>n+l.qty,0); }
function cartTotal(){ return getCart().reduce((n,l)=> n + bySlug(l.slug).price * l.qty, 0); }
function paintCartCount(){ document.querySelectorAll("[data-cart-count]").forEach(el=> el.textContent = cartCount()); }
function toast(msg){
  let t = document.querySelector(".toast");
  if(!t){ t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("on");
  clearTimeout(t._t); t._t = setTimeout(()=> t.classList.remove("on"), 2200);
}

function cardHTML(p){
  return `<article class="card">
    <a class="thumb" href="product.html?p=${p.slug}"><img src="${p.img}" alt="${p.name}" loading="lazy"></a>
    <div class="body">
      <h3><a href="product.html?p=${p.slug}">${p.name}</a></h3>
      <div class="price">${money(p.price)}</div>
      <div class="meta">${p.short}</div>
      <div class="meta">التسليم ${p.delivery} · الشحن مشمول</div>
      <a class="add" href="index.html#contact" style="text-align:center;display:block">استفسر عن المنتج</a>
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
  document.title = p.name + " — سكينة";
  host.innerHTML = `
    <div class="photo"><img src="${p.img}" alt="${p.name}"></div>
    <div>
      <div class="meta" style="color:var(--muted);font-size:14px">${p.nameEn}</div>
      <h1>${p.name}</h1>
      <div class="p">${money(p.price)}</div>
      <div class="note" style="margin-bottom:16px">السعر شامل الشحن. التسليم المتوقع ${p.delivery} بعد تأكيد الطلب.</div>
      <p>${p.desc}</p>
      <ul>${p.specs.map(s=>`<li>${s}</li>`).join("")}</ul>
      <div class="meta" style="margin:14px 0">${p.rating} من ٥ · ${p.sold} عملية شراء على صفحة المورّد</div>
      <a class="btn green" href="index.html#contact" style="width:100%;max-width:320px;display:inline-block;text-align:center">استفسر عن المنتج</a>
      <p class="meta" style="margin-top:14px">يُشحن المنتج من مورّد خارجي مباشرة إلى عنوانك. مدة التسليم تقديرية وتعتمد على الوجهة والتخليص الجمركي.</p>
    </div>`;
}

function renderCheckout(){
  const list = document.getElementById("lines"); if(!list) return;
  const cart = getCart();
  if(!cart.length){
    document.getElementById("checkout-wrap").innerHTML =
      `<div class="empty"><p>السلة فاضية.</p><a class="btn green" href="index.html">تصفّح المنتجات</a></div>`;
    return;
  }
  list.innerHTML = cart.map(l=>{
    const p = bySlug(l.slug);
    return `<div class="cart-line">
      <img src="${p.img}" alt="">
      <div class="grow"><b>${p.name}</b><div class="meta">${money(p.price)} · الشحن مشمول</div></div>
      <div class="qty"><button data-dec="${p.slug}">−</button><span>${l.qty}</span><button data-inc="${p.slug}">+</button></div>
      <div style="font-weight:700;min-width:74px;text-align:left">${money(p.price*l.qty)}</div>
    </div>`;
  }).join("");
  document.getElementById("total").textContent = money(cartTotal());
  const prodRow = document.querySelector(".summary .row span:last-child");
  if(prodRow) prodRow.textContent = cartCount() + " قطعة";
}

function bindCartActions(){
  document.addEventListener("click", e=>{
    const add = e.target.closest("[data-add]");
    if(add){ addToCart(add.dataset.add, 1); return; }
    const inc = e.target.closest("[data-inc]");
    if(inc){ const c=getCart(); const l=c.find(x=>x.slug===inc.dataset.inc); l.qty++; setCart(c); renderCheckout(); return; }
    const dec = e.target.closest("[data-dec]");
    if(dec){ let c=getCart(); const l=c.find(x=>x.slug===dec.dataset.dec); l.qty--; if(l.qty<=0) c=c.filter(x=>x.slug!==dec.dataset.dec); setCart(c); renderCheckout(); return; }
  });
}

function orderId(){ return "SK-" + Date.now().toString(36).toUpperCase().slice(-6); }

async function submitOrder(e){
  e.preventDefault();
  const f = e.target;
  const cart = getCart();
  if(!cart.length) return;
  const data = Object.fromEntries(new FormData(f).entries());
  const id = orderId();
  const items = cart.map(l=>{ const p=bySlug(l.slug); return `${p.name} ×${l.qty} = ${money(p.price*l.qty)}`; }).join(" | ");
  const total = money(cartTotal());
  const payload = {
    _subject: `طلب جديد ${id} — سكينة (${total})`,
    "رقم الطلب": id,
    "المنتجات": items,
    "الإجمالي": total + " (شامل الشحن)",
    "الاسم": data.name, "الجوال": data.phone, "البريد": data.email || "-",
    "الدولة": data.country, "المدينة": data.city, "العنوان": data.address,
    "الرمز البريدي": data.postal || "-", "ملاحظات": data.notes || "-",
    "حالة الدفع": "لم يُدفع بعد — ينتظر تحويل PayPal"
  };
  const btn = f.querySelector("button[type=submit]");
  btn.disabled = true; btn.textContent = "جاري تأكيد الطلب...";
  try{
    await fetch(W3F_URL, {
      method:"POST", headers:{"Content-Type":"application/json","Accept":"application/json"},
      body: JSON.stringify(Object.assign({access_key:W3F_KEY, from_name:"Sakina store", subject: payload._subject, replyto: data.email || ""}, payload))
    });
  }catch(err){ /* if the network blocks it, the order number still shows on the thanks page */ }
  setCart([]);
  location.href = `thanks.html?o=${encodeURIComponent(id)}&t=${encodeURIComponent(total)}`;
}

function renderThanks(){
  const host = document.getElementById("thanks-body"); if(!host) return;
  const q = new URLSearchParams(location.search);
  const id = q.get("o") || "—"; const total = q.get("t") || "";
  const amount = (total || "0").replace(/[^0-9.]/g,"");
  document.getElementById("order-id").textContent = id;
  const link = `https://www.paypal.me/${PAYPAL}/${amount}USD`;
  document.getElementById("paypal-link").href = link;
  document.getElementById("paypal-amount").textContent = total;
  document.getElementById("tx-form").addEventListener("submit", async ev=>{
    ev.preventDefault();
    const tx = ev.target.querySelector("input[name=tx]").value.trim();
    if(!tx) return;
    await fetch(W3F_URL, {
      method:"POST", headers:{"Content-Type":"application/json","Accept":"application/json"},
      body: JSON.stringify({access_key:W3F_KEY, from_name:"Sakina store", subject:`Payment confirmation ${id}`, "رقم الطلب": id, "رقم عملية PayPal": tx, "المبلغ": total})
    }).catch(()=>{});
    ev.target.innerHTML = `<div class="note">وصلنا رقم العملية. هنتأكد من التحويل ونبدأ التنفيذ.</div>`;
  });
}

document.addEventListener("DOMContentLoaded", ()=>{
  renderGrid(); renderProduct(); renderCheckout(); renderThanks(); paintCartCount();
  bindCartActions();
  const f = document.getElementById("order-form");
  if(f) f.addEventListener("submit", submitOrder);
});
