// Builds the website into docs/. Run: node src/build.mjs
// Text lives in content.json, settings in site.config.json, looks in style.css.
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC = dirname(fileURLToPath(import.meta.url));
const OUT = join(SRC, '..', 'docs');
const json = (f) => JSON.parse(readFileSync(join(SRC, f), 'utf8'));
const C = json('content.json');
const S = json('site.config.json');
const LANGS = ['mr', 'hi', 'en'];
const LANG_NAMES = ['मराठी', 'हिंदी', 'English'];

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const each = (list, fn) => list.map(fn).join('');
const wa = (msg) => esc(`https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`);
const slug = (en) => en.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

const ICON = {
  call: '<svg aria-hidden="true" class="i line" viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
  mail: '<svg aria-hidden="true" class="i line" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.500 7l8.500 6 8.500-6"/></svg>',
  pin: '<svg aria-hidden="true" class="i line" viewBox="0 0 24 24"><path d="M12 21.500s7-6.300 7-11.500a7 7 0 0 0-14 0c0 5.200 7 11.500 7 11.500z"/><circle cx="12" cy="10" r="2.500"/></svg>',
  sms: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M12 2.500C6.200 2.500 1.500 6.300 1.500 11c0 2.700 1.600 5.100 4 6.700-.1 1.300-.7 2.600-1.900 3.700 2.200-.1 4.100-.9 5.500-2.100.9.200 1.900.300 2.900.300 5.800 0 10.500-3.800 10.500-8.600S17.800 2.500 12 2.500z"/></svg>',
  wa: '<svg aria-hidden="true" class="i" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.030-.967-.273-.099-.471-.148-.670.150-.197.297-.767.966-.940 1.164-.173.199-.347.223-.644.075-.297-.150-1.255-.463-2.390-1.475-.883-.788-1.480-1.761-1.653-2.059-.173-.297-.018-.458.130-.606.134-.133.298-.347.446-.520.149-.174.198-.298.298-.497.099-.198.050-.371-.025-.520-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.500-.669-.510-.173-.008-.371-.010-.570-.010-.198 0-.520.074-.792.372-.272.297-1.040 1.016-1.040 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.200 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.360.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.570-.347m-5.421 7.403h-.004a9.870 9.870 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.860 9.860 0 01-1.510-5.260c.001-5.450 4.436-9.884 9.888-9.884 2.640 0 5.122 1.030 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.450-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.050 0C5.495 0 .160 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 00-3.480-8.413Z"/></svg>',
  google: '<svg role="img" aria-label="Google" class="g" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.500c3.500 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg>'
};

const read = (f) => readFileSync(join(SRC, f));
const v = createHash('sha1').update(read('style.css')).update(read('site.js')).digest('hex').slice(0, 8);

