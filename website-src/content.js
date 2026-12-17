// Content for the Old Panteka Digital website (first edition).
// Edit the CONFIG and LEADERS blocks below, then run: node website-src/build.js
// Every factual claim carries a [[Rn]] source tag that links to the Sources list on the History page.

// ---------- EDIT HERE: contact details & leadership ----------
const CONFIG = {
  phone: '',        // e.g. '+234 800 000 0000'  (leave '' to hide)
  email: '',        // e.g. 'info@oldpanteka.ng' (leave '' to hide)
  address: 'Old Panteka Market, Tudun Wada, Kaduna South Local Government Area, Kaduna State, Nigeria',
};
const LEADERS = [
  // name: '' shows "Name to be added"; role: '' shows "Office to be confirmed"
  { img: 'leader-01.jpg', name: 'Alhaji Nasiru Adamu', role: 'Chairman', pos: '50% 25%', featured: true,
    bio: 'Chairman, Old Panteka Industrial and Artisan Association, Kaduna.' },
  { img: 'leader-05.jpg', name: 'Nasiru M. Ladan', role: 'Deputy Chairman', pos: '50% 35%',
    bio: 'Deputy Chairman, Old Panteka Industrial and Artisan Association, Kaduna.' },
  { img: 'leader-04.jpg', name: 'Abubakar Bala', role: 'Secretary General', pos: '50% 30%',
    bio: 'Secretary General, Old Panteka Industrial and Artisan Association, Kaduna.' },
  { img: 'leader-03.jpg', name: 'Murtala Usman', role: 'Financial Secretary', pos: '50% 12%',
    bio: 'Financial Secretary, Old Panteka Industrial and Artisan Association, Kaduna.' },
  { img: 'leader-07.jpg', name: 'Salihu Ibrahim', role: 'Treasurer', pos: '50% 20%',
    bio: 'Treasurer, Old Panteka Industrial and Artisan Association, Kaduna.' },
  { img: 'leader-08.jpg', name: 'Muhammad Sani Idris', role: 'Auditor General', pos: '50% 15%',
    bio: 'Auditor General, Old Panteka Industrial and Artisan Association, Kaduna.' },
  { img: 'leader-09.jpg', name: 'Suwaiba Muhammad', role: 'Women Leader', pos: '50% 30%',
    bio: 'Women Leader, Old Panteka Industrial and Artisan Association, Kaduna.' },
  // Hidden until name and office are supplied:
  // { img: 'leader-02.jpg', name: '', role: '', pos: '50% 20%' },
];
// ---------------------------------------------------------------

const refs = {
  R1: ['Crystal View News (blog), "Panteka market: A hub for fast growing technology", 29 Dec 2019', 'https://crystalviewnews.wordpress.com/2019/12/29/panteka-marketa-hub-for-fast-growing-technology/'],
  R2: ['Nigerian Tribune, "Panteka, market where youths are given \'life insurance\'", 19 Nov 2017', 'https://tribuneonlineng.com/panteka-market-youths-given-life-insurance/'],
  R3: ['Within Nigeria, "Kaduna \'Panteka\' market empowers 600,000 youths with sustainable skills – Chairman", 3 Jul 2022', 'https://www.withinnigeria.com/broadnews/2022/07/03/kaduna-panteka-market-empowers-600000-youths-with-sustainable-skills-chairman/'],
  R9: ['ThisDay, "Remodelling the Panteka Market", 18 May 2024', 'https://www.thisdaylive.com/2024/05/18/remodelling-the-panteka-market/'],
  R10: ['Leadership, "Governor Sani flags off upgrade of Panteka market", May 2024', 'https://leadership.ng/governor-sani-flags-off-upgrade-of-panteka-market'],
  R16: ['Trust Radio, "Kaduna\'s Old Panteka market now vocational training centre – NBTE"', 'https://trustradio.com.ng/en/kadunas-old-panteka-market-now-vocational-training-centre-nbte'],
  R17: ['News Agency of Nigeria, "FG to recognise \'panteka\', other informal training hubs", 29 Aug 2025', 'https://nannews.ng/2025/08/29/fg-to-recognise-panteka-other-informal-training-hubs/'],
  R21: ['Daily Trust, "NBTE boss calls for national skills fund to empower informal sectors"', 'https://dailytrust.com/nbte-boss-calls-for-national-skills-fund-to-empower-informal-sectors/'],
  R23: ['Daily Trust, "Why Panteka market should not be demolished — Bugaje"', 'https://dailytrust.com/why-panteka-market-should-not-be-demolished-bugaje/'],
  R26: ['Vanguard, "El-Rufai threatens to demolish 60 year old Panteka market", 23 Apr 2021', 'https://www.vanguardngr.com/2021/04/el-rufai-threatens-to-demolish-60-year-old-panteka-market/'],
  R28: ['Blueprint, "Traders count losses as fire destroys Kaduna market", Dec 2017', 'https://blueprint.ng/?p=147351'],
  R29: ['Channels TV, "Fire Destroys More Than 1000 Shops At Kaduna Market", 1 Dec 2017', 'https://www.channelstv.com/2017/12/01/fire-destroys-more-than-1000-shops-at-kaduna-market/'],
  R33: ['Vanguard (NAN), "Fire guts Panteka market in Kaduna", Jan 2024', 'https://www.vanguardngr.com/2024/01/fire-guts-panteka-market-in-kaduna/'],
  R38: ['Blueprint, "Kaduna: Panteka artisans back Uba Sani … as governor commissions roads, clinic"', ''],
  R41: ['Kaduna South Local Government, "Markets" (official website)', 'https://kadunasouthlga.kd.gov.ng/markets'],
  R42: ['Guma, T. N. et al., "Statistical Analysis of Defective Artisanal Sand-Cast Aluminium Pots at Panteka Tudunwada in Kaduna Metropolis, Nigeria", ABUAD Journal of Engineering Research and Development', ''],
  R44: ['Guma, T. N., "Characteristic Foundry Properties of Kaduna River Sand", 2012', 'https://researchinventy.com/v1i11.html'],
  R51: ['Trust Radio, "How we construct threshers for farmers – local fabricators"', 'https://trustradio.com.ng/en/how-we-construct-threshers-for-farmers-local-fabricators'],
  R52: ['YNaija, "Old Panteka Market, Makera Kakuri Market, and Kasuwar Barci Market … most prominent markets in Kaduna"', ''],
  ASSOC: ['Old Panteka Industrial and Artisan Association, Kaduna: information supplied to Old Panteka Digital, December 2026', ''],
};
const order = ['R2', 'R1', 'R3', 'R9', 'R10', 'R41', 'R42', 'R44', 'R51', 'R52', 'R16', 'R21', 'R17', 'R23', 'R26', 'R28', 'R29', 'R33', 'R38', 'ASSOC'];

