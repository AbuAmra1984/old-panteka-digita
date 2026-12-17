const fs = require('fs'), path = require('path');
const ICONS = require('./icons');
const OUT = '/home/user/old-panteka-digital/design/prototype';
const sprite = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('') + '</defs></svg>';
const icon = (n, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const MARK = (cls = 'brand-mark') => `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="5" fill="#0F1A2B"/><rect x="3" y="3" width="42" height="42" rx="3" fill="none" stroke="#2C3B54"/><circle cx="25" cy="20" r="9" fill="none" stroke="#fff" stroke-width="5"/><path d="M16 20v20" stroke="#fff" stroke-width="5" stroke-linecap="square"/><circle cx="35.5" cy="35.5" r="4.5" fill="#FF7A2E"/><path d="M36 10l3-3M39.5 14H43M33 7V3" stroke="#FF7A2E" stroke-width="2" stroke-linecap="round"/></svg>`;
const brand = (href = 'index.html') => `<a class="brand" href="${href}" aria-label="Old Panteka Digital — home">${MARK()}<span class="brand-word"><b>Old Panteka</b><i>DIGITAL</i></span></a>`;
const OPMDA = '../../assets/owner-supplied/opmda-logo.jpg';

const NAV = [
  ['home', 'index.html', 'Home', 'Gida', 'home'],
  ['market', 'marketplace.html', 'Marketplace', 'Kasuwa', 'market'],
  ['directory', 'directory.html', 'Artisans & Businesses', "Masu Sana'a", 'people'],
  ['skills', 'skills.html', 'Skills Hub', "Koyon Sana'a", 'skills'],
  ['news', 'news.html', 'News & Events', 'Labarai', 'news'],
  ['history', 'history.html', 'History', 'Tarihi', 'history'],
  ['leadership', 'leadership.html', 'Leadership', 'Shugabanci', 'shield'],
  ['about', 'about.html', 'About', 'Game da Mu', 'info'],
];
const cur = (a, k) => a === k ? ' aria-current="page"' : '';

function header(active) {
  return `
<a class="skip" href="#main">Skip to content</a>
<div class="proto-ribbon" role="note"><p>Design prototype — sample content, not real data · <a href="styleguide.html" style="color:inherit">Styleguide</a> · <a href="admin.html" style="color:inherit">Back-office (admin) preview</a></p></div>
<div class="utility"><div class="wrap">
  <div class="utility-left"><span class="hide-sm">${icon('pin','icon-sm')} Old Panteka Market, Kaduna</span><span class="hide-sm">${icon('phone','icon-sm')} Help desk: [number pending]</span><button class="listen-btn" type="button" data-listen>${icon('speaker','icon-sm')} <span data-ha="Saurara">Listen</span></button></div>
  <div class="utility-right"><a class="hide-sm" href="sell.html" data-ha="Ka sayar a nan">Sell on Old Panteka</a><a class="hide-sm" href="login.html" data-ha="Shiga">Sign in</a><div class="lang-switch" role="group" aria-label="Language"><a href="#" data-lang="en" aria-current="true" lang="en">EN</a><a href="#" data-lang="ha" aria-current="false" lang="ha">HA</a></div></div>
</div></div>
<header class="site-header"><div class="wrap">
  ${brand()}
  <nav class="main-nav" aria-label="Main"><ul>${NAV.filter(n => n[0] !== 'home').map(n => `<li><a href="${n[1]}"${cur(active, n[0])} data-ha="${n[3]}">${n[2]}</a></li>`).join('')}</ul></nav>
  <div class="header-actions">
    <a class="icon-btn" href="search.html" aria-label="Search">${icon('search')}</a>
    <a class="btn btn-sm hide-sm" href="dashboard.html">${icon('user','icon-sm')}<span data-ha="Shafina">Account</span></a>
    <button class="icon-btn menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="drawer" data-open-drawer>${icon('menu')}</button>
  </div>
</div></header>
<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menu"><div class="drawer-scrim" data-close-drawer></div><div class="drawer-panel">
  <div class="drawer-head">${brand()}<button class="icon-btn" type="button" aria-label="Close menu" data-close-drawer>${icon('close')}</button></div>
  <nav aria-label="Mobile">${NAV.map(n => `<a href="${n[1]}"${cur(active, n[0])}>${icon(n[4])}<span data-ha="${n[3]}">${n[2]}</span></a>`).join('')}
  <a href="search.html">${icon('search')}<span data-ha="Nema">Search</span></a></nav>
  <div class="stack" style="margin-top:24px"><a class="btn btn-block" href="dashboard.html">${icon('user')} My account</a><a class="btn btn-block btn-ghost" href="login.html">Sign in / Register</a></div>
</div></div>`;
}
function bottomBar(active) {
  const items = [['home','index.html','Home','home'],['market','marketplace.html','Market','market'],['search','search.html','Search','search'],['skills','skills.html','Skills','skills'],['dashboard','dashboard.html','Me','user']];
  return `<nav class="bottom-bar" aria-label="Quick">${items.map(i => `<a href="${i[1]}"${cur(active, i[0])}>${icon(i[3])}<span>${i[2]}</span></a>`).join('')}</nav>`;
}
function footer() {
  return `
<div class="pattern-band" aria-hidden="true"></div>
<footer class="site-footer"><div class="wrap">
  <div class="footer-grid">
    <div>
      ${brand()}
      <p>Connecting Skills, Innovation, Enterprise and Opportunity — the digital home of Old Panteka Market, Kaduna, Nigeria.</p>
      <div class="endorse" style="margin-top:20px"><img src="${OPMDA}" alt="Old Panteka Market Development Association emblem" width="64" height="64"><p><b>In partnership with OPMDA</b>Old Panteka Market Development Association · <span class="pending-figure">permission pending</span></p></div>
    </div>
    <div><h4>Explore</h4><ul><li><a href="marketplace.html">Marketplace</a></li><li><a href="directory.html">Artisans &amp; Businesses</a></li><li><a href="news.html">News</a></li><li><a href="events.html">Events</a></li><li><a href="history.html">History</a></li><li><a href="leadership.html">Leadership</a></li></ul></div>
    <div><h4>Skills Hub</h4><ul><li><a href="skills.html#apprenticeships">Apprenticeships</a></li><li><a href="siwes.html">SIWES &amp; attachment</a></li><li><a href="training.html">Training opportunities</a></li><li><a href="skills.html#innovation">Innovation &amp; enterprise</a></li></ul></div>
    <div><h4>Platform</h4><ul><li><a href="login.html">Sign in / Register</a></li><li><a href="dashboard.html">Sell on Old Panteka</a></li><li><a href="about.html#contact">Contact &amp; help desk</a></li><li><a href="about.html#privacy">Privacy (NDPA 2023)</a></li><li><a href="about.html#terms">Terms of use</a></li></ul></div>
  </div>
  <div class="footer-base"><span>© Old Panteka Digital · Design prototype for Gate 4 review — all names, figures and listings are samples.</span><span>Images marked PLACEHOLDER are not photographs of Old Panteka.</span></div>
</div></footer>`;
}
function expand(s) {
  return s
    .replace(/\{\{icon:([a-z]+)(?::([^}]+))?\}\}/g, (_, n, c) => icon(n, c || ''))
    .replace(/\{\{ph:([^|}]*)\|([^|}]*)(?:\|([a-z]+))?\}\}/g, (_, cls, cap, ic) => `<figure class="ph ${cls}">${ic ? icon(ic, 'ph-icon') : ''}<figcaption>Photo placeholder — ${cap}</figcaption></figure>`)
    .replace(/\{\{mark(?::([^}]+))?\}\}/g, (_, c) => MARK(c || 'brand-mark'))
    .replace(/\{\{brand\}\}/g, brand())
    .replace(/\{\{OPMDA\}\}/g, OPMDA);
}
const files = fs.readdirSync(path.join(__dirname, 'pages')).filter(f => f.endsWith('.html'));
for (const f of files) {
  let src = fs.readFileSync(path.join(__dirname, 'pages', f), 'utf8');
  const m = src.match(/^<!--(\{[\s\S]*?\})-->\n?/);
  const meta = JSON.parse(m[1]); src = src.slice(m[0].length);
  const body = expand(src);
  let html;
  const head = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${meta.title} — Old Panteka Digital (design prototype)</title>
<meta name="description" content="${meta.desc || 'Old Panteka Digital — design prototype. Sample content only.'}">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0F1A2B">
<link rel="stylesheet" href="assets/styles.css">
</head>`;
  if (meta.shell === 'admin') {
    html = `${head}\n<body class="admin">\n${sprite}\n<div class="proto-ribbon" role="note"><p>Design prototype — back-office preview · sample data · not linked from public navigation · <a href="index.html" style="color:inherit">Back to public site</a></p></div>\n${body}\n<script src="assets/app.js"></script>\n</body>\n</html>\n`;
  } else {
    html = `${head}\n<body class="${meta.bodyClass || ''}">\n${sprite}\n${header(meta.active)}\n<main id="main">\n${body}\n</main>\n${footer()}\n${bottomBar(meta.bottom || meta.active)}\n<script src="assets/app.js"></script>\n</body>\n</html>\n`;
  }
  fs.writeFileSync(path.join(OUT, f), html);
  console.log('built', f, (html.length / 1024).toFixed(1) + 'KB');
}
