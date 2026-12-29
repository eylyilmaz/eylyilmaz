// Kutusuz, tek parça akan profil: üst üste dizilen dilimler → assets/flow-*.svg
// Hepsi aynı zemin rengini kullanır; README'de align="top" ile aralarında boşluk kalmaz.
const fs = require('fs');
const path = require('path');
const A = f => path.join(__dirname, '..', 'assets', f);
const C = { cy: '#7FF6FF', la: '#B79CFF', pk: '#FF4FD8', ye: '#FCEE0A', gr: '#A6FF3B', tx: '#EAF6FF', so: '#C3CBEE', di: '#9A94D6' };
const BG = '#07061A';
const X = 92; // yazıların başladığı yer, kablonun sağı
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (x, y, size, fill, s, more = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${more}>${esc(s)}</text>`;

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stars = (w, h) => Array.from({ length: Math.round(w * h / 22000) }, () =>
  `<circle class="tw" cx="${Math.round(rnd() * w)}" cy="${Math.round(rnd() * h)}" r="${(0.7 + rnd() * 0.6).toFixed(1)}" style="animation-delay:-${(rnd() * 4).toFixed(1)}s"/>`).join('');

// sayfanın iki kenarından inen soluk çizgi: üstteki ve alttaki renkli köşeleri birbirine bağlar
const edge = (h, left = true, right = true, w = 1000) => `<path d="${left ? `M1 0 V${h}` : ''} ${right ? `M${w - 1} 0 V${h}` : ''}" stroke="${C.la}" stroke-opacity=".28" stroke-width="1.6"/>`;

// from/to: soldaki kablonun rengi; bir dilimin bittiği renk sonrakinin başladığı renktir
function slice(file, h, label, body, { w = 1000, from, via, to, fade, left = true, right = true } = {}) {
  const cable = from ? `<rect x="43" y="0" width="2" height="${h}" fill="url(#cable)"/>` : '';
  fs.writeFileSync(A(file), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">
  <defs>
    ${from ? `<linearGradient id="cable" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${h}"><stop offset="0" stop-color="${from}"/>${via ? `<stop offset=".35" stop-color="${via}"/>` : ''}<stop offset="1" stop-color="${to}"${fade ? ' stop-opacity="0"' : ''}/></linearGradient>` : ''}
    <linearGradient id="lucy" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.tx}"/><stop offset=".35" stop-color="${C.cy}"/><stop offset=".7" stop-color="${C.la}"/><stop offset="1" stop-color="${C.pk}"/></linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <style>
    text{font-family:'JetBrains Mono','Cascadia Code',Consolas,'Courier New',monospace;white-space:pre}
    .tw{animation:tw 3.6s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.2}50%{opacity:.9}}
    .live{animation:lv 1.6s ease-in-out infinite}@keyframes lv{50%{opacity:.35}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}}
  </style>
  <rect width="${w}" height="${h}" fill="${BG}"/>
  <g fill="${C.tx}">${stars(w, h)}</g>
  ${edge(h, left, right, w)}
  ${cable}
  ${body}