const HERO_ART = `<svg viewBox="0 0 400 400" role="img" aria-label="Illustration: molten aluminium poured from a crucible into a pot mould, framed by a gear">
<defs><linearGradient id="pour" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB26B"/><stop offset=".5" stop-color="#FF7A2E"/><stop offset="1" stop-color="#C2410C"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FF7A2E" stop-opacity=".55"/><stop offset="1" stop-color="#FF7A2E" stop-opacity="0"/></radialGradient>
<linearGradient id="alu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7C8798"/><stop offset=".45" stop-color="#D5DAE2"/><stop offset="1" stop-color="#6B7587"/></linearGradient></defs>
<circle cx="200" cy="200" r="150" fill="none" stroke="#2C3B54" stroke-width="26" stroke-dasharray="20 15.4"/>
<circle cx="200" cy="200" r="126" fill="#16233A" stroke="#2C3B54" stroke-width="3"/>
<circle cx="200" cy="200" r="102" fill="none" stroke="#D9A441" stroke-width="1.5" stroke-dasharray="2 7" opacity=".7"/>
<circle cx="214" cy="262" r="80" fill="url(#glow)"/>
<g transform="rotate(-28 140 120)"><path d="M92 88h84l-10 70h-64z" fill="#3D4D66" stroke="#55657F" stroke-width="3"/><path d="M88 84h92" stroke="#8A97AC" stroke-width="7" stroke-linecap="round"/><ellipse cx="134" cy="92" rx="38" ry="6" fill="#FF7A2E"/></g>
<path d="M178 104c16 6 22 40 26 72s6 56 8 80" fill="none" stroke="url(#pour)" stroke-width="9" stroke-linecap="round"/>
<path d="M150 262h128l-14 70c-2 8-8 12-16 12h-68c-8 0-14-4-16-12z" fill="url(#alu)"/>
<ellipse cx="214" cy="262" rx="64" ry="11" fill="#5B6578"/><ellipse cx="214" cy="262" rx="54" ry="7" fill="#FF7A2E"/>
<path d="M146 272h-14M282 272h14" stroke="#9AA3B2" stroke-width="7" stroke-linecap="round"/>
<g stroke="#FFB26B" stroke-width="3" stroke-linecap="round"><path d="M236 240l14-16"/><path d="M246 252l20-6"/><path d="M190 238l-12-14"/><path d="M226 232l4-20"/><path d="M180 250l-20-4"/></g>
<g fill="#D9A441"><circle cx="262" cy="214" r="2.5"/><circle cx="168" cy="216" r="2"/><circle cx="276" cy="236" r="2"/><circle cx="242" cy="206" r="1.8"/></g>
<text x="200" y="378" text-anchor="middle" font-family="monospace" font-size="11" letter-spacing="3" fill="#8A97AC">SAND-CAST · KADUNA</text></svg>`;

const ART_FORGE = `<svg viewBox="0 0 400 300" role="img" aria-label="Illustration: anvil, hammer and sparks"><rect width="400" height="300" fill="#1C2A40"/>
<circle cx="200" cy="150" r="110" fill="#FF7A2E" opacity=".10"/><path d="M110 170h150c10 0 18-8 22-18l6-14h-40l-4 8h-134z" fill="#3D4D66"/><path d="M150 170h70l12 52h-94z" fill="#2C3B54"/><path d="M120 222h130v14h-130z" fill="#55657F"/>
<g transform="rotate(-35 230 90)"><rect x="200" y="70" width="70" height="30" rx="4" fill="#8A97AC"/><rect x="230" y="98" width="10" height="80" rx="3" fill="#D9A441"/></g>
<g stroke="#FFB26B" stroke-width="3" stroke-linecap="round"><path d="M196 130l-16-22"/><path d="M210 126l2-26"/><path d="M224 132l18-16"/><path d="M186 140l-24-6"/></g>
<g fill="#D9A441"><circle cx="170" cy="100" r="2.5"/><circle cx="250" cy="104" r="2"/><circle cx="214" cy="88" r="2"/></g></svg>`;