function head({ lang, title, desc, root, path }) {
  const alt = path === null ? '' : LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${S.url}/${l}/${path}">`).join('\n');
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${S.preview ? '<meta name="robots" content="noindex, nofollow">' : ''}
<meta name="theme-color" content="#336a9b">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${S.url}/assets/share.jpg">
${alt}
<link rel="icon" href="${root}assets/avatar.webp" type="image/webp">
<link rel="preload" href="${root}assets/fonts/anek-${lang === 'en' ? 'latin' : 'devanagari'}.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/style.css?v=${v}">
<script>document.documentElement.classList.add('js')</script>
</head>`;
}

// front: the Marathi homepage served at the site's main address, with the language pop-up.
function page(i, svc, front = false) {
  const lang = LANGS[i];
  const t = Object.fromEntries(Object.entries(C.text).map(([k, x]) => [k, esc(x[i])]));
  const raw = (k) => C.text[k][i];
  const T = (x) => esc(x[i]);
  const root = front ? './' : svc ? '../../' : '../';
  const home = front ? `./${lang}/` : svc ? '../' : './';
  const n = svc ? C.services.indexOf(svc) : -1;
  const topic = svc ? C.topics[n][i] : '';
  const about = (x) => [`नमस्कार, मला "${x}" याबद्दल बोलायचे आहे.`, `नमस्ते, मुझे "${x}" के बारे में बात करनी है।`, `Hello, I would like to speak about: ${x}.`][i];
  const msg = svc ? about(topic) : raw('waMsg');
  const tel = `href="tel:+${S.phone}" data-track="call"`;
  const link = (s) => `${home}${s.id}/`;
  const avatar = (cls, px) => `<img class="${cls}" src="${root}assets/avatar.webp" alt="${t.name}" width="${px}" height="${px}">`;

  // Services drop-down first on every page, then links for the page the reader is on.
  const links = svc
    ? [['navStep', '#steps'], ['navCost', '#cost'], ['navQ', '#ask'], ['navOffice', '#office']]
    : [...(S.showReviews ? [['navReviews', '#reviews']] : []), ['navAbout', '#about'], ['navQ', '#questions'], ['navOffice', '#office']];
  const nav = `<nav class="nav" id="menu" aria-label="${t.menu}">
      <div class="drop">
        <button type="button" class="drop-btn" aria-expanded="false" aria-controls="menu-services">${t.navWork}<svg aria-hidden="true" class="i line" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
        <div class="drop-panel" id="menu-services">
          <p class="drop-title">${t.navWork}</p>
          <ul>${each(C.services, (x, k) => `<li><a href="${link(x)}"${x === svc ? ' aria-current="page"' : ''}><strong>${T(C.topics[k])}</strong><span>${x.items.map((y) => T(y.name)).join(', ')}</span></a></li>`)}</ul>
          <a class="drop-all" href="${svc ? home : ''}#services">${t.allServices}</a>
        </div>
      </div>
      ${each(links, ([k, href]) => `<a class="nav-link" href="${href}">${t[k]}</a>`)}
      <div class="menu-actions"><a class="btn dark" ${tel}>${ICON.call}${t.call}</a><a class="btn green" href="${wa(msg)}" data-track="whatsapp">${ICON.wa}${t.wa}</a></div>
    </nav>`;
  const switcher = `<div class="lang" role="group" aria-label="भाषा / Language">${each(LANGS, (l, k) => `<a lang="${l}" hreflang="${l}" data-lang="${l}" href="${root}${l}/${svc ? svc.id + '/' : ''}"${k === i ? ' aria-current="true"' : ''}${l === 'en' ? ' aria-label="English"><span class="full">English</span><span class="short">EN</span>' : `>${LANG_NAMES[k]}`}</a>`)}</div>`;

  const band = (lineText) => `<div class="band">
    <div><p class="band-line">${lineText}</p><p>${t.hours}</p></div>
    <div class="actions"><a class="btn light" ${tel}>${ICON.call}${t.call}</a><a class="btn green" href="${wa(msg)}" data-track="whatsapp">${ICON.wa}${t.wa}</a></div>
  </div>`;
  const qa = (list) => `<div class="qa">${each(list, (q) => `
    <div><h3 class="q">${T(q[0])}</h3><p>${T(q[1])}</p></div>`)}
  </div>`;

  const hero = `<header class="topbar">
  <div class="wrap top">
    <a class="logo" href="${home}" aria-label="${t.name}"><span class="full">${t.name}</span><span class="short">${t.shortName}</span></a>
    <button type="button" class="menu-btn" aria-expanded="false" aria-controls="menu" aria-label="${t.menuOpen}" data-open="${t.menuOpen}" data-close="${t.menuClose}"><svg aria-hidden="true" class="i line" viewBox="0 0 24 24"><path class="bars" d="M4 7h16M4 12h16M4 17h16"/><path class="cross" d="M6 6l12 12M18 6L6 18"/></svg></button>
    ${nav}
    <a class="top-call" ${tel} aria-label="${t.call}">${ICON.call}<span>${S.phoneShown}</span></a>
    ${switcher}
  </div>
</header>
<div class="hero" id="top">
  <div class="wrap hero-grid">
    <div>
      <h1${svc ? ' class="long"' : ''}>${svc ? T(svc.outcome) : t.heroH}</h1>
      <p class="sub">${svc ? T(svc.lede) : t.lede}</p>
      <div class="who">${avatar('face', 104)}<div><strong>${t.name}</strong><span>${esc(S.qualification)}</span><span>${t.role}</span></div></div>
      <div class="actions hero-actions"><a class="btn light big" ${tel}>${ICON.call}${t.call}</a>${S.showReviews ? `<a class="rating" href="${svc ? home : ''}#reviews"><span aria-hidden="true" class="star">★</span> ${t.heroRev}</a>` : ''}</div>
    </div>
    <form class="card" action="https://wa.me/${S.whatsapp}" method="get" target="_blank" rel="noopener" data-form data-plain="${esc(raw('waMsg'))}" data-about="${esc(about('%s'))}" data-name="${esc(['माझे नाव %s.', 'मेरा नाम %s है।', 'My name is %s.'][i])}">
      <h2>${t.formH}</h2>
      <fieldset><legend>${t.formP}</legend>
        <div class="chips">${each(C.topics, (x, k) => `<label><input type="radio" name="topic" value="${T(x)}"${k === n ? ' checked' : ''}><span>${T(x)}</span></label>`)}</div>
      </fieldset>
      <label class="field" for="yourname">${t.formName}</label>
      <input id="yourname" type="text" autocomplete="name">
      <input type="hidden" name="text" value="${esc(msg)}">
      <button class="btn green big" type="submit">${ICON.wa}${t.formGo}</button>
      <p class="small">${t.formNote}</p>
    </form>
  </div>
</div>`;

  const reviewCards = `<div class="reviews" tabindex="0" role="region" aria-label="${t.revH}">${each(C.reviews, (r) => `
      <article class="review"><div class="reviewer"><span class="initial" aria-hidden="true" style="background:${r.c}">${esc(r.who.replace('Dr. ', '')[0].toUpperCase())}</span><div><strong>${esc(r.who)}</strong><span>${esc(r.meta)}</span></div></div>
        <p class="when"><span class="stars" role="img" aria-label="${r.s} / 5">${'★'.repeat(r.s)}<i>${'★'.repeat(5 - r.s)}</i></span> ${r.m} ${t.ago}</p>
        <p class="words" lang="en">${esc(r.text)}</p><button type="button" class="more" aria-expanded="false" data-more="${t.more}" data-less="${t.less}">${t.more}</button></article>`)}
    </div>`;

  const homeMain = () => `
<section id="work" class="wrap pad">
  <h2>${t.workH}</h2>
  <p class="intro">${t.workP}</p>
  <div class="pick">${each(C.services, (s, k) => `
    <button type="button" aria-expanded="${k === 0}" aria-controls="p-${s.id}">${T(s.situation)}</button>
    <div class="panel${k === 0 ? ' on' : ''}" id="p-${s.id}">
      <h3>${T(s.outcome)}</h3>
      <ul class="does">${each(s.items, (x) => `<li><strong>${T(x.name)}</strong> <span class="alt">(${esc(i === 2 ? x.name[0] : x.name[2])})</span><br>${T(x.gets)}</li>`)}</ul>
      <h4>${t.bring}</h4>
      <ul class="docs">${each(s.docs[i], (d) => `<li>${esc(d)}</li>`)}</ul>
      <div class="actions"><a class="btn light" href="${wa(about(C.topics[k][i]))}" data-track="whatsapp">${ICON.wa}${t.waAsk}</a><a class="textlink" href="${link(s)}">${t.more2}</a></div>
    </div>`)}
  </div>
</section>
${S.showReviews ? `
<section id="reviews" class="pale pad-s"><div class="wrap">
  <h2>${t.gotH}</h2>
  <p class="intro">${t.gotP}</p>
  <div class="rows results">${each(C.clientResults, (g) => `
    <div><h3>${T(g.h)}</h3><blockquote><p lang="en">“${esc(g.q)}”</p><footer>${esc(g.who)}, ${T(C.reviewFor[g.who])}</footer></blockquote></div>`)}
  </div>
  <div class="google"><h3>${t.revH}</h3><div class="score">${ICON.google}<b>4.9</b><div><span class="stars" role="img" aria-label="4.9 / 5">★★★★★</span><span>${t.revCount}</span></div></div></div>
  ${reviewCards}
  <div class="scroll-btns"><button type="button" data-scroll="-1" aria-label="${t.prev}"><svg aria-hidden="true" class="i line" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" data-scroll="1" aria-label="${t.next}"><svg aria-hidden="true" class="i line" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button></div>
  <p class="note"><a href="${esc(S.googleReviews)}">${t.revAll}</a><br>${t.revNote}</p>
  ${band(t.ctaHome)}
</div></section>` : `<div class="wrap">${band(t.ctaHome)}</div>`}

<section class="wrap pad-m">
  <h2>${t.expH}</h2>
  <div class="qa ruled">${each(C.expect, (q) => `
    <div><h3>${T(q[0])}</h3><p>${T(q[1])}</p></div>`)}
  </div>
</section>

<section id="services" class="blue pad-s"><div class="wrap">
  <h2>${t.idxH}</h2>
  <p class="intro">${t.other}</p>
  <div class="index">${each(C.index, ([h, names]) => `
    <div><h3>${T(h)}</h3><ul>${each(names, (en) => { const s = C.services.find((y) => y.items.some((x) => x.name[2] === en)); const x = s.items.find((y) => y.name[2] === en); return `<li><a href="${link(s)}#${slug(en)}"><strong>${T(x.name)}</strong><span>${esc(i === 2 ? x.name[0] : en)}</span></a></li>`; })}</ul></div>`)}
  </div>
</div></section>

<section id="about" class="wrap two pad-m">
  <div>${avatar('portrait', 176)}<h2>${t.aboutH}</h2><p class="intro">${t.aboutP}</p></div>
  <dl>${each(C.facts, (f) => `<div><dt>${T(f[0])}</dt><dd>${T(f[1])}</dd></div>`)}</dl>
</section>

<section id="questions" class="wrap pad-b">
  <h2>${t.qH}</h2>
  ${qa(C.questions)}
</section>`;

  const serviceMain = () => `
<section class="wrap pad-s">
  <h2>${t.riskH}</h2>
  <div class="rows">${each(svc.risks, (r) => `
    <div><h3>${T(r[0])}</h3><p>${T(r[1])}</p></div>`)}
  </div>
</section>

<section class="blue pad-s"><div class="wrap">
  <h2 id="do">${t.doH}</h2>
  <div class="qa ruled">${each(svc.items, (x) => `
    <div id="${slug(x.name[2])}"><h3>${T(x.name)}</h3><p class="alt">${esc(i === 2 ? x.name[0] : x.name[2])}</p><p class="gets">${T(x.gets)}</p><p class="need"><strong>${t.when}</strong> ${T(x.when)}</p></div>`)}
  </div>
</div></section>
${S.showReviews && svc.quote ? `
<section class="wrap quote"><blockquote><p lang="en">“${esc(svc.quote[0])}”</p><footer>${esc(svc.quote[1])}, ${T(C.reviewFor[svc.quote[1]])}. <a href="${esc(S.googleReviews)}">${t.revH}</a></footer></blockquote></section>` : ''}

<section class="wrap pad-m">
  <h2 id="steps">${t.stepH}</h2>
  <ol class="steps">${each(svc.steps, (e, k) => `
    <li><span aria-hidden="true">${k + 1}</span><h3>${T(e[0])}</h3><p>${T(e[1])}</p></li>`)}
  </ol>
  ${band(T(svc.cta))}
</section>

<section class="pale pad-s"><div class="wrap qa">
  <div><h2>${t.bring}</h2><ul class="docs large">${each(svc.docs[i], (d) => `<li>${esc(d)}</li>`)}</ul><p>${t.bringP}</p></div>
  <div><h2 id="cost">${t.timeH}</h2><p class="large">${T(svc.time)}</p></div>
</div></section>

<section class="wrap pad-m">
  <h2 id="ask">${t.askH}</h2>
  ${qa(svc.questions)}
  <p class="small general">${t.general}</p>
</section>`;

  const title = svc ? `${svc.items.slice(0, 2).map((x) => x.name[i]).join(', ')} | ${raw('name')}` : `${raw('name')} | ${raw('role')}`;
  const desc = svc ? svc.lede[i] : raw('lede');
  const ld = { '@context': 'https://schema.org', '@type': 'LegalService', name: raw('name'), telephone: '+' + S.phone, email: S.email, image: `${S.url}/assets/share.jpg`, address: raw('addr'), areaServed: ['Pune', 'Pimpri-Chinchwad'], openingHours: 'Mo-Sa 08:00-22:00' };

  return `${head({ lang, title, desc, root, path: svc ? svc.id + '/' : '' })}
<body data-page="${svc ? svc.id : 'home'}">
${svc ? '' : popup(root, front)}${hero}
<main>
${svc ? serviceMain() : homeMain()}

<section id="office" class="brick">
  <img class="office-photo" src="${root}assets/shaniwar-wada.webp" alt="${t.swAlt}" width="1920" height="1050" loading="lazy">
  <div class="wrap two pad-o">
    <div><h2>${t.offH}</h2><p class="intro">${t.offP}</p></div>
    <div>
      <a class="number" ${tel}>${S.phoneShown}</a>
      <p class="addr">${t.addr}</p><p>${t.hours}</p><p class="email">${esc(S.email)}</p>
      <div class="ways"><a class="btn light" href="${wa(msg)}" data-track="whatsapp">${ICON.wa}${t.wa}</a><a class="btn line-w" href="sms:+${S.phone}" data-track="sms">${ICON.sms}${t.sms}</a><a class="btn line-w" href="mailto:${esc(S.email)}" data-track="email">${ICON.mail}${t.mail}</a><a class="btn line-w" href="${esc(S.map)}" data-track="directions">${ICON.pin}${t.dir}</a></div>
    </div>
  </div>
</section>
${svc ? `
<section class="wrap pad-s others"><h2>${t.elseH}</h2><div>${each(C.services.filter((s) => s !== svc), (s) => `<a href="${link(s)}">${T(s.situation)}</a>`)}</div></section>` : ''}
</main>

<footer class="foot"><div class="wrap">
  <p>${t.legal}</p>
  <p><strong>${t.privH}</strong> ${t.priv}</p>
  <p>${t.photos} <a href="https://commons.wikimedia.org/wiki/File:Shaniwar_Wada_by_Kshitij.jpg">Kshitij Charania</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0">CC BY-SA 4.0</a>). ${t.photoEdit}</p>${S.preview ? `
  <p>${['हा मसुदा तपासणीसाठी आहे.', 'यह मसौदा जाँच के लिए है।', 'Draft for review.'][i]}</p>` : ''}
</div></footer>

<div class="bar"><a ${tel}>${ICON.call}${t.barCall}</a><a href="${wa(msg)}" data-track="whatsapp">${ICON.wa}WhatsApp</a><a href="${esc(S.map)}" data-track="directions">${ICON.pin}${t.barDir}</a></div>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<script src="${root}assets/site.js?v=${v}" defer></script>
</body>
</html>
`.replace(/<a (?![^>]*target=)([^>]*href="https:[^>]*)>/g, '<a $1 target="_blank" rel="noopener">').replace(/\n{3,}/g, '\n\n');
}

// On every homepage. site.js opens it for readers who have not chosen a language yet.
// On the main address, readers who already chose Hindi or English go straight there.
function popup(root, front) {
  return `${front ? `<script>try{var l=localStorage.getItem('lang');if(/^(hi|en)$/.test(l)&&!/choose/.test(location.search))location.replace('./'+l+'/')}catch(e){}</script>
` : ''}<dialog class="popup" aria-labelledby="popup-title">
  <button type="button" class="close" aria-label="बंद करा / Close"><svg aria-hidden="true" class="i line" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  <div class="popup-who"><img src="${root}assets/avatar.webp" alt="" width="72" height="72"><p><strong>${esc(C.text.shortName[0])}</strong> <span lang="en">${esc(C.text.shortName[2])}</span></p></div>
  <h2 id="popup-title" tabindex="-1" autofocus>${each(C.askLanguage, (q, k) => `<span lang="${LANGS[k]}">${esc(q)}</span> `)}</h2>
  ${each(LANGS, (l, k) => `<a lang="${l}" data-lang="${l}" href="${root}${l}/"><strong>${LANG_NAMES[k]}</strong><span>${esc(C.readIn[k])}</span></a>`)}
</dialog>
`;
}

cpSync(join(SRC, 'assets'), join(OUT, 'assets'), { recursive: true });
for (const f of ['style.css', 'site.js']) writeFileSync(join(OUT, 'assets', f), read(f));
const put = (path, html) => { mkdirSync(join(OUT, path), { recursive: true }); writeFileSync(join(OUT, path, 'index.html'), html); };
put('', page(0, undefined, true));
LANGS.forEach((l, i) => { put(l, page(i)); C.services.forEach((s) => put(`${l}/${s.id}`, page(i, s))); });
writeFileSync(join(OUT, '.nojekyll'), '');
writeFileSync(join(OUT, 'robots.txt'), S.preview ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n`);
writeFileSync(join(OUT, '404.html'), `<!doctype html><html lang="mr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>404</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#336a9b;color:#fdfefe;font:20px/1.6 system-ui,sans-serif;text-align:center}a{color:inherit}</style></head><body><p>हे पान सापडले नाही.<br>यह पेज नहीं मिला।<br>This page was not found.<br><a href="${S.url}/">${esc(C.text.name[0])}</a></p></body></html>\n`);
console.log('Built', 2 + LANGS.length * (1 + C.services.length), 'pages into docs/');
