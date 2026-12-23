/* سكينة — اختيار اللغة يتحفظ: ?lang=en|ar بيسجّل الاختيار، والزائر بيرجع بلغته. */
(function () {
  try {
    var m = /[?&]lang=(en|ar)\b/.exec(location.search);
    if (m) localStorage.setItem('sk-lang', m[1]);
    var s = m ? m[1] : localStorage.getItem('sk-lang');
    if (s === 'en') { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; }
  } catch (e) {}
})();
/* سكينة — الترجمة الإنجليزية للصفحة (‎?lang=en‎). النصوص الثابتة في الـHTML
   بتتبدل من القاموس ده، والنصوص اللي بيبنيها app.js بتتبني إنجليزي من الأصل.
   لو كلمة مش موجودة في القاموس بتفضل عربي — مفيش نص مخترع. */
(function () {
  'use strict';
  if (document.documentElement.lang !== 'en') {
    // زرار التبديل للعربي/الإنجليزي
    addToggle('English', 'en');
    return;
  }

  var D = {
    // الشريط الجانبي
    'سكينة': 'Sakina',
    'نموذج تصميم متجر — بدون دفع': 'Store design demo — no payment',
    'المنتجات': 'Products',
    'التصميم والمعاينة': 'Design & preview',
    'النموذج والنسخة الكاملة': 'Demo vs full version',
    'الطلب': 'Ordering',
    'مش مفتوح': 'Not open',
    'تواصل': 'Contact',
    'نظرة سريعة': 'At a glance',
    'منتجات': 'Products',
    'لوحات ألوان': 'Colour palettes',
    'خطوط': 'Fonts',
    'الرسومات والمنتجات للنموذج. مفيش صور موردين ولا أسماء موردين، ومفيش دفع على الصفحة.':
      'The artwork and products belong to the demo. No supplier photos or names, and no payment on the page.',
    // الهيدر
    'سكينة — متجر هدايا وأشياء للمنزل': 'Sakina — a gifts and home store',
    'نموذج تصميم': 'design demo',
    'ابحث في المنتجات': 'Search the products',
    // العنوان
    'واجهة متجر عربية، بكثافة بيانات وتصميم تختاره انت':
      'An Arabic storefront, dense with detail, in a design you pick',
    'كل حاجة هنا شغالة في المتصفح: تبديل الألوان والخطوط، معاينة برابط واحد للعميل. الطلب لسه مش مفتوح، ومفيش دفع على الصفحة.':
      'Everything here runs in the browser: switch colours and fonts, then send the client one preview link. Ordering is not open yet, and there is no payment on the page.',
    // المؤشرات
    'منتجات في النموذج': 'products in the demo',
    'خطوط عربية': 'Arabic fonts',
    'دفع على الصفحة': 'payment on the page',
    'رابط معاينة للعميل': 'client preview link',
    // اللوحات
    'الاختيار بيتحفظ في المتصفح': 'your choice is saved in the browser',
    'أسعار توضيحية · رسومات للنموذج': 'illustrative prices · demo artwork',
    'إيه اللي في النموذج، وإيه اللي في النسخة الكاملة': 'What the demo has, and what the full version has',
    'مهتم بتصميم زي ده؟': 'Interested in a design like this?',
    // الجدول
    'البند': 'Item',
    'النموذج (الصفحة دي)': 'The demo (this page)',
    'النسخة الكاملة': 'The full version',
    'الغرض': 'Purpose',
    'عرض التصميم على العميل': 'Show the design to a client',
    'متجر بيبيع فعلاً': 'A store that actually sells',
    'لسه مش مفتوح': 'not open yet',
    'طلب متسجل عند صاحب المتجر ورقم طلب': 'An order recorded for the store owner, with an order number',
    'الدفع': 'Payment',
    'مفيش': 'None',
    'بوابة دفع أو تحويل بحساب صاحب المتجر': 'A payment gateway or transfer to the store owner',
    '6 منتجات وأسعار توضيحية': '6 products with illustrative prices',
    'منتجات صاحب المتجر وأسعاره': "The store owner's products and prices",
    'الصور': 'Images',
    'رسومات SVG اتعملت للنموذج': 'SVG artwork drawn for the demo',
    'صور صاحب المتجر أو صور مرخّصة': "The store owner's photos or licensed photos",
    'الشحن والمخزون': 'Shipping and stock',
    'مش موجودين': 'not included',
    'حساب شحن ومخزون وتأكيد توفر': 'Shipping and stock handling, and availability checks',
    'لوحة تحكم': 'Control panel',
    'إدارة منتجات وطلبات': 'Managing products and orders',
    // الطلب
    'الطلب لسه مش مفتوح.': 'Ordering is not open yet.',
    'الصفحة دي عرض للمنتجات والأسعار بس، مفيش سلة ولا دفع ولا إرسال طلب.':
      'This page shows the products and prices only. There is no cart, no payment and no order being sent.',
    // التواصل
    'اسمك': 'Your name',
    'وسيلة تواصل (واتساب أو بريد)': 'How to reach you (WhatsApp or email)',
    'ملاحظات (اختياري)': 'Notes (optional)',
    'نوع النشاط، أو أي ملاحظة على التصميم': 'Your kind of business, or any note on the design',
    'ابعت': 'Send',
    'نموذج تواصل عام، مفيش طلب ولا دفع على الصفحة دي.': 'A general contact form. No order and no payment on this page.',
    'وصلتنا رسالتك، وهنرد عليك على وسيلة التواصل اللي كتبتها.': 'We got your message and will reply on the contact you left.',
    'رقم رسالتك: ': 'Your reference: ',
    'مقدرناش نبعت الرسالة دلوقتي. جرّب تاني بعد شوية.': "We couldn't send the message right now. Try again in a moment.",
    // الفوتر
    'نموذج تصميم متجر': 'Store design demo',
    'الصفحة دي نموذج تصميم (demo) لعرض شكل متجر عربي. مفيش بيع ولا دفع ولا استقبال طلبات شراء. رسائل نموذج التواصل بتتحفظ عندنا وبتوصلنا. الأسعار توضيحية، والرسومات اتعملت للنموذج، ومفيش صور أو أسماء موردين.':
      'This page is a design demo showing what an Arabic store can look like. No selling, no payment, no purchase orders. Messages sent through the contact form are stored and reach us. Prices are illustrative, the artwork was drawn for the demo, and there are no supplier photos or names.',
    // صفحة المنتج
    'سكي': 'Saki',
    'نة': 'na',
    'التصميم': 'Design',
    'من مجموعة مسار': 'Masar · group of sites',
    'حسابك في كل المواقع': 'your account across all sites',
    '→ كل المنتجات': '→ All products',
    'النموذج ده للعرض': 'This demo is for display',
    'الصفحة مش للبيع: الطلب لسه مش مفتوح ومفيش دفع. الأسعار توضيحية، والرسومات اتعملت للنموذج.':
      'The page is not for sale: ordering is not open and there is no payment. Prices are illustrative and the artwork was drawn for the demo.',
    'نموذج تصميم لعرض شكل صفحة منتج. مفيش بيع ولا دفع ولا استقبال طلبات. الأسعار توضيحية والرسومات للنموذج.':
      'A design demo showing a product page. No selling, no payment, no orders. Prices are illustrative and the artwork is for the demo.',
  };
  var TITLES = {
    'سكينة — نموذج متجر عربي: مبدّل تصميم ومعاينة للعميل، الطلب لسه مش مفتوح':
      'Sakina — Arabic store design demo: pick a design, send the client a preview link',
    'صفحة منتج — نموذج تصميم': 'Product page — design demo',
  };

  function swapText() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = n.parentNode;
        if (!p || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA') return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var raw = node.nodeValue, key = raw.trim();
      if (D[key]) node.nodeValue = raw.replace(key, D[key]);
    });
    document.querySelectorAll('[placeholder]').forEach(function (el) {
      var v = D[el.getAttribute('placeholder')];
      if (v) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[aria-label]').forEach(function (el) {
      var v = D[el.getAttribute('aria-label')];
      if (v) el.setAttribute('aria-label', v);
    });
    if (TITLES[document.title]) document.title = TITLES[document.title];
  }

  function addToggle(label, lang) {
    var u = new URL(location.href);
    u.searchParams.set('lang', lang);
    var a = document.createElement('a');
    a.className = 'langbtn';
    a.href = u.toString();
    a.textContent = label;
    a.setAttribute('lang', lang);
    var host = document.querySelector('.topbar') || document.querySelector('.wrap.bar') || document.body;
    host.appendChild(a);
  }

  function run() {
    swapText();
    // بعد ما app.js يبني الكروت والقائمة
    setTimeout(swapText, 60);
    addToggle('العربية', 'ar');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 0); });
  else run();
})();