const ART_GEAR = `<svg viewBox="0 0 400 300" role="img" aria-label="Illustration: interlocking gears"><rect width="400" height="300" fill="#1C2A40"/>
<circle cx="160" cy="150" r="74" fill="none" stroke="#3D4D66" stroke-width="22" stroke-dasharray="16 12"/><circle cx="160" cy="150" r="52" fill="#16233A" stroke="#55657F" stroke-width="3"/><circle cx="160" cy="150" r="14" fill="#FF7A2E"/>
<circle cx="272" cy="110" r="44" fill="none" stroke="#D9A441" stroke-width="16" stroke-dasharray="11 9" opacity=".85"/><circle cx="272" cy="110" r="28" fill="#16233A" stroke="#D9A441" stroke-width="2"/><circle cx="272" cy="110" r="8" fill="#D9A441"/>
<circle cx="290" cy="218" r="30" fill="none" stroke="#55657F" stroke-width="12" stroke-dasharray="8 7"/><circle cx="290" cy="218" r="6" fill="#8A97AC"/></svg>`;

const trades = [
  ['weld', 'Metal fabrication & welding', 'Gates, frames, structures, machinery and custom-made parts.', '[[R41,R3]]'],
  ['pot', 'Aluminium casting', 'Sand-cast cooking pots made in small foundry shops with local river sand.', '[[R42,R44]]'],
  ['recycle', 'Scrap recovery & recycling', 'The trade the market grew from: buying, sorting and reusing metal.', '[[R9,R2]]'],
  ['gear', 'Spare parts', 'Artisans are known for reproducing machine and equipment parts.', '[[R26,R1]]'],
  ['tray', 'Agricultural machinery', 'Threshers, farm tools and equipment for Nigerian farmers.', '[[R51]]'],
  ['car', 'Mechanical & auto engineering', 'Repair, maintenance and engineering services.', '[[R41]]'],
  ['hammer', 'Carpentry, joinery & timber', 'Furniture, woodwork and timber supply.', '[[R41,R33]]'],
  ['briefcase', 'Building trades & materials', 'Painting, iron bending, plumbing, roofing and electrical work.', '[[R3,R52]]'],
  ['coop', 'Poultry equipment', 'Feeders, battery cages, incubators, breeder cages and transfer crates.', '[[ASSOC]]'],
  ['grid', 'Bread tins & baking pans', 'Sheet-metal tins and pans for Nigeria\'s bakeries (kera gwangwanin bredi).', '[[ASSOC]]'],
  ['anvil', 'Blacksmithing & tools', 'Hand tools, blades and implements forged in the market.', '[[R1]]'],
];

const tradeCard = (icon, t) => `<div class="trade"><div class="icon-wrap">${icon(t[0])}</div><div><h3>${t[1]}</h3><p>${t[2]}</p><span class="src">Source ${t[3]}</span></div></div>`;

const news = [
  ['29 Aug 2025', 'certificate', 'Federal Government to recognise informal training hubs such as Panteka', 'The Federal Government announced plans to bring informal training hubs, including Panteka, into the Nigerian Skills Qualification Framework.', '[[R17]]'],
  ['May 2024', 'flag', 'Groundbreaking for the remodelled Old Panteka Market', 'Governor Uba Sani broke ground on the remodelling of the market, a joint project of the Kaduna State Government and the market community. As announced, the State would provide public facilities, including a clinic, a fire station, an ICT centre, toilets and transformers, while the market community builds the shops.', '[[R9,R10]]'],
  ['Jan 2024', 'shield', 'Fire in the timber section; no lives lost', 'A fire affected shops in the timber section of the market. The fire service reported no deaths or injuries, and traders set about rebuilding.', '[[R33]]'],
  ['2023', 'star', 'Panteka artisans earn National Skills Qualifications', 'Experienced Panteka artisans graduated with National Skills Qualification (NSQ) Level 3 through Recognition of Prior Learning, in a programme with Kaduna Polytechnic.', '[[R16,R21]]'],
  ['Recent', 'pin', 'Market roads, ICT centre and clinic commissioned', 'Reconstructed market roads, an ICT centre and a market clinic were commissioned as part of the redevelopment, according to press reports.', '[[R38]]'],
  ['Dec 2017', 'shield', 'The market rebuilds after a major fire', 'A major fire destroyed hundreds of shops, according to the market leadership. The market and its artisans recovered and rebuilt.', '[[R28,R29]]'],
];
const newsCard = (icon, n) => `<article class="news-card"><div class="band"><time>${n[0]}</time>${icon(n[1])}</div><div class="body"><h3>${n[2]}</h3><p>${n[3]}</p><span class="src">Source ${n[4]}</span></div></article>`;

const pages = [];

