(function () {
  'use strict';
  var SB = 'https://looepytttvyowhtenmnp.supabase.co';
  var KEY = 'sb_publishable_plh7kOsXIUyhygzfOLwrGA_udznt6Df';
  var MAIL = '5540ae43-bff3-4137-b36d-840a585f30c6';
  var busy = false;

  function makeRef() {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '', i, r;
    try { r = crypto.getRandomValues(new Uint8Array(6)); }
    catch (e) { r = []; for (i = 0; i < 6; i++) r.push(Math.floor(Math.random() * 256)); }
    for (i = 0; i < 6; i++) s += a[r[i] % a.length];
    return 'SKN-' + s;
  }

  function done(form, text, code) {
    var box = document.createElement('div');
    box.className = 'note';
    box.textContent = text;
    if (code) {
      var p = document.createElement('div');
      p.style.cssText = 'margin-top:8px;font-size:13px;opacity:.85';
      p.textContent = code;
      box.appendChild(p);
    }
    form.innerHTML = '';
    form.appendChild(box);
  }

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.id !== 'inq') return;
    e.preventDefault();
    if (busy) return;
    var d;
    try { d = Object.fromEntries(new FormData(form).entries()); } catch (err) { return; }
    if (!d.name || !d.contact) return;
    busy = true;
    var code = makeRef();
    var btn = form.querySelector('button[type=submit]');
    var label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'بنبعت…'; }
    var row = {
      ref: code,
      name: String(d.name).slice(0, 120),
      contact: String(d.contact).slice(0, 120),
      notes: d.notes ? String(d.notes).slice(0, 1000) : null,
      page: location.pathname
    };
    fetch(SB + '/rest/v1/sakina_inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY, Prefer: 'return=minimal' },
      body: JSON.stringify(row)
    }).then(function (r) {
      if (!r.ok) throw new Error('db ' + r.status);
      done(form, 'وصلتنا رسالتك، وهنرد عليك على وسيلة التواصل اللي كتبتها.', 'رقم رسالتك: ' + code);
      try {
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({
            access_key: MAIL, from_name: 'Sakina demo',
            subject: 'اهتمام بتصميم المتجر — ' + row.name,
            'الاسم': row.name, 'التواصل': row.contact, 'ملاحظات': row.notes || '-', 'رقم الرسالة': code
          })
        }).catch(function () {});
      } catch (err) {}
    }).catch(function () {
      busy = false;
      if (btn) { btn.disabled = false; btn.textContent = label; }
      var err = form.querySelector('.sk-err');
      if (!err) {
        err = document.createElement('p');
        err.className = 'meta sk-err';
        err.style.cssText = 'margin:0;color:#b3261e';
        form.appendChild(err);
      }
      err.textContent = 'مقدرناش نبعت الرسالة دلوقتي. جرّب تاني بعد شوية.';
    });
  }, true);
})();