</svg>
`);
}
// çizgi üstündeki küçük çip: gövde, iki yanda sarı bacaklar, ortada yanıp sönen çekirdek
const node = (y, c, big) => {
  const r = big ? 15 : 11, n = big ? 4 : 3, step = big ? 7 : 6.5;
  const pins = Array.from({ length: n }, (_, k) => {
    const py = (y + (k - (n - 1) / 2) * step - 1.25).toFixed(2);
    return `<rect x="${44 - r - 6}" y="${py}" width="5" height="2.5"/><rect x="${44 + r + 1}" y="${py}" width="5" height="2.5"/>`;
  }).join('');
  return `<g fill="${C.ye}" fill-opacity=".75">${pins}</g>` +
    `<path d="M${44 - r} ${y - r} H${44 + r - 5} L${44 + r} ${y - r + 5} V${y + r} H${44 - r}z" fill="${BG}" stroke="${c}" stroke-width="2" filter="url(#glow)"/>` +
    `<rect x="${44 - r * 0.4}" y="${y - r * 0.4}" width="${r * 0.8}" height="${r * 0.8}" rx="1" fill="${c}" class="live"/>`;
};
const link = (y, s, c = C.ye) => T(960, y, 17, c, s + ' ↗', 'text-anchor="end" font-weight="700"');

// ---- bölüm başlıkları (CYBERWARE kendi diliminin içinde, aynı ölçülerle)
// tick: kenar çizgisinin üstünde kısa renkli parça (sağda ya da solda)
const head = (t, sub, tick, side) => T(33, 64, 40, 'url(#lucy)', t, 'font-weight="700" letter-spacing="2" filter="url(#glow)"') + T(966, 62, 16, C.di, sub, 'text-anchor="end"') +
  `<rect x="34" y="79" width="150" height="3" fill="url(#lucy)"/><rect x="189" y="79" width="20" height="3" fill="${C.ye}"/>` +
  `<path d="M${side === 'sol' ? 1.5 : 998.5} 38 V76" stroke="${tick}" stroke-width="3"/>`;
slice('flow-baslik-projeler.svg', 122, 'DATA SHARDS — projects', '<g transform="translate(0 26)">' + head('DATA SHARDS', 'projects', C.pk, 'sol') + '</g>');
slice('flow-baslik-katki.svg', 93, 'TRACE — contributions', '<g transform="translate(0 1)">' + head('TRACE', 'contributions', C.la, 'sol') + '</g>');

// ---- projeler
slice('flow-dizge.svg', 242, 'Dizge — kayıt, takip ve tahsilat için esnek bir çalışma alanı; yayında',
  '<g transform="translate(0 16)">' + node(66, C.cy, true) + T(X, 30, 15, C.cy, 'featured project', 'letter-spacing="2"') +
  T(X, 82, 46, 'url(#lucy)', 'Dizge', 'font-weight="700" filter="url(#glow)"') + link(76, 'dizge.onrender.com') +
  T(X, 122, 20, C.tx, 'Kayıt, takip ve tahsilat için esnek bir çalışma alanı.') +
  T(X, 152, 18, C.so, 'C# ile yazdığım Sigorta Takip Sistemi’nin yeni sürümü.') +
  T(X, 186, 16, C.di, 'Node.js · Express · MySQL · TiDB Cloud  /  staj ve kişisel proje') + '</g>', { from: BG, via: C.cy, to: C.la });
const row = (file, title, host, desc, tech, from, to, fade) => slice(file, 136, `${title} — ${desc}`,
  node(32, from) + T(X, 42, 30, C.tx, title, 'font-weight="700"') + link(40, host) +
  T(X, 74, 18, C.so, desc) + T(X, 102, 16, C.di, tech), { from, to, fade });
row('flow-vizyon-v2.svg', 'Vizyon v2', 'vizyon-v2.onrender.com', 'Kullanıcı girişli film ve dizi takip uygulaması.', 'Node.js · Express · MySQL · TiDB Cloud', C.la, C.la);
row('flow-vizyon.svg', 'Vizyon', 'eylyilmaz.github.io/vizyon', 'Aynı fikrin girişsiz ilk hali: film ve dizi keşfi.', 'HTML · CSS · JavaScript · TMDB API', C.la, C.pk);
// çizgi Portfolio'da söner
row('flow-portfolyo.svg', 'Portfolio', 'eylyilmaz.github.io', 'Kişisel web sitem.', 'HTML · CSS · JavaScript', C.pk, C.pk, true);

// ---- iletişim
[['flow-portfolyo-link.svg', 'portfolio', C.cy], ['flow-linkedin.svg', 'linkedin', C.la], ['flow-mail.svg', 'e-mail', C.pk]].forEach(([f, t, c], i) =>
  slice(f, 90, t, T(200, 52, 22, c, t + ' ↗', 'text-anchor="middle" font-weight="700"'), { w: 400, left: i === 0, right: i === 2 }));

// ---- üst ve alt: var olan çizimlerin çerçevesiz hali
const swap = (s, list) => list.reduce((t, [a, b]) => { if (t.split(a).length !== 2) throw Error('bulunamadı: ' + a.slice(0, 60)); return t.replace(a, () => b); }, s);
const read = f => fs.readFileSync(A(f), 'utf8').replace(/\r\n/g, '\n');
let top = swap(read('boot.svg'), [
  ['<rect x="10" y="10" width="980" height="440" rx="18"/></clipPath>', '<path d="M0 460 V18 Q0 0 18 0 H982 Q1000 0 1000 18 V460z"/></clipPath>'],
  ['<rect x="10" y="10" width="980" height="440" fill="url(#sky)"/>', '<rect width="1000" height="460" fill="url(#sky)"/>'],
  ['<stop offset=".6" stop-color="#0A0920"/><stop offset="1" stop-color="#190C30"/>', `<stop offset="1" stop-color="${BG}"/>`],
  ['<rect x="600" y="330" width="390" height="120" fill="url(#fog)"/>', '<rect x="560" y="330" width="440" height="120" fill="url(#fog)" mask="url(#side)"/>'],
  ['<clipPath id="card">', '<linearGradient id="sideg"><stop offset="0" stop-color="#000"/><stop offset=".4" stop-color="#fff"/></linearGradient><mask id="side"><rect x="560" y="330" width="440" height="120" fill="url(#sideg)"/></mask><linearGradient id="gnd"><stop offset="0" stop-color="#7FF6FF" stop-opacity="0"/><stop offset=".6" stop-color="#B79CFF"/><stop offset="1" stop-color="#FF4FD8"/></linearGradient><clipPath id="card">'],
  ['      <g font-size="13">', '      <g font-size="14.5">'],
]);
const cut = (s, a, b, r = '') => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw Error('kesilemedi: ' + a); return s.slice(0, i) + r + s.slice(j); };
top = cut(top, '  <rect x="10" y="10" width="980" height="440" rx="18" fill="url(#scan)"/>', '</svg>',
  '  <defs><linearGradient id="kenar" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="460"><stop offset="0" stop-color="#B79CFF" stop-opacity=".75"/><stop offset="1" stop-color="#B79CFF" stop-opacity=".28"/></linearGradient></defs>\n' +
  '  <path d="M1 460 V19 Q1 1 19 1 H981 Q999 1 999 19 V460" fill="none" stroke="url(#kenar)" stroke-width="1.6"/>\n' +
  '  <g fill="none" stroke-width="3"><path d="M1.5 44 V20 Q1.5 1.5 20 1.5 H62" stroke="#7FF6FF"/><path d="M998.5 140 V176" stroke="#FCEE0A"/></g>\n');
top = cut(top, '          <rect x="222" y="360"', '        </g>', '          <rect x="236" y="360" width="8" height="15" fill="#FF4FD8" class="blink"/>\n');
top = top.replace(/(\n {4}<!-- ===== SOL ===== -->)/, '\n    <rect y="450" width="1000" height="10" fill="#07061A"/><rect x="560" y="449" width="440" height="2" fill="url(#gnd)" filter="url(#glow)"/>$1');
fs.writeFileSync(A('flow-ust.svg'), top);

let moon = swap(read('moon.svg'), [
  ['<rect x="10" y="10" width="980" height="280" rx="18"/></clipPath>', '<path d="M0 0 H1000 V282 Q1000 300 982 300 H18 Q0 300 0 282z"/></clipPath>'],
  ['<rect x="10" y="10" width="980" height="280" fill="url(#sky)"/>', '<rect width="1000" height="300" fill="url(#sky)"/>'],
  ['<stop offset="0" stop-color="#02020A"/><stop offset="1" stop-color="#0B0A22"/>', `<stop offset="0" stop-color="${BG}"/><stop offset="1" stop-color="#0B0A22"/>`],
]);
moon = cut(moon, '  <rect x="10" y="10" width="980" height="280" rx="18" fill="none"', '</svg>',
  '  <defs><linearGradient id="kenar" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="300"><stop offset="0" stop-color="#B79CFF" stop-opacity=".28"/><stop offset="1" stop-color="#B79CFF" stop-opacity=".75"/></linearGradient></defs>\n' +
  '  <path d="M1 0 V281 Q1 299 19 299 H981 Q999 299 999 281 V0" fill="none" stroke="url(#kenar)" stroke-width="1.6"/>\n' +
  '  <path d="M942 298.5 H980 Q998.5 298.5 998.5 280 V248" fill="none" stroke="#FF4FD8" stroke-width="3"/>\n');
fs.writeFileSync(A('flow-ay.svg'), moon);
// ---- yetenekler: breach.svg'nin çerçevesiz hali (önce tools/gen-breach.js)
let cyber = read('breach.svg');
cyber = cut(cyber, '  <rect x="10" y="10" width="980" height="354" fill="#07060F"/>', '  <g transform="translate(8 14) scale(.74)">',
  '  <rect width="1000" height="470" fill="' + BG + '"/>\n  <g fill="' + C.tx + '">' + stars(1000, 470) + '</g>\n' +
  edge(470) + head('CYBERWARE', 'skills', C.cy, 'sag') +
  '\n  <g transform="translate(0 92)">\n');
cyber = cut(cyber, '  <!-- köşe HUD işaretleri -->', '</svg>', '  </g>\n');
cyber = swap(cyber, [
  ['viewBox="0 0 1000 374" width="1000" height="374"', 'viewBox="0 0 1000 470" width="1000" height="470"'],
  ['    .sm{font-size:14px}\n', '    .sm{font-size:14px}\n    .tw{animation:tw 3.6s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.2}50%{opacity:.9}}\n'],
  ['    <rect x="400" y="324" width="566" height="26" fill="#FCEE0A"/>\n', ''],
  ['<text x="683" y="342" font-size="12" font-weight="700" fill="#07060F" style="text-anchor:middle"', '<text x="400" y="344" font-size="14" font-weight="700" fill="#FCEE0A"'],
]);
fs.writeFileSync(A('flow-cyberware.svg'), cyber);
console.log('akış dilimleri yazıldı');