// ---------------- HOME ----------------
pages.push({ file: 'index.html', active: 'index', title: 'Old Panteka Digital | Made by hand. Made in Old Panteka.',
  desc: 'The digital home of Old Panteka Market, Kaduna: history, trades, skills and the people who make it work.',
  body: (D, icon) => `
<section class="hero"><div class="wrap split">
<div><div class="kicker">Old Panteka Market · Kaduna, Nigeria</div>
<h1>Made by hand.<br><em>Made in Old Panteka.</em></h1>
<p class="lead">For more than half a century, the workshops of Old Panteka have turned scrap metal into tools, cookware, machines and spare parts, and trained generations of young Nigerians in a trade.</p>
<div class="btn-row"><a class="btn" href="history.html">Discover our history ${icon('arrow')}</a><a class="btn btn-ghost" href="activities.html">Trades &amp; activities</a></div></div>
<div class="hero-art">${HERO_ART}</div></div></section>

<div class="endorse-band"><div class="wrap"><img src="assets/img/mark.svg" alt="" width="60" height="60" style="border-radius:8px;background:none"><p><b>Old Panteka Industrial and Artisan Association, Kaduna</b>Connecting skills, innovation, enterprise and opportunity</p>
<div class="chips"><span class="chip">${icon('weld', 'icon-sm')} Manufacturing</span><span class="chip">${icon('skills', 'icon-sm')} Skills</span><span class="chip">${icon('briefcase', 'icon-sm')} Enterprise</span></div></div></div>

<section class="section section-white"><div class="wrap split">
<div><div class="kicker">The market</div><h2>A school without walls. A factory without a roof.</h2>
<p class="lead">Old Panteka Market in Tudun Wada, Kaduna South, is one of northern Nigeria's best-known centres of practical skill.[[R41]] It began with traders in scrap metal and second-hand parts gathering in an open space in Kaduna. Artisans and apprentices soon clustered around them.[[R2,R9]]</p>
<p>Today its workshops fabricate, weld, cast, repair and build, and its apprenticeship tradition continues to train young people in a trade. The Kaduna State Government and the market community are now remodelling the market together.[[R9,R10]]</p>
<a class="btn btn-ghost" href="about.html">About Old Panteka</a></div>
<div><blockquote class="quote">"The largest informal technology hub in Africa."<cite>Prof. Idris Muhammad Bugaje, Executive Secretary, National Board for Technical Education, describing Old Panteka [[R9]]</cite></blockquote></div>
</div></section>

<section class="section on-dark"><div class="wrap">
<div class="kicker">By the numbers</div><h2>Old Panteka at a glance</h2>
<div class="stats" style="margin-top:32px">
<div class="stat"><strong>Late 1960s</strong><span>Origins of the market</span><small>Published accounts give 1967 and 1969 [[R1,R2]]</small></div>
<div class="stat"><strong>38</strong><span>Zones and sections</span><small>As described by the market leadership [[R28,R3]]</small></div>
<div class="stat"><strong>~38,000</strong><span>Artisans and apprentices</span><small>Figure given by the NBTE Executive Secretary [[R16,R17]]</small></div>
<div class="stat"><strong>NSQ L3</strong><span>National Skills Qualifications earned</span><small>By Panteka artisans through Recognition of Prior Learning [[R21]]</small></div>
</div></div></section>

<section class="section"><div class="wrap">
<div class="section-head"><div><div class="kicker">Trades</div><h2>What the market makes</h2></div><a class="btn btn-ghost" href="activities.html">All trades &amp; activities ${icon('arrow')}</a></div>
<div class="grid g3">${trades.slice(0, 6).map(t => tradeCard(icon, t)).join('')}</div></div></section>

<section class="section section-white"><div class="wrap split">
<div class="art-panel">${ART_FORGE}</div>
<div><div class="kicker">Skills &amp; training</div><h2>Where generations learn a trade</h2>
<p class="lead">Young people learn by working alongside master craftsmen. Today the market is also linking this tradition to national qualifications.</p>
<p>Working with Kaduna Polytechnic, experienced Panteka artisans have earned National Skills Qualifications through Recognition of Prior Learning.[[R21]] NBTE has been reported as recognising the market as a vocational training centre.[[R16]]</p>
<a class="btn" href="skills.html">Skills &amp; training ${icon('arrow')}</a></div></div></section>

<section class="section"><div class="wrap">
<div class="section-head"><div><div class="kicker">News</div><h2>From the market</h2></div><a class="btn btn-ghost" href="news.html">All news ${icon('arrow')}</a></div>
<div class="grid g3">${news.slice(0, 3).map(n => newsCard(icon, n)).join('')}</div></div></section>

<section class="section on-dark"><div class="wrap">
<div class="kicker">Old Panteka Digital</div><h2>Building the market's digital future</h2>
<p class="lead">This website is the first step. Each phase brings more of the market online, so customers, students and partners anywhere in the world can find Old Panteka's skills and products.</p>
<div class="grid g4" style="margin-top:36px">
<div class="phase now"><div class="num">PHASE 1 · NOW</div><h3>Website</h3><p>History, trades and activities, skills, news and leadership.</p></div>
<div class="phase"><div class="num">PHASE 2</div><h3>Directory &amp; marketplace</h3><p>Verified artisans and businesses, products and services, with direct Call and WhatsApp contact.</p></div>
<div class="phase"><div class="num">PHASE 3</div><h3>Skills Hub</h3><p>Apprenticeship, SIWES and industrial attachment, and training opportunities with partner institutions.</p></div>
<div class="phase"><div class="num">PHASE 4</div><h3>Dashboards &amp; help desk</h3><p>Simple phone-based accounts, a market help desk, Hausa language and reports.</p></div>
</div></div></section>

<section class="section section-white"><div class="wrap center">
<div class="kicker" style="justify-content:center">Partner with us</div><h2>Work with Old Panteka</h2>
<p class="lead" style="margin:0 auto 28px">Institutions, development partners, investors and customers: connect with the market's artisans, manufacturers and training community.</p>
<div class="btn-row" style="justify-content:center"><a class="btn" href="contact.html">Contact us</a><a class="btn btn-ghost" href="leadership.html">Meet the leadership</a></div></div></section>`});

