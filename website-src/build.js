// Old Panteka — static website generator (first edition, no database).
// Usage: node website-src/build.js   → writes ../website/*.html
const fs = require('fs'), path = require('path');
const ICONS = require('./icons');
const OUT = path.join(__dirname, '..', 'website');
const DATA = require('./content');
// Cache-busting: a short fingerprint of each asset, so browsers fetch the new file after every update.
const ver = f => require('crypto').createHash('md5').update(fs.readFileSync(path.join(OUT, 'assets', f))).digest('hex').slice(0, 8);
const V_CSS = ver('site.css'), V_JS = ver('site.js');

const sprite = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('') + '</defs></svg>';
const icon = (n, c = '') => `<svg class="icon ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

const NAV = [
  ['index', 'Home'], ['about', 'About'], ['history', 'History'], ['activities', 'Trades & Activities'],
  ['skills', 'Skills & Training'], ['news', 'News'], ['media', 'Media'], ['leadership', 'Leadership'], ['contact', 'Contact'],
];
const brand = `<a class="brand" href="index.html" aria-label="Old Panteka — home"><img src="assets/img/opiaa-logo.png" alt="Logo of the Old Panteka Industrial and Artisans Association, Kaduna" width="44" height="54"><span><b>Old Panteka</b><i>${DATA.CONFIG.motto}</i></span></a>`;

// White-header partner mark: Kaduna State Government once its logo file is in place, otherwise NBTE.
const KD_LOGO = ['kaduna-state-logo.png', 'kaduna-state-logo.jpg'].find(n => fs.existsSync(path.join(__dirname, '..', 'website', 'assets', 'img', n)));
const HDR_PARTNER = KD_LOGO
  ? `<a class="hdr-nbte hdr-kd" href="https://kdsg.gov.ng" target="_blank" rel="noopener" aria-label="Kaduna State Government"><img src="assets/img/${KD_LOGO}" alt="Kaduna State Government logo" width="46" height="46"><span><i>Supported by</i><b>Kaduna State Government</b></span></a>`
  : `<a class="hdr-nbte" href="https://nbte.gov.ng" target="_blank" rel="noopener" aria-label="In partnership with the National Board for Technical Education (NBTE)"><img src="assets/img/nbte-logo.jpg" alt="NBTE logo" width="46" height="46"><span><i>In partnership with</i><b>NBTE</b></span></a>`;
function header(active) {
  return `<a class="skip" href="#main">Skip to content</a>
<div class="topbar"><div class="wrap"><span class="tb-loc">${icon('pin', 'icon-sm')} Old Panteka Industry · Tudun Wada, Kaduna South, Kaduna State</span><span class="tb-right"><a class="tb-nbte" href="https://nbte.gov.ng" target="_blank" rel="noopener"><img src="assets/img/nbte-logo.jpg" alt="" width="22" height="22">In partnership with <b>NBTE</b></a><span class="hide-sm">${icon('phone', 'icon-sm')} <a href="tel:+2348023729125">0802 372 9125</a> · <a href="mailto:oldpanteka1@gmail.com">oldpanteka1@gmail.com</a></span></span></div></div>
<header class="site-header"><div class="wrap">${brand}
<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Menu">${icon('menu')}</button>
<nav class="main-nav" id="nav" aria-label="Main"><ul>${NAV.map(([k, t]) => `<li><a href="${k}.html"${k === active ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav>
${HDR_PARTNER}
</div></header>`;
}
const footer = `<div class="pattern" aria-hidden="true"></div>
<footer class="site-footer"><div class="wrap"><div class="footer-grid">
<div>${brand.replace('class="brand"', 'class="brand"')}<p><b>${DATA.ASSOC}</b><br>${DATA.CONFIG.office}<br>${DATA.CONFIG.phones.join(' · ')}<br><a href="mailto:${DATA.CONFIG.email}">${DATA.CONFIG.email}</a><br><a href="${DATA.CONFIG.youtube}" target="_blank" rel="noopener">YouTube: @oldpantekakaduna</a><br><small>${DATA.CONFIG.cac}</small><br><em class="f-motto">Motto: ${DATA.CONFIG.motto}</em></p></div>
<div><h4>Explore</h4><ul>${NAV.slice(1, 5).map(([k, t]) => `<li><a href="${k}.html">${t}</a></li>`).join('')}</ul></div>
<div><h4>Industry</h4><ul>${NAV.slice(5).map(([k, t]) => `<li><a href="${k}.html">${t}</a></li>`).join('')}<li><a href="history.html#sources">Sources &amp; credits</a></li></ul></div>
</div><div class="footer-base"><span>© ${new Date().getFullYear()} Old Panteka Industrial and Artisans Association, Kaduna</span><span>First edition. Marketplace, directory and online registration are coming in the next phase.</span></div>
<a class="nbte-sig" href="https://nbte.gov.ng" target="_blank" rel="noopener" aria-label="Designed and developed by the National Board for Technical Education (NBTE)"><img src="assets/img/nbte-logo.jpg" alt="" width="44" height="44"><span><i>Designed &amp; developed by</i><b>National Board for Technical Education</b><small>NBTE, Kaduna</small></span></a>
</div></footer>
<script>document.querySelector('.menu-btn').addEventListener('click',function(){var n=document.getElementById('nav');var o=n.classList.toggle('open');this.setAttribute('aria-expanded',o)});</script>
<script src="assets/site.js?v=${V_JS}" defer></script>`;

// [[R9]] → superscript source link; [[R9,R10]] supported
const expand = s => s
  .replace(/\[\[([A-Z0-9,\s-]+)\]\]/g, (_, ids) => ids.split(',').map(x => x.trim()).map(id => {
    if (!DATA.refs[id]) throw new Error('Unknown ref ' + id);
    return ''; // sources are listed once, under "Sources & credits" on the History page
  }).join(''))
  .replace(/\{\{icon:([a-z]+)(?::([^}]+))?\}\}/g, (_, n, c) => icon(n, c || ''));

function page(file, active, title, desc, body) {
  let html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><meta name="author" content="Designed and developed by the National Board for Technical Education (NBTE), Kaduna">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website">
<meta name="theme-color" content="#0F1A2B"><link rel="icon" href="assets/img/opiaa-logo.png">
<link rel="stylesheet" href="assets/site.css?v=${V_CSS}"></head><body>
${sprite}${header(active)}<main id="main">${expand(body)}</main>${footer}</body></html>`;
  // Version every image link by its content, so a replaced photo shows at once instead of a cached copy.
  const imgV = u => { const f = path.join(OUT, u); return fs.existsSync(f) ? `${u}?v=${require('crypto').createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8)}` : u; };
  html = html.replace(/(src|href)="(assets\/img\/[^"?#]+)"/g, (m, a, u) => `${a}="${imgV(u)}"`)
             .replace(/url\((['"]?)(assets\/img\/[^'")?#]+)\1\)/g, (m, q, u) => `url(${q}${imgV(u)}${q})`);
  // Clean addresses: link to "about" instead of "about.html", and to "./" for the home page.
  html = html.replace(/href="([a-z0-9-]+)\.html(#[^"]*)?"/g, (m, pg, hash) => `href="${pg === 'index' ? './' : pg}${hash || ''}"`);
  fs.writeFileSync(path.join(OUT, file), html);
}

for (const p of DATA.pages) page(p.file, p.active, p.title, p.desc, p.body(DATA, icon));
console.log('Built', DATA.pages.length, 'pages →', OUT);
