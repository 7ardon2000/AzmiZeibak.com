/* Scattered Ideas: one random quote at a time beside the cover (which turns over), the back-cover text,
   a photo gallery, and a form to request the book.
   Quotes are in data/quotes.js, back-cover texts and photos in data/about.js.
   Requests go through Web3Forms, which emails them to the author. */
(function () {
  'use strict';
  const QUOTES = window.QUOTES;
  const WEB3FORMS_KEY = 'ef3ba422-cc1d-4530-a9d8-f5b8af5e0cb0';   // public by design; tied to the author's inbox
  const LANGS = ['en', 'he', 'ar'];   // trilingual order, as on the book's cover
  const DIR = { ar: 'rtl', he: 'rtl', en: 'ltr' };
  const EDITIONS = ['Trilingual', 'Arabic', 'Hebrew', 'English'];
  const EXTRA = window.EXTRA_LANGS || [];   // translations (Greek, German, Spanish...): own options, not part of 'all'

  const UI = {
    en: {
      title: 'Scattered Ideas', author: 'Azmi Zeibak', another: 'Another one', request: 'Request the book',
      formTitle: 'Request the book', lead: 'Leave your details and Azmi will send you the book by email.',
      name: 'Name', email: 'Email', edition: 'Edition', message: 'Message (optional)', send: 'Send request', sending: 'Sending…',
      editions: ['Trilingual (English, Hebrew, Arabic)', 'Arabic', 'Hebrew', 'English'],
      fine: 'Your details are used only to send you the book.',
      missing: 'Please fill in your name and a valid email address.', failed: 'The request could not be sent. Please try again in a moment.',
      doneTitle: 'Thank you', done: 'Your request was sent. Azmi will email you the book.', rights: 'All rights reserved.',
      turn: 'Turn the book over', turnBack: 'Back to the front', about: 'About the book', gallery: 'From the book',
      photo: 'Photo from the book', prev: 'Previous', next: 'Next', close: 'Close',
      review: 'According to ChatGPT', reviewSub: 'A reading of the book by artificial intelligence',
      more: 'Read the whole review', less: 'Show less',
      authorPhotos: "Photos of Azmi Zeibak"
    },
    ar: {
      title: 'أفكار متناثرة', author: 'عزمي زيبق', another: 'فكرة أخرى', request: 'اطلب الكتاب',
      formTitle: 'اطلب الكتاب', lead: 'اترك تفاصيلك وسيرسل لك عزمي الكتاب بالبريد الإلكتروني.',
      name: 'الاسم', email: 'البريد الإلكتروني', edition: 'النسخة', message: 'رسالة (اختياري)', send: 'أرسل الطلب', sending: 'جارٍ الإرسال…',
      editions: ['ثلاثية اللغة (إنجليزي، عبري، عربي)', 'عربي', 'عبري', 'إنجليزي', "يوناني"],
      fine: 'تُستخدم تفاصيلك فقط لإرسال الكتاب إليك.',
      missing: 'يرجى كتابة اسمك وبريد إلكتروني صحيح.', failed: 'تعذّر إرسال الطلب. يرجى المحاولة بعد قليل.',
      doneTitle: 'شكرًا لك', done: 'وصل طلبك، وسيرسل لك عزمي الكتاب بالبريد الإلكتروني.', rights: 'جميع الحقوق محفوظة.',
      turn: 'اقلب الكتاب', turnBack: 'إلى الغلاف الأمامي', about: 'عن الكتاب', gallery: 'من الكتاب',
      photo: 'صورة من الكتاب', prev: 'السابقة', next: 'التالية', close: 'إغلاق',
      review: 'بحسب ChatGPT', reviewSub: 'قراءة في الكتاب بقلم الذكاء الاصطناعي',
      more: 'اقرأ المراجعة كاملة', less: 'عرض أقل',
      authorPhotos: "صور عزمي زيبق"
    },
    he: {
      title: 'רעיונות מפוזרים', author: 'עזמי ז׳ייבק', another: 'עוד אחד', request: 'לבקשת הספר',
      formTitle: 'לבקשת הספר', lead: 'השאירו פרטים ועזמי ישלח לכם את הספר במייל.',
      name: 'שם', email: 'אימייל', edition: 'מהדורה', message: 'הודעה (לא חובה)', send: 'שליחת הבקשה', sending: 'שולח…',
      editions: ['תלת־לשונית (אנגלית, עברית, ערבית)', 'ערבית', 'עברית', 'אנגלית', "יוונית"],
      fine: 'הפרטים משמשים רק לשליחת הספר אליכם.',
      missing: 'נא למלא שם וכתובת אימייל תקינה.', failed: 'לא ניתן היה לשלוח את הבקשה. נסו שוב בעוד רגע.',
      doneTitle: 'תודה', done: 'הבקשה נשלחה. עזמי ישלח לכם את הספר במייל.', rights: 'כל הזכויות שמורות.',
      turn: 'הפכו את הספר', turnBack: 'חזרה לכריכה', about: 'על הספר', gallery: 'מתוך הספר',
      photo: 'תמונה מתוך הספר', prev: 'הקודמת', next: 'הבאה', close: 'סגירה',
      review: 'לפי ChatGPT', reviewSub: 'קריאה בספר מאת בינה מלאכותית',
      more: 'לקריאת הסקירה המלאה', less: 'הצג פחות',
      authorPhotos: "תמונות של עזמי ז׳ייבק"
    }
  };

  // translations: interface, edition names, language buttons, review (data/langs.js, written by build_site.py)
  const EDITION_OF = { all: 'Trilingual', ar: 'Arabic', he: 'Hebrew', en: 'English' };
  EXTRA.forEach(x => {
    DIR[x.code] = 'ltr';
    EDITIONS.push(x.edition);
    EDITION_OF[x.code] = x.edition;
    UI[x.code] = Object.assign({}, x.ui, { editions: x.ui.editions.slice(0, 4) });
    if (window.REVIEW && x.review) window.REVIEW[x.code] = x.review;
  });
  EXTRA.forEach(x => {
    ['en', 'ar', 'he'].forEach(k => UI[k].editions.push(x.edition_names[k] || x.button));
    EXTRA.forEach(y => UI[y.code].editions.push(y.code === x.code ? y.ui.editions[4] : x.button));
  });
  const langNav = document.getElementById('langs');
  EXTRA.forEach(x => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.lang = x.code; b.lang = x.code; b.textContent = x.button;
    langNav.appendChild(b);
  });

  // ------------------------------------------------------------------ language
  let lang = localStorage.getItem('si-lang');
  const CODES = ['all', 'en', 'he', 'ar', ...EXTRA.map(x => x.code)];
  if (!CODES.includes(lang)) {
    const nav = (navigator.language || 'en').slice(0, 2);
    lang = nav === 'iw' ? 'he' : nav !== 'en' && CODES.includes(nav) ? nav : 'all';
  }
  const shown = () => (lang === 'all' ? LANGS : [lang]);
  const ui = () => UI[lang === 'all' ? 'en' : lang];
  const $ = s => document.querySelector(s);
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function setLang(l) {
    lang = l;
    localStorage.setItem('si-lang', l);
    const u = ui();
    const doc = document.documentElement;
    doc.lang = l === 'all' ? 'en' : l;
    doc.dir = l === 'all' ? 'ltr' : DIR[l];
    $('#brand').textContent = u.title;
    $('#byline-name').textContent = u.author;
    $('#byline').title = u.authorPhotos || '';
    $('#byline').setAttribute('aria-label', u.authorPhotos || u.author);
    $('#another').textContent = u.another;
    $('#request').textContent = u.request;
    $('#cover').src = `img/cover_${l}.jpg`;
    $('#cover').alt = `${u.title}, ${u.author}`;
    $('#back').src = `img/back_${l}.jpg`;
    $('#about-title').textContent = u.about;
    $('#gallery-title').textContent = u.gallery;
    $('#lb-prev').setAttribute('aria-label', u.prev);
    $('#lb-next').setAttribute('aria-label', u.next);
    $('#lb-close').setAttribute('aria-label', u.close);
    document.querySelectorAll('#thumbs img').forEach((im, i) => { im.alt = `${u.photo} ${i + 1}/${PHOTOS.length}`; });
    flip(book.classList.contains('flipped'));
    renderAbout();
    renderReview();
    $('#rights').innerHTML = shown().map(k => `<p lang="${k}" dir="${DIR[k]}">© 2027 ${UI[k].author}. ${UI[k].rights}</p>`).join('');
    $('#req-title').textContent = u.formTitle;
    $('#req-lead').textContent = u.lead;
    $('#l-name').textContent = u.name;
    $('#l-email').textContent = u.email;
    $('#l-edition').textContent = u.edition;
    $('#l-message').textContent = u.message;
    $('#req-send').textContent = u.send;
    $('#req-fine').textContent = u.fine;
    $('#done-title').textContent = u.doneTitle;
    $('#done-text').textContent = u.done;
    const sel = $('#edition');
    const keep = sel.value || EDITION_OF[l];
    sel.innerHTML = EDITIONS.map((v, i) => `<option value="${v}">${esc(u.editions[i])}</option>`).join('');
    sel.value = keep;
    document.title = `${u.title} · ${u.author}`;
    document.querySelectorAll('#langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
    if (current) render(current);
  }
  $('#langs').addEventListener('click', ev => {
    const b = ev.target.closest('button[data-lang]');
    if (b && b.dataset.lang !== lang) setLang(b.dataset.lang);
  });

  // ------------------------------------------------------------------ quotes
  let current = null, bag = [];
  function pick() {
    if (!bag.length) {
      bag = QUOTES.slice();
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
      if (current && bag[bag.length - 1] === current) bag.unshift(bag.pop());
    }
    return bag.pop();
  }
  function render(q) {
    const langs = shown();
    const size = Math.max(...langs.map(l => q[l].join(' ').length));
    const fig = $('#quote');
    fig.className = 'quote' + (langs.length > 1 ? ' multi' : '') + (q.h ? ' head' : '') + (size > 180 ? ' long' : '');
    fig.innerHTML = `<a class="num" href="#${q.n}">${q.n}</a>` + langs.map(l =>
      `<blockquote class="tx" lang="${l}" dir="${DIR[l]}" style="margin:0">${q[l].map(p => `<p>${esc(p)}</p>`).join('')}</blockquote>`).join('');
  }
  function show(q, animate) {
    current = q;
    history.replaceState(null, '', '#' + q.n);
    const fig = $('#quote');
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { render(q); return; }
    fig.classList.add('out');
    setTimeout(() => { render(q); fig.classList.remove('out'); }, 220);
  }
  $('#another').addEventListener('click', () => show(pick(), true));
  document.addEventListener('keydown', ev => {
    if (ev.target.closest('input, textarea, select, dialog') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'r' || ev.key === 'R' || ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') show(pick(), true);
  });

  // ------------------------------------------------------------------ cover: turn the book over
  const book = $('#book');
  function flip(on) {
    const f = on === undefined ? !book.classList.contains('flipped') : on;
    book.classList.toggle('flipped', f);
    book.setAttribute('aria-pressed', f);
    book.setAttribute('aria-label', f ? ui().turnBack : ui().turn);
    $('#turn-label').textContent = f ? ui().turnBack : ui().turn;
  }
  book.addEventListener('click', () => flip());
  $('#turn').addEventListener('click', () => flip());

  // ------------------------------------------------------------------ about the book (back-cover text)
  function renderAbout() {
    const A = window.ABOUT;
    if (!A) return;
    const langs = shown();
    const blurb = lang === 'all' ? A.blurb3 : A.blurb1;
    const body = $('#about-body');
    body.className = 'about-body' + (langs.length > 1 ? ' multi' : '');
    body.innerHTML = langs.map(l => `<div class="col" lang="${l}" dir="${DIR[l]}">` +
      `<p class="bq">${esc(A.quote[l])}</p><p>${esc(blurb[l])}</p></div>`).join('');
  }

  // ------------------------------------------------------------------ review by ChatGPT
  let reviewOpen = false;
  function renderReview() {
    const R = window.REVIEW;
    if (!R) { $('#review').hidden = true; return; }
    const u = ui(), langs = shown();
    $('#review-title').textContent = u.review;
    $('#review-sub').textContent = u.reviewSub;
    const body = $('#review-body');
    body.className = 'review-body' + (langs.length > 1 ? ' multi' : '') + (reviewOpen ? ' open' : '');
    body.innerHTML = langs.map(l => {
      const r = R[l];
      return `<div class="col" lang="${l}" dir="${DIR[l]}"><p class="intro">${esc(r.intro)}</p><div class="more">` +
        `<h3>${esc(r.themesTitle)}</h3><ul>${r.themes.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join('')}</ul>` +
        `<p class="closing">${esc(r.closing)}</p></div></div>`;
    }).join('');
    const t = $('#review-toggle');
    t.textContent = reviewOpen ? u.less : u.more;
    t.setAttribute('aria-expanded', reviewOpen);
  }
  $('#review-toggle').addEventListener('click', () => {
    reviewOpen = !reviewOpen;
    renderReview();
    if (!reviewOpen) $('#review').scrollIntoView({ block: 'start', behavior: 'smooth' });
  });

  // ------------------------------------------------------------------ photo gallery
  const PHOTOS = window.PHOTOS || [];
  const lb = $('#lb'), lbImg = $('#lb-img');
  let li = 0, x0 = null, swiped = false;
  if (!PHOTOS.length) $('#gallery').hidden = true;
  $('#thumbs').innerHTML = PHOTOS.map((p, i) =>
    `<button type="button" class="thumb" data-i="${i}"><img src="${p.thumb}" alt="" loading="lazy"></button>`).join('');
  const AUTHOR_PHOTOS = window.AUTHOR_PHOTOS || [];   // portraits of the author: click his name in the header
  let set = PHOTOS, isAuthor = false;                 // which photos the viewer is showing
  function lbShow(i) {
    li = (i + set.length) % set.length;
    lbImg.src = set[li].src;
    lbImg.alt = `${isAuthor ? ui().author : ui().photo} ${li + 1}/${set.length}`;
    $('#lb-count').textContent = `${li + 1} / ${set.length}`;
    [li + 1, li - 1].forEach(k => { new Image().src = set[(k + set.length) % set.length].src; });
  }
  const rtl = () => document.documentElement.dir === 'rtl';
  $('#thumbs').addEventListener('click', ev => {
    const b = ev.target.closest('.thumb');
    if (!b) return;
    set = PHOTOS; isAuthor = false;
    lbShow(+b.dataset.i);
    lb.showModal();
  });
  if (AUTHOR_PHOTOS.length) {
    $('#byline').addEventListener('click', () => { set = AUTHOR_PHOTOS; isAuthor = true; lbShow(0); lb.showModal(); });
    setTimeout(() => $('#byline').classList.add('hint'), 3000);     // one soft pulse around the photo, once per visit
  } else {
    $('#byline').disabled = true;
    $('#byline .avatar').hidden = true;
  }
  $('#lb-prev').addEventListener('click', () => lbShow(li - 1));
  $('#lb-next').addEventListener('click', () => lbShow(li + 1));
  $('#lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', ev => {
    if (swiped) { swiped = false; return; }
    if (ev.target === lb || ev.target.id === 'lb-stage') lb.close();
  });
  lb.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowRight') { ev.preventDefault(); lbShow(li + (rtl() ? -1 : 1)); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); lbShow(li + (rtl() ? 1 : -1)); }
  });
  lb.addEventListener('pointerdown', ev => { x0 = ev.clientX; });
  lb.addEventListener('pointerup', ev => {
    if (x0 === null) return;
    const dx = ev.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) { swiped = true; lbShow(li + ((dx < 0) !== rtl() ? 1 : -1)); }
  });

  // ------------------------------------------------------------------ request form
  const dlg = $('#req'), form = $('#req-form'), err = $('#req-err'), send = $('#req-send');
  $('#request').addEventListener('click', () => {
    form.hidden = false;
    $('#req-done').hidden = true;
    err.hidden = true;
    dlg.showModal();
    form.elements.name.focus();
  });
  $('#req-close').addEventListener('click', () => dlg.close());
  $('#done-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', ev => { if (ev.target === dlg) dlg.close(); });
  form.addEventListener('input', ev => {
    if (ev.target.getAttribute('aria-invalid') === 'true') ev.target.removeAttribute('aria-invalid');
    if (!form.querySelector('[aria-invalid=true]')) err.hidden = true;
  });

  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const u = ui();
    const f = form.elements;
    const name = f.name.value.trim(), email = f.email.value.trim();
    const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    f.name.setAttribute('aria-invalid', !name);
    f.email.setAttribute('aria-invalid', !okEmail);
    if (!name || !okEmail) { err.textContent = u.missing; err.hidden = false; return; }
    if (f.botcheck.checked) return;
    err.hidden = true;
    send.disabled = true;
    send.textContent = u.sending;
    const payload = {
      access_key: WEB3FORMS_KEY,
      subject: `Book request: ${name} (${f.edition.value})`,
      from_name: 'Scattered Ideas website',
      replyto: email,
      name,
      email,
      edition: f.edition.value,
      message: f.message.value.trim() || '-',
      'site language': lang === 'all' ? 'Trilingual (English, Hebrew, Arabic)' : EDITION_OF[lang],
      botcheck: ''
    };
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload)
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || !data.success) throw new Error(data.message || r.status);
      form.reset();
      form.hidden = true;
      $('#req-done').hidden = false;
    } catch (e) {
      console.error('request failed', e);
      err.textContent = u.failed;
      err.hidden = false;
    } finally {
      send.disabled = false;
      send.textContent = u.send;
    }
  });

  // ------------------------------------------------------------------ start
  setLang(lang);
  const fromLink = QUOTES.find(q => '#' + q.n === location.hash);
  show(fromLink || pick(), false);
  window.addEventListener('hashchange', () => {
    const q = QUOTES.find(x => '#' + x.n === location.hash);
    if (q && q !== current) show(q, true);
  });
})();