// ---------------- ABOUT ----------------
pages.push({ file: 'about.html', active: 'about', title: 'About | Old Panteka Digital',
  desc: 'About Old Panteka Market, the Old Panteka Industrial and Artisan Association, Kaduna and the Old Panteka Digital platform.',
  body: (D, icon) => `
<section class="page-hero"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / About</div><div class="kicker">About</div>
<h1>A market of makers</h1><p class="lead">Old Panteka is where Kaduna's informal technology, manufacturing and apprenticeship traditions meet.</p></div></section>

<section class="section section-white"><div class="wrap split" style="align-items:start">
<div class="prose"><h2>Old Panteka Market</h2>
<p>Old Panteka Market is in Tudun Wada, in the Kaduna South Local Government Area of Kaduna State.[[R41]] It grew from clusters of artisans and apprentices "mostly in the business of trading in used metals"[[R9]] into a working community of fabricators, welders, foundry workers, carpenters, technicians and traders.</p>
<p>Its leadership describes a market of <strong>38 zones and sections</strong>, each with its own trades.[[R28,R3]] Inside the market, workshops are also known by their "lines", such as 1st Line and Tinker Line.[[ASSOC]]</p>
<h2>The Old Panteka Industrial and Artisan Association</h2>
<p>The Old Panteka Industrial and Artisan Association, Kaduna represents the market's artisans, manufacturers and traders, and works with government, institutions and partners on the market's development.</p>
<h2>Old Panteka Digital</h2>
<p>Old Panteka Digital is the market's digital home. It has two purposes: to win <strong>global recognition</strong> for Old Panteka's skills and products, and to make the daily work of its artisans and traders <strong>easier</strong>.</p>
<p>It brings together three things:</p>
<ul><li><strong>Commerce:</strong> artisans, businesses, products and services.</li>
<li><strong>Skills:</strong> apprenticeship, industrial attachment and training opportunities.</li>
<li><strong>Institutions:</strong> the market's history, leadership, news and partnerships.</li></ul>
<div class="note note-info"><strong>We connect, we don't certify.</strong> Old Panteka Digital does not award qualifications. Qualifications are awarded only by the recognised bodies and institutions named on each training opportunity.</div>
</div>
<div><div class="art-panel">${ART_GEAR}</div>
<div class="grid" style="margin-top:24px">
<div class="card"><div class="icon-wrap">${icon('hammer')}</div><h3>Skill</h3><p>Respect for the craft and the knowledge passed from master to apprentice.</p></div>
<div class="card"><div class="icon-wrap">${icon('verified')}</div><h3>Integrity</h3><p>Accurate, sourced information. Where facts are still being confirmed, we say so.</p></div>
<div class="card"><div class="icon-wrap">${icon('globe')}</div><h3>Reach</h3><p>Showing the world what is made in Old Panteka.</p></div>
</div></div></div></section>

<section class="section"><div class="wrap"><div class="note"><strong>Please note:</strong> Old Panteka Market (Tudun Wada, Kaduna South) is distinct from New Panteka Market in Kurmin Mashi, Kaduna,[[R41]] and from other markets called "panteka" elsewhere in Nigeria.</div></div></section>`});

