/* BIMNEXUS website – menu, lightbox, tabs, reveal, and the e-mail verified download. */
(function () {
  'use strict';

  // Supabase project URL + PUBLISHABLE key (public by design; never put a secret / service_role key here).
  var CLOUD = { url: 'https://ysivimluphavmqtqyofm.supabase.co', key: 'sb_publishable_oueHiQ9ff5GptaetLY5zng_M41Lv6Lk' };
  var REPO = 'sathihs0023-cloud/bimnexus-revit';
  var SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  var SITE_URL = 'https://sathihs0023-cloud.github.io/bimnexus-revit/';
  var FALLBACK_URL = 'https://github.com/' + REPO + '/releases/latest';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- menu ---------- */
  var nav = $('#nav');
  $('#menuBtn').addEventListener('click', function () { nav.classList.toggle('open'); });
  $$('#navlinks a').forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); }); });

  /* ---------- lightbox ---------- */
  var lb = $('#lb'), lbi = lb.querySelector('img'), lbv = lb.querySelector('video');
  function closeLb() {
    lb.classList.remove('open');
    if (lbv) { lbv.pause(); lbv.removeAttribute('src'); lbv.load(); lbv.hidden = true; }
    lbi.hidden = false;
  }
  $$('img[data-lb]').forEach(function (i) {
    i.addEventListener('click', function () { lbi.hidden = false; if (lbv) lbv.hidden = true; lbi.src = i.currentSrc || i.src; lbi.alt = i.alt; lb.classList.add('open'); });
  });
  lb.addEventListener('click', function (e) { if (e.target !== lbv) closeLb(); });

  /* ---------- demo videos: load + play only while on screen ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var vids = $$('.vid video[data-src]');
  function ensureSrc(v) { if (!v.getAttribute('src')) { v.src = v.dataset.src; } }
  if ('IntersectionObserver' in window && !reduce) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && e.intersectionRatio >= 0.35) { ensureSrc(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else if (!v.paused) v.pause();
      });
    }, { threshold: [0, 0.35] });
    vids.forEach(function (v) { vio.observe(v); });
  }
  $$('.vid').forEach(function (box) {
    box.addEventListener('click', function () {
      var v = box.querySelector('video'); if (!v || !lbv) return;
      v.pause();
      lbi.hidden = true; lbv.hidden = false;
      lbv.poster = v.poster; lbv.src = v.dataset.src; lbv.setAttribute('aria-label', v.getAttribute('aria-label') || 'Demo');
      lb.classList.add('open');
      var p = lbv.play(); if (p && p.catch) p.catch(function () {});
    });
  });

  /* ---------- tabs ---------- */
  var tabs = $$('.tabs [role="tab"]');
  tabs.forEach(function (t, idx) {
    t.addEventListener('click', function () { selectTab(idx); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); selectTab((idx + 1) % tabs.length, true); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); selectTab((idx - 1 + tabs.length) % tabs.length, true); }
    });
  });
  function selectTab(n, focus) {
    tabs.forEach(function (t, i) {
      var on = i === n;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', on);
    });
    if (focus) tabs[n].focus();
  }

  /* ---------- tool showcase: list on the left, one panel at a time ---------- */
  $$('[data-tabs]').forEach(function (box) {
    var bs = $$('[role="tab"]', box), ps = $$('.sc-p', box);
    function pick(n, focus) {
      bs.forEach(function (b, i) { var on = i === n; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
      ps.forEach(function (p, i) {
        var on = i === n, v = p.querySelector('video');
        p.classList.toggle('on', on);
        if (v) { if (on && !reduce) { ensureSrc(v); var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause(); }
      });
      if (focus) bs[n].focus();
      if (window.innerWidth <= 1024) bs[n].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    }
    bs.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(i); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); pick((i + 1) % bs.length, true); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); pick((i - 1 + bs.length) % bs.length, true); }
      });
      b.tabIndex = i === 0 ? 0 : -1;
    });
  });

  /* ---------- hero: rotating verb ---------- */
  (function () {
    var w = $('.rot-w'); if (!w || reduce) return;
    var words = ['tag', 'dimension', 'sheet', 'colour', 'check'], i = 0;
    setInterval(function () {
      w.classList.add('out');
      setTimeout(function () {
        i = (i + 1) % words.length; w.textContent = words[i];
        w.classList.remove('out'); w.classList.add('in0');
        requestAnimationFrame(function () { requestAnimationFrame(function () { w.classList.remove('in0'); }); });
      }, 350);
    }, 2200);
  })();

  /* ---------- count-up numbers and the typed CTA line, once each when seen ---------- */
  (function () {
    var nums = $$('[data-count]'), typed = $$('.type[data-type]');
    if (!('IntersectionObserver' in window) || reduce) return;
    function count(el) {
      var to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '', t0 = null;
      function step(ts) { if (!t0) t0 = ts; var p = Math.min(1, (ts - t0) / 1200), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e) + suf; if (p < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    }
    function type(el) {
      var full = el.getAttribute('data-type'), n = 0; el.textContent = ''; el.classList.add('on');
      var t = setInterval(function () { n++; el.textContent = full.slice(0, n); if (n >= full.length) { clearInterval(t); setTimeout(function () { el.classList.remove('on'); }, 1600); } }, 55);
    }
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; io2.unobserve(e.target); if (e.target.hasAttribute('data-count')) count(e.target); else type(e.target); });
    }, { threshold: .6 });
    nums.concat(typed).forEach(function (el) { io2.observe(el); });
  })();

  /* ---------- copy ---------- */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.getElementById(b.dataset.copy).innerText.replace(/^Copy\s*/, '');
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); });
    });
  });

  /* ---------- reveal ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1 });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- latest release (version label + setup file) ---------- */
  var release = null, releaseP = null;
  function getRelease() {
    if (releaseP) return releaseP;
    releaseP = fetch('https://api.github.com/repos/' + REPO + '/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.tag_name) return null;
        var assets = (d.assets || []).filter(function (a) { return /\.exe$/i.test(a.name); });
        var a = assets.filter(function (x) { return /setup/i.test(x.name); })[0] || assets[0];
        release = { version: String(d.tag_name).replace(/^v/i, ''), url: a ? a.browser_download_url : null, file: a ? a.name : null, size: a ? a.size : 0 };
        $$('.js-ver').forEach(function (e) { e.textContent = release.version; });
        return release;
      })
      .catch(function () { return null; });
    return releaseP;
  }
  getRelease();

  /* ---------- download dialog ---------- */
  var modal = $('#dl'), s1 = $('#s1'), s2 = $('#s2'), s3 = $('#s3');
  var sb = null, sbP = null, lastFocus = null, cooldownT = null, data = null, busy = false;
  var KEEP = 'bnx-download-form';

  function loadSupabase() {
    if (sbP) return sbP;
    sbP = new Promise(function (res, rej) {
      if (window.supabase) return res();
      var s = document.createElement('script');
      s.src = SUPABASE_JS; s.async = true; s.crossOrigin = 'anonymous';
      s.onload = function () { res(); };
      s.onerror = function () { sbP = null; rej(new Error('Could not load the sign-in library. Check your connection and try again.')); };
      document.head.appendChild(s);
    }).then(function () {
      // Session kept in memory only, under its own key: never touches an admin session on the same site.
      sb = window.supabase.createClient(CLOUD.url, CLOUD.key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'bnx-website-download' }
      });
      return sb;
    });
    return sbP;
  }

  function show(step) {
    s1.hidden = step !== 1; s2.hidden = step !== 2; s3.hidden = step !== 3;
    $('#p1').classList.toggle('on', step >= 1); $('#p2').classList.toggle('on', step >= 2); $('#p3').classList.toggle('on', step >= 3);
    [1, 2, 3].forEach(function (n) {
      var li = $('#st' + n);
      li.classList.toggle('on', n === step); li.classList.toggle('ok', n < step || step === 3);
      if (n === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
  }

  /* chips: a row of buttons that writes one value into a hidden input */
  function setChip(id, val) {
    $('#' + id).value = val || '';
    $$('.pick[data-for="' + id + '"] button').forEach(function (b) { b.setAttribute('aria-pressed', b.textContent === val ? 'true' : 'false'); });
  }
  $$('.pick').forEach(function (g) {
    var id = g.getAttribute('data-for');
    $$('button', g).forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { setChip(id, b.textContent); g.classList.remove('bad'); });
    });
  });

  $$('#fName, #fEmail').forEach(function (f) { f.addEventListener('input', function () { f.classList.remove('bad'); }); });

  /* code boxes: one digit each; paste, arrows and backspace move between them */
  var OTP_LEN = 6, otpT = null, boxes = $('#otpBoxes');
  function otpInputs() { return $$('input', boxes); }
  function otpBuild(n) {
    boxes.innerHTML = '';
    for (var i = 0; i < n; i++) {
      var b = document.createElement('input');
      b.inputMode = 'numeric'; b.maxLength = 2; b.autocomplete = i === 0 ? 'one-time-code' : 'off';
      b.setAttribute('aria-label', 'Digit ' + (i + 1));
      boxes.appendChild(b);
    }
  }
  function otpValue() { return otpInputs().map(function (b) { return b.value; }).join(''); }
  function otpSync() {
    otpInputs().forEach(function (b) { b.classList.toggle('fill', !!b.value); });
    $('#fCode').value = otpValue();
    boxes.classList.remove('bad', 'good');
    clearTimeout(otpT);
    if (otpInputs().every(function (b) { return b.value; })) otpT = setTimeout(function () { if (!busy && !s2.hidden) s2.requestSubmit ? s2.requestSubmit() : $('#b2').click(); }, 450);
  }
  function otpFill(digits, from) {
    digits = digits.replace(/\D/g, '').slice(0, 10);
    if (!digits) return;
    var need = (from || 0) + digits.length;
    if (need > otpInputs().length && need <= 10) {           // a longer code than the boxes: grow to fit it
      var keep = otpValue(); otpBuild(need); otpInputs().forEach(function (b, i) { b.value = keep[i] || ''; });
    }
    var ins = otpInputs();
    for (var i = 0; i < digits.length && from + i < ins.length; i++) ins[from + i].value = digits[i];
    var next = Math.min(from + digits.length, ins.length - 1);
    ins[next].focus(); ins[next].select();
    otpSync();
  }
  function otpReset() { otpBuild(OTP_LEN); $('#fCode').value = ''; boxes.classList.remove('bad', 'good'); }
  boxes.addEventListener('input', function (e) {
    var ins = otpInputs(), i = ins.indexOf(e.target); if (i < 0) return;
    var v = e.target.value.replace(/\D/g, '');
    e.target.value = '';
    otpFill(v, i);
    if (!v) otpSync();
  });
  boxes.addEventListener('focusin', function (e) { if (e.target.tagName === 'INPUT') e.target.select(); });
  boxes.addEventListener('keydown', function (e) {
    var ins = otpInputs(), i = ins.indexOf(e.target); if (i < 0) return;
    if (/^\d$/.test(e.key) && i === ins.length - 1 && ins.length < 10 && ins.every(function (x) { return x.value; })) {
      e.preventDefault(); otpFill(e.key, ins.length); return;   // an 8-digit code typed by hand: add a box
    }
    if (e.key === 'Backspace' && !e.target.value && i > 0) { e.preventDefault(); ins[i - 1].value = ''; ins[i - 1].focus(); otpSync(); }
    else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); ins[i - 1].focus(); }
    else if (e.key === 'ArrowRight' && i < ins.length - 1) { e.preventDefault(); ins[i + 1].focus(); }
  });
  boxes.addEventListener('paste', function (e) {
    var t = (e.clipboardData || window.clipboardData).getData('text') || '';
    if (!/\d/.test(t)) return;
    e.preventDefault();
    otpInputs().forEach(function (b) { b.value = ''; });
    otpFill(t, 0);
  });
  otpReset();
  function msg(el, text, kind) { el.textContent = text || ''; el.className = 'msg' + (kind ? ' ' + kind : ''); }
  function setBusy(btn, on, label) {
    busy = on; btn.disabled = on;
    if (on) { btn.dataset.html = btn.innerHTML; btn.innerHTML = '<span class="spin"></span>' + label; }
    else if (btn.dataset.html) { btn.innerHTML = btn.dataset.html; }
  }

  function open(e) {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    nav.classList.remove('open');
    try {
      var kept = JSON.parse(localStorage.getItem(KEEP) || 'null');
      if (kept) { $('#fName').value = kept.n || ''; $('#fEmail').value = kept.e || ''; $('#fCompany').value = kept.c || ''; setChip('fDept', kept.d); setChip('fPurpose', kept.p); }
    } catch (x) { /* storage blocked: start empty */ }
    msg($('#m1')); msg($('#m2'));
    show(1);
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { ($('#fName').value ? $('#fEmail') : $('#fName')).focus(); }, 50);
    loadSupabase().catch(function () {});
    getRelease();
  }
  function close() {
    if (busy) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-download]').forEach(function (a) { a.addEventListener('click', open); });
  $$('[data-close]', modal).forEach(function (b) { b.addEventListener('click', close); });
  modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (lb.classList.contains('open')) closeLb();
    else if (modal.classList.contains('open')) close();
  });

  if (location.hash === '#download') { setTimeout(function () { open(); history.replaceState(null, '', location.pathname); }, 300); }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // step 1: details -> send code
  s1.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var d = {
      name: $('#fName').value.trim(), email: $('#fEmail').value.trim().toLowerCase(),
      company: $('#fCompany').value.trim(), dept: $('#fDept').value, purpose: $('#fPurpose').value
    };
    var m1 = $('#m1');
    $$('#s1 .bad').forEach(function (x) { x.classList.remove('bad'); });
    if (d.name.length < 2) { msg(m1, 'Please enter your full name.', 'err'); $('#fName').classList.add('bad'); $('#fName').focus(); return; }
    if (!EMAIL_RE.test(d.email)) { msg(m1, 'Please enter a valid e-mail address.', 'err'); $('#fEmail').classList.add('bad'); $('#fEmail').focus(); return; }
    if (!d.dept) { msg(m1, 'Please choose your department.', 'err'); $('.pick[data-for="fDept"]').classList.add('bad'); $('.pick[data-for="fDept"] button').focus(); return; }
    if (!d.purpose) { msg(m1, 'Please choose a purpose.', 'err'); $('.pick[data-for="fPurpose"]').classList.add('bad'); $('.pick[data-for="fPurpose"] button').focus(); return; }
    if (!$('#fAgree').checked) { msg(m1, 'Please tick the box to agree.', 'err'); return; }
    try { localStorage.setItem(KEEP, JSON.stringify({ n: d.name, e: d.email, c: d.company, d: d.dept, p: d.purpose })); } catch (x) { /* ignore */ }
    data = d;
    var b = $('#b1');
    setBusy(b, true, 'Sending…'); msg(m1);
    sendCode().then(function () {
      setBusy(b, false);
      $('#sentTo').textContent = d.email;
      otpReset(); msg($('#m2'));
      show(2); startCooldown();
      setTimeout(function () { otpInputs()[0].focus(); }, 50);
    }).catch(function (err) { setBusy(b, false); msg(m1, friendly(err), 'err'); });
  });

  function sendCode() {
    return loadSupabase().then(function (client) {
      return client.auth.signInWithOtp({
        email: data.email,
        options: { shouldCreateUser: true, emailRedirectTo: SITE_URL, data: { full_name: data.name } }
      });
    }).then(function (r) { if (r && r.error) throw r.error; });
  }

  function startCooldown() {
    var btn = $('#resend'), left = 60;
    clearInterval(cooldownT);
    var t = function () { return 'Resend in 0:' + (left < 10 ? '0' : '') + left; };
    btn.disabled = true; btn.textContent = t();
    cooldownT = setInterval(function () {
      left -= 1;
      if (left <= 0) { clearInterval(cooldownT); btn.disabled = false; btn.textContent = 'Resend code'; }
      else btn.textContent = t();
    }, 1000);
  }
  $('#resend').addEventListener('click', function () {
    if (busy || !data) return;
    msg($('#m2'), 'Sending a new code…');
    sendCode().then(function () { msg($('#m2'), 'A new code is on its way.', 'ok'); startCooldown(); })
      .catch(function (err) { msg($('#m2'), friendly(err), 'err'); });
  });
  $('#back').addEventListener('click', function () { if (!busy) { show(1); $('#fEmail').focus(); } });

  // step 2: verify code -> save details -> download
  s2.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    clearTimeout(otpT);
    var code = otpValue(), m2 = $('#m2'), b = $('#b2');
    if (code.length < 6) { msg(m2, 'Enter the code from the e-mail.', 'err'); var empty = otpInputs().filter(function (x) { return !x.value; })[0]; if (empty) empty.focus(); return; }
    setBusy(b, true, 'Checking…'); msg(m2);
    var client;
    loadSupabase().then(function (c) {
      client = c;
      return client.auth.verifyOtp({ email: data.email, token: code, type: 'email' });
    }).then(function (r) {
      if (r && r.error) throw r.error;
      return getRelease();
    }).then(function (rel) {
      return client.rpc('bn_record_download', {
        p_name: data.name, p_company: data.company || null, p_department: data.dept,
        p_purpose: data.purpose, p_version: rel ? rel.version : null, p_user_agent: (navigator.userAgent || '').slice(0, 300)
      }).then(function (r) { if (r && r.error) throw r.error; return rel; });
    }).then(function (rel) {
      client.auth.signOut({ scope: 'local' }).catch(function () {});
      setBusy(b, false);
      boxes.classList.add('good');
      setTimeout(function () { startDownload(rel); }, 350);
    }).catch(function (err) {
      setBusy(b, false);
      msg(m2, friendly(err), 'err');
      if (/wrong or has expired/.test(friendly(err))) {
        boxes.classList.remove('bad'); void boxes.offsetWidth; boxes.classList.add('bad');
        var ins = otpInputs(); ins[ins.length - 1].focus(); ins[ins.length - 1].select();
      }
    });
  });

  function startDownload(rel) {
    var url = rel && rel.url ? rel.url : FALLBACK_URL;
    $('#fileName').textContent = (rel && rel.file ? rel.file : 'BIMNEXUS setup') + (rel && rel.size ? ' · ' + Math.round(rel.size / 1048576) + ' MB' : '');
    $('#again').href = url;
    show(3);
    if (rel && rel.url) window.location.href = url;          // GitHub sends the .exe as a download; this page stays open
    else window.open(url, '_blank', 'noopener');               // GitHub API not reachable: open the release page
  }

  function friendly(err) {
    var m = String((err && (err.message || err.error_description)) || err || '');
    var status = err && err.status;
    if (/signups? (are )?not allowed|signup.*disabled/i.test(m)) return 'Downloads are paused right now. Please try again later.';
    if (status === 429 || /rate limit|too many|only request this after/i.test(m)) return 'Too many requests. Please wait a minute and try again.';
    if (/expired|invalid|otp|token/i.test(m)) return 'That code is wrong or has expired. Check the e-mail or press Resend code.';
    if (/Failed to fetch|NetworkError|load/i.test(m)) return 'Could not reach the server. Check your connection and try again.';
    if (/bn_record_download|function|schema cache/i.test(m)) return 'Your e-mail is verified, but your details could not be saved. Please try again later.';
    return m ? 'Something went wrong: ' + m : 'Something went wrong. Please try again.';
  }
})();
