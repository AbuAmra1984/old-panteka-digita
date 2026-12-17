/* Old Panteka Digital — prototype interactions only (no data, no storage). */
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // Drawer (mobile menu)
  var drawer = $('#drawer');
  $$('[data-open-drawer]').forEach(function (b) {
    b.addEventListener('click', function () { drawer.classList.add('open'); b.setAttribute('aria-expanded', 'true'); var f = $('a,button', drawer); if (f) f.focus(); });
  });
  $$('[data-close-drawer]').forEach(function (b) {
    b.addEventListener('click', function () { drawer.classList.remove('open'); $$('[data-open-drawer]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); }); });
  });

  // Generic toggles: data-toggle="#id" toggles .open
  $$('[data-toggle]').forEach(function (b) {
    b.addEventListener('click', function () { var t = $(b.getAttribute('data-toggle')); if (!t) return; var o = t.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  });

  // Tabs: [role=tablist] > [role=tab][aria-controls]
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.setAttribute('aria-selected', 'false'); var p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.hidden = true; });
        tab.setAttribute('aria-selected', 'true');
        var p = document.getElementById(tab.getAttribute('aria-controls')); if (p) p.hidden = false;
      });
    });
  });

  // Modals
  $$('[data-modal]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); var m = $(b.getAttribute('data-modal')); if (m) { m.classList.add('open'); var f = $('input,textarea,button', m); if (f) f.focus(); } }); });
  $$('[data-close-modal]').forEach(function (b) { b.addEventListener('click', function () { b.closest('.modal').classList.remove('open'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { $$('.modal.open,.drawer.open').forEach(function (m) { m.classList.remove('open'); }); } });

  // Choice tiles (single select within a .choice-grid)
  $$('.choice-grid[data-single]').forEach(function (g) {
    $$('.choice', g).forEach(function (c) { c.addEventListener('click', function (e) { if (c.tagName === 'BUTTON') e.preventDefault(); $$('.choice', g).forEach(function (x) { x.classList.remove('is-selected'); x.setAttribute('aria-pressed', 'false'); }); c.classList.add('is-selected'); c.setAttribute('aria-pressed', 'true'); }); });
  });

  // Chips toggle
  $$('.chip[data-chip]').forEach(function (c) { c.addEventListener('click', function () { c.classList.toggle('is-on'); c.setAttribute('aria-pressed', c.classList.contains('is-on')); }); });

  // Language switch demo: swaps text of [data-ha] elements (DRAFT Hausa, needs native review)
  $$('.lang-switch a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var lang = a.getAttribute('data-lang');
      $$('.lang-switch a').forEach(function (x) { x.setAttribute('aria-current', x.getAttribute('data-lang') === lang ? 'true' : 'false'); });
      document.documentElement.lang = lang === 'ha' ? 'ha' : 'en';
      $$('[data-ha]').forEach(function (el) {
        if (!el.hasAttribute('data-en')) el.setAttribute('data-en', el.textContent);
        el.textContent = lang === 'ha' ? el.getAttribute('data-ha') : el.getAttribute('data-en');
      });
    });
  });

  // "Listen" audio help — prototype stub
  $$('[data-listen]').forEach(function (b) { b.addEventListener('click', function () { alert('Prototype: this would play a short recorded voice explanation of this page/step (Hausa or English).'); }); });
})();