// ---------------- HISTORY ----------------
pages.push({ file: 'history.html', active: 'history', title: 'History | Old Panteka Market, Kaduna',
  desc: 'The history of Old Panteka Market, Kaduna: from a gathering of scrap dealers to a centre of skills and manufacturing.',
  body: (D, icon) => `
<section class="page-hero"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / History</div><div class="kicker">Our history</div>
<h1>From scrap to skill</h1><p class="lead">For more than half a century, Old Panteka Market has turned scrap into skill. This is its story, told from published sources.</p></div></section>

<section class="section section-white"><div class="wrap"><div class="prose" style="margin:0 auto">
<h2>How it began</h2>
<p>The market began with traders in scrap and second-hand goods. A 2017 report in the <em>Nigerian Tribune</em> says it "began when customers started dealing in scraps and second hand goods in an open space" in the state capital, and that it was established in <strong>1969</strong>.[[R2]] The market's chairman told the paper that it "started with few members" about 200 metres from where it stands today.[[R2]]</p>
<p>A 2019 article gives <strong>1967</strong>. It describes the site as first a place where scrap metal and second-hand spare parts were brought and traded.[[R1]] In 2022, the chairman of the market's development association dated the association's establishment to <strong>1970</strong>.[[R3]]</p>
<div class="note">These dates may describe different milestones: the first gathering of traders, and the founding of the association. We are confirming them with the Association's records and the market's elders.</div>
<h2>From scrap to manufacturing</h2>
<p>Over the decades, trading in used metal grew into making things. Artisans became known for reproducing machine spare parts[[R26,R1]] and building farm machinery such as threshers.[[R51]] Engineering researchers have documented how aluminium cooking pots are sand-cast at "Panteka Tudunwada" using River Kaduna sand and charcoal-fired furnaces.[[R42,R44]] <em>ThisDay</em> has described the market as "a heritage site with a vibrant history linked to the building of the city of Kaduna".[[R9]]</p>
<h2>Challenges and resilience</h2>
<p>The market has faced hard times. On 1 December 2017 a major fire destroyed hundreds of shops.[[R28,R29]] In 2021 the market's future came under review as part of the State's urban renewal programme, and voices including the then Rector of Kaduna Polytechnic called for it to be preserved as a heritage site.[[R26,R23]] In January 2024 a second fire affected the timber section, with no loss of life.[[R33]] Each time, the artisans rebuilt.</p>
<h2>A new chapter</h2>
<p>In May 2024 Governor Uba Sani broke ground on the remodelling of the market, a joint project of the Kaduna State Government and the market community.[[R9,R10]] At the same time, the market's informal apprenticeship tradition is being linked to national qualifications. Panteka artisans have earned National Skills Qualifications through Recognition of Prior Learning,[[R21]] and in August 2025 the Federal Government announced plans to recognise informal training hubs such as Panteka under the Nigerian Skills Qualification Framework.[[R17]]</p>
</div></div></section>

<section class="section"><div class="wrap"><div class="kicker">Timeline</div><h2>Key moments</h2>
<ol class="timeline" style="margin-top:32px">
<li><time>Late 1960s</time><div><h3>Scrap and second-hand dealers gather in an open space in Kaduna</h3><p>Artisans and apprentices follow. Accounts give 1967 and 1969. [[R1,R2,R9]]</p></div></li>
<li><time>1970</time><div><h3>The market's development association is established</h3><p>According to its chairman. [[R3]]</p></div></li>
<li><time>2012–2020</time><div><h3>Engineers document aluminium pot casting in Panteka's foundry shops</h3><p>Peer-reviewed studies of sand casting with Kaduna river sand. [[R44,R42]]</p></div></li>
<li><time>2017</time><div><h3>Major fire destroys hundreds of shops</h3><p>Traders rebuild. [[R28,R29]]</p></div></li>
<li><time>2019–2021</time><div><h3>Calls to preserve the market as a heritage site</h3><p>As the State reviews the market's future. [[R23,R26]]</p></div></li>
<li><time>2023</time><div><h3>Artisans earn National Skills Qualifications (Level 3)</h3><p>Through Recognition of Prior Learning with Kaduna Polytechnic. [[R16,R21]]</p></div></li>
<li><time>2024</time><div><h3>Fire in the timber section; groundbreaking for the remodelled market</h3><p>No lives lost in January. In May, the Kaduna State Government and the market community begin the joint remodelling. [[R33,R9,R10]]</p></div></li>
<li><time>2025</time><div><h3>Federal Government plans to recognise informal training hubs such as Panteka</h3><p>Under the Nigerian Skills Qualification Framework. [[R17]]</p></div></li>
</ol></div></section>

<section class="section section-white" id="sources"><div class="wrap"><div class="prose">
<div class="kicker">Sources</div><h2>Sources and how we verify</h2>
<p>Every statement on this website links to a published source. Figures such as numbers of shops, apprentices or people trained are statements by the people quoted, not official statistics. If you can help us improve this history, with documents, photographs or memories, please <a href="contact.html">contact us</a>.</p></div>
<ol class="sources">${D.order.map(id => `<li id="src-${id}">${D.refs[id][0]}${D.refs[id][1] ? ` · <a href="${D.refs[id][1]}" rel="noopener" target="_blank">${D.refs[id][1].replace(/^https?:\/\//, '').replace(/\/$/, '')}</a>` : ''}</li>`).join('')}</ol>
</div></section>`});

