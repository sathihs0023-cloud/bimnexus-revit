/* BIMNEXUS – release notes page: reads GitHub Releases and renders them safely (no innerHTML from data). */
(function () {
  'use strict';
  var REPO = 'sathihs0023-cloud/bimnexus-revit';
  // Notes that were published wrong on GitHub; shown here instead.
  var OVERRIDE = { '1.57.1': 'Bug fixes.' };

  var nav = document.getElementById('nav');
  var btn = document.getElementById('menuBtn');
  if (btn) btn.addEventListener('click', function () { nav.classList.toggle('open'); });

  var list = document.getElementById('list');
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  // inline: **bold**, `code`, [text](https://…)
  function inline(parent, text) {
    var re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g, last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) parent.appendChild(document.createTextNode(text.slice(last, m.index)));
      var t = m[0];
      if (t.charAt(0) === '*') parent.appendChild(el('b', null, t.slice(2, -2)));
      else if (t.charAt(0) === '`') parent.appendChild(el('code', null, t.slice(1, -1)));
      else {
        var k = t.indexOf('](');
        var a = el('a', null, t.slice(1, k)); a.href = t.slice(k + 2, -1); a.target = '_blank'; a.rel = 'noopener';
        parent.appendChild(a);
      }
      last = m.index + t.length;
    }
    if (last < text.length) parent.appendChild(document.createTextNode(text.slice(last)));
  }

  function markdown(md) {
    var box = el('div', 'rel-b'), ul = null, para = null;
    String(md || '').replace(/\r/g, '').split('\n').forEach(function (raw) {
      var line = raw.trim();
      if (!line) { ul = null; para = null; return; }
      var h = /^(#{1,6})\s+(.*)$/.exec(line);
      if (h) { ul = null; para = null; var hx = el(h[1].length <= 2 ? 'h3' : 'h4'); inline(hx, h[2]); box.appendChild(hx); return; }
      var li = /^[-*]\s+(.*)$/.exec(line);
      if (li) { para = null; if (!ul) { ul = el('ul'); box.appendChild(ul); } var item = el('li'); inline(item, li[1]); ul.appendChild(item); return; }
      ul = null;
      if (!para) { para = el('p'); box.appendChild(para); } else para.appendChild(document.createTextNode(' '));
      inline(para, line);
    });
    return box;
  }

  function fmtDate(iso) {
    try { return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) { return ''; }
  }

  fetch('https://api.github.com/repos/' + REPO + '/releases?per_page=40', { headers: { Accept: 'application/vnd.github+json' } })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (rels) {
      rels = (rels || []).filter(function (r) { return !r.draft && !r.prerelease; });
      list.replaceChildren();
      if (!rels.length) { list.appendChild(el('p', 'cl-msg', 'No releases yet.')); return; }
      rels.forEach(function (r, i) {
        var ver = String(r.tag_name || '').replace(/^v/i, '');
        var card = el('article', 'rel' + (i === 0 ? ' latest' : ''));
        var head = el('div', 'rel-h');
        head.appendChild(el('h2', null, 'BIMNEXUS ' + ver));
        if (i === 0) head.appendChild(el('span', 'badge', 'Latest'));
        var t = el('time', null, fmtDate(r.published_at)); t.dateTime = r.published_at || ''; head.appendChild(t);
        card.appendChild(head);
        card.appendChild(markdown(OVERRIDE[ver] || r.body || 'Bug fixes and improvements.'));
        var f = el('div', 'rel-f');
        if (i === 0) { var d = el('a', 'btn btn-primary btn-sm', 'Download'); d.href = 'index.html#download'; f.appendChild(d); }
        if (/^https:\/\/github\.com\//.test(r.html_url || '')) { var g = el('a', 'btn btn-line btn-sm', 'View on GitHub'); g.href = r.html_url; f.appendChild(g); }
        card.appendChild(f);
        list.appendChild(card);
      });
    })
    .catch(function () {
      list.replaceChildren();
      var p = el('p', 'cl-msg', 'Could not load the release notes right now. ');
      var a = el('a', null, 'See them on GitHub'); a.href = 'https://github.com/' + REPO + '/releases'; a.style.color = 'var(--blue)';
      p.appendChild(a); list.appendChild(p);
    });
})();