// ---------------- ACTIVITIES ----------------
pages.push({ file: 'activities.html', active: 'activities', title: 'Trades & Activities | Old Panteka Market',
  desc: 'The trades and activities of Old Panteka Market: fabrication, aluminium casting, recycling, spare parts, farm machinery and more.',
  body: (D, icon) => `
<section class="page-hero"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Trades &amp; Activities</div><div class="kicker">Trades &amp; activities</div>
<h1>Many trades. One market.</h1><p class="lead">From the foundry to the welding bay, from the timber yard to the spare-parts stall, Old Panteka makes, repairs and supplies.</p></div></section>

<section class="section"><div class="wrap"><div class="kicker">The trades</div><h2>What Old Panteka makes</h2>
<div class="grid g3" style="margin-top:32px">${trades.map(t => tradeCard(icon, t)).join('')}</div>
<p class="src" style="margin-top:20px">The full list of the market's sections and trades is being compiled with the Association for the upcoming Artisan &amp; Business Directory.</p></div></section>

<section class="section section-white"><div class="wrap split">
<div><div class="kicker">Spotlight</div><h2>The aluminium pot makers</h2>
<p class="lead">Old Panteka's foundry shops cast the aluminium cooking pots found in kitchens across northern Nigeria.</p>
<p>Researchers studying the craft at "Panteka Tudunwada" describe pots sand-cast from recycled aluminium, using River Kaduna sand and charcoal-fired pit furnaces.[[R42,R44]] One study followed ten foundry shops over ten weeks and counted about <strong>35,000 pot castings</strong>.[[R42]] It is a living example of indigenous technology: waste metal turned into useful, affordable products by hand.</p></div>
<div class="art-panel">${HERO_ART}</div></div></section>

<section class="section on-dark"><div class="wrap"><div class="kicker">Activities</div><h2>The life of the market</h2>
<div class="grid g3" style="margin-top:32px">
<div class="card"><div class="icon-wrap">${icon('weld')}</div><h3>Manufacturing</h3><p>Fabrication, casting and forging of products for homes, farms, bakeries, poultry farms and industry.</p></div>
<div class="card"><div class="icon-wrap">${icon('gear')}</div><h3>Repair &amp; maintenance</h3><p>Keeping machines, vehicles and equipment running, including reproducing hard-to-find parts.[[R26]]</p></div>
<div class="card"><div class="icon-wrap">${icon('recycle')}</div><h3>Recycling</h3><p>Recovering scrap metal and giving it a second life: the market's original trade.[[R2,R9]]</p></div>
<div class="card"><div class="icon-wrap">${icon('people')}</div><h3>Apprenticeship</h3><p>Young people learning trades alongside master craftsmen.[[R2,R3]]</p></div>
<div class="card"><div class="icon-wrap">${icon('skills')}</div><h3>Practical training for students</h3><p>Students of universities and polytechnics come to the market for hands-on experience.[[R1]]</p></div>
<div class="card"><div class="icon-wrap">${icon('market')}</div><h3>Trade &amp; supply</h3><p>Building materials, timber, metals and parts for customers across the region.[[R28,R52]]</p></div>
</div></div></section>

<section class="section"><div class="wrap split">
<div class="art-panel">${ART_GEAR}</div>
<div><div class="kicker">Organisation</div><h2>How the market is organised</h2>
<p>The market's leadership describes <strong>38 zones and sections</strong>, each with its own trades.[[R28,R3]] Workshops are also known by their "lines", such as 1st Line and Tinker Line, and by nearby landmarks such as Enugu Road.[[ASSOC]]</p>
<p>The coming Artisan &amp; Business Directory will let customers search the market by trade, line and zone.</p>
<a class="btn btn-ghost" href="contact.html">List your business: contact us</a></div></div></section>`});

// ---------------- SKILLS ----------------
pages.push({ file: 'skills.html', active: 'skills', title: 'Skills & Training | Old Panteka Market',
  desc: 'Apprenticeship, practical training and national skills recognition at Old Panteka Market, Kaduna.',
  body: (D, icon) => `
<section class="page-hero"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Skills &amp; Training</div><div class="kicker">Skills &amp; training</div>
<h1>A school without walls</h1><p class="lead">Old Panteka has long been a place where young people learn a trade by working alongside a master.</p></div></section>

<section class="section section-white"><div class="wrap split" style="align-items:start">
<div class="prose"><h2>Learning by doing</h2>
<p>At Old Panteka, skills pass from master to apprentice in the workshop: carpentry, welding, painting, roofing, plumbing and many other trades.[[R3]] Market leaders have long described the market as a major trainer of young people. In 2017 the association's secretary said about 20,000 young people were in training[[R2]], and the Executive Secretary of the National Board for Technical Education has put the number of artisans and apprentices at about 38,000.[[R16,R17]]</p>
<h2>From informal skill to national recognition</h2>
<p>The market is linking its traditional training to national qualifications:</p>
<ul><li><strong>Kaduna Polytechnic</strong> has partnered with the market on informal apprenticeship training.[[R23]]</li>
<li>Experienced Panteka artisans have earned <strong>National Skills Qualification (NSQ) Level 3</strong> through <strong>Recognition of Prior Learning</strong>.[[R21,R16]]</li>
<li>NBTE has been reported as recognising Old Panteka as a <strong>vocational training centre</strong>.[[R16]]</li>
<li>In August 2025 the <strong>Federal Government</strong> announced plans to recognise informal training hubs such as Panteka under the Nigerian Skills Qualification Framework.[[R17]]</li></ul>
<div class="note note-info"><strong>We connect, we don't certify.</strong> Old Panteka Digital does not award qualifications. Qualifications are awarded only by the recognised bodies and institutions named on each training opportunity.</div>
</div>
<div><blockquote class="quote">"The largest informal technology hub in Africa."<cite>Prof. Idris Muhammad Bugaje, Executive Secretary, NBTE [[R9]]</cite></blockquote>
<div class="art-panel">${ART_FORGE}</div></div></div></section>

<section class="section"><div class="wrap"><div class="kicker">Opportunities</div><h2>Ways to learn at Old Panteka</h2>
<p class="lead">Online applications open in the next phase of Old Panteka Digital. Until then, please contact the Association.</p>
<div class="grid g4" style="margin-top:32px">
<div class="card"><div class="icon-wrap">${icon('people')}</div><h3>Apprenticeship</h3><p>Learn a trade with a master craftsman in the market.</p></div>
<div class="card"><div class="icon-wrap">${icon('skills')}</div><h3>SIWES &amp; industrial attachment</h3><p>Practical placements for polytechnic and university students.</p></div>
<div class="card"><div class="icon-wrap">${icon('certificate')}</div><h3>Skills recognition</h3><p>Pathways for experienced artisans to have their skills assessed by recognised bodies.</p></div>
<div class="card"><div class="icon-wrap">${icon('star')}</div><h3>Innovation &amp; enterprise</h3><p>Prototyping, local manufacturing and partnerships with industry.</p></div>
</div>
<div class="btn-row" style="margin-top:32px"><a class="btn" href="contact.html">Enquire about training</a></div></div></section>`});

// ---------------- NEWS ----------------
pages.push({ file: 'news.html', active: 'news', title: 'News | Old Panteka Market',
  desc: 'News and milestones from Old Panteka Market, Kaduna.',
  body: (D, icon) => `
<section class="page-hero"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / News</div><div class="kicker">News &amp; milestones</div>
<h1>From the market</h1><p class="lead">Milestones in the life of Old Panteka Market, as reported in the press.</p></div></section>
<section class="section"><div class="wrap"><div class="grid g3">${news.map(n => newsCard(icon, n)).join('')}</div>
<div class="note note-info" style="margin-top:40px"><strong>Events:</strong> upcoming market events, open days and training sessions will be published here. To share news from the market, please <a href="contact.html">contact us</a>.</div></div></section>`});

// ---------------- LEADERSHIP ----------------
pages.push({ file: 'leadership.html', active: 'leadership', title: 'Leadership | Old Panteka Market',
  desc: 'The leadership of Old Panteka Market and the Old Panteka Industrial and Artisan Association, Kaduna.',
  body: (D, icon) => `
<section class="page-hero"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Leadership</div><div class="kicker">Leadership &amp; governance</div>
<h1>The people who lead the market</h1><p class="lead">Old Panteka Market is led by the Old Panteka Industrial and Artisan Association, Kaduna, working with zone and line leaders across the market.</p></div></section>
<section class="section"><div class="wrap"><div class="leaders">${LEADERS.map(l => `<article class="leader${l.featured ? ' featured' : ''}"><div class="photo"><img src="assets/img/${l.img}" alt="Portrait of ${l.name || 'a market leader'}" style="object-position:${l.pos}" loading="lazy"></div><div class="body"><div class="role">${l.role || 'Office to be confirmed'}</div><h3 style="margin-top:8px">${l.name || 'Name to be added'}</h3>${l.bio ? `<p class="mb-0" style="color:var(--slate)">${l.bio}</p>` : ''}</div></article>`).join('')}</div></div></section>
<section class="section section-white"><div class="wrap split">
<div><div class="kicker">Governance</div><h2>How the market is organised</h2>
<p>The Old Panteka Industrial and Artisan Association, Kaduna represents the market's artisans, manufacturers and traders, and works with government, educational institutions and partners on the market's development. The market is organised into zones and lines, each with its own trades.[[R28,ASSOC]]</p></div>
<div class="art-panel">${ART_GEAR}</div></div></section>`});

// ---------------- CONTACT ----------------
pages.push({ file: 'contact.html', active: 'contact', title: 'Contact | Old Panteka Market',
  desc: 'Contact the Old Panteka Industrial and Artisan Association, Kaduna.',
  body: (D, icon) => `
<section class="page-hero"><div class="wrap"><div class="crumbs"><a href="index.html">Home</a> / Contact</div><div class="kicker">Contact</div>
<h1>Visit or contact us</h1><p class="lead">For partnerships, training, media, customer and investment enquiries, contact the Old Panteka Industrial and Artisan Association, Kaduna.</p></div></section>
<section class="section section-white"><div class="wrap split" style="align-items:start">
<div>
<div class="contact-item"><div class="icon-wrap">${icon('pin')}</div><div><b>Address</b><p>${CONFIG.address}</p></div></div>
${CONFIG.phone ? `<div class="contact-item"><div class="icon-wrap">${icon('phone')}</div><div><b>Phone</b><p><a href="tel:${CONFIG.phone.replace(/\s/g, '')}">${CONFIG.phone}</a></p></div></div>` : ''}
${CONFIG.email ? `<div class="contact-item"><div class="icon-wrap">${icon('chat')}</div><div><b>Email</b><p><a href="mailto:${CONFIG.email}">${CONFIG.email}</a></p></div></div>` : ''}
<div class="contact-item"><div class="icon-wrap">${icon('people')}</div><div><b>In person</b><p>Visit the Association's offices at Old Panteka Market.</p></div></div>
<div class="btn-row" style="margin-top:28px"><a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=Old+Panteka+Market+Tudun+Wada+Kaduna" target="_blank" rel="noopener">${icon('pin')} Open in Google Maps</a></div>
</div>
<div class="grid">
<div class="card"><div class="icon-wrap">${icon('briefcase')}</div><h3>Partners &amp; institutions</h3><p>Training partnerships, industrial attachment, research and development programmes.</p></div>
<div class="card"><div class="icon-wrap">${icon('market')}</div><h3>Customers</h3><p>Fabrication, casting, parts and equipment made to order by the market's artisans.</p></div>
<div class="card"><div class="icon-wrap">${icon('news')}</div><h3>Media &amp; history</h3><p>Help us document the market's history with documents, photographs and memories.</p></div>
</div></div></section>`});

module.exports = { refs, order, pages, CONFIG, LEADERS };
