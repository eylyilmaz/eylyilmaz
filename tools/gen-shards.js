// Proje "data shard"larını üretir → assets/shard-*.svg, assets/shards-locked.svg
const fs = require('fs');
const path = require('path');
const out = f => path.join(__dirname, '..', 'assets', f);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const shards = [
  {
    file: 'shard-vizyon-v2.svg', idx: '01', featured: true, a: '#7FF6FF', b: '#FF4FD8',
    title: 'Vizyon v2', desc: ['Kullanıcı girişli film &', 'dizi takip uygulaması'],
    payload: ['Node.js · Express', 'MySQL · TiDB Cloud', 'kayıt / giriş · listeler', 'bölüm takibi · öneriler'],
    host: 'vizyon-v2.onrender.com',
  },
  {
    file: 'shard-vizyon.svg', idx: '02', a: '#7FF6FF', b: '#B79CFF',
    title: 'Vizyon', desc: ['Film & dizi keşif', 'uygulaması (statik)'],
    payload: ['HTML · CSS · JS', 'TMDB API', 'tür filtresi · arama', '“Ne İzlesem?” sihirbazı'],
    host: 'eylyilmaz.github.io/vizyon', link: '▸ v1 · devamı: Vizyon v2',
  },
  {
    file: 'shard-portfolio.svg', idx: '03', a: '#FF4FD8', b: '#B79CFF',
    title: 'Portfolyo', desc: ['Kişisel web sitem', ''],
    payload: ['HTML · CSS · JS', 'hakkımda · eğitim', 'yetenekler · projeler', 'GitHub Pages'],
    host: 'eylyilmaz.github.io',
  },
];

const SHAPE = 'M24 4 H262 L316 58 V392 L296 412 H24 L4 392 V24z';

for (const s of shards) {
  const pins = Array.from({ length: 12 }, (_, i) =>
    `<rect x="${40 + i * 20}" y="414" width="12" height="20" rx="1.5" fill="#FCEE0A" fill-opacity="${i % 3 === 1 ? '.95' : '.6'}"/>`).join('');
  const payload = s.payload.map((p, i) =>
    `<text x="30" y="${266 + i * 22}" font-size="12" fill="#C3CBEE"><tspan fill="${i % 2 ? s.b : s.a}">▸</tspan> ${esc(p)}</text>`).join('\n    ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 440" width="320" height="440" role="img" aria-label="${esc(s.title)} — ${esc(s.desc.join(' '))}">
  <defs>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${s.a}"/><stop offset="1" stop-color="${s.b}"/></linearGradient>
    <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#120E30"/><stop offset="1" stop-color="#07061A"/></linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="shape"><path d="${SHAPE}"/></clipPath>
    <pattern id="circuit" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M0 20 H14 L20 14 V0 M40 28 H28 L22 34 V40" fill="none" stroke="${s.a}" stroke-opacity=".07"/>
      <circle cx="14" cy="20" r="1.5" fill="${s.a}" fill-opacity=".12"/>
    </pattern>
    <filter id="glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <style>
    text{font-family:'JetBrains Mono','Cascadia Code',Consolas,'Courier New',monospace;white-space:pre}
    .sheen{animation:sh 5s ease-in-out infinite}@keyframes sh{0%{transform:translate(-260px,0) skewX(-20deg)}60%,100%{transform:translate(380px,0) skewX(-20deg)}}
    .live{animation:lv 1.6s ease-in-out infinite}@keyframes lv{50%{opacity:.3}}
    .rgb1{animation:rgb 4.5s steps(1) infinite}.rgb2{animation:rgb 4.5s steps(1) infinite .06s}
    @keyframes rgb{0%,88%,100%{opacity:0;transform:none}90%{opacity:.8;transform:translateX(-3px)}93%{opacity:.6;transform:translateX(3px)}}
  </style>
  <path d="${SHAPE}" fill="url(#body)"/>
  <g clip-path="url(#shape)">
    <rect width="320" height="440" fill="url(#circuit)"/>
    <rect class="sheen" x="0" y="0" width="90" height="440" fill="url(#sheen)"/>
    <rect x="4" y="4" width="312" height="4" fill="url(#edge)"/>
  </g>
  <path d="${SHAPE}" fill="none" stroke="url(#edge)" stroke-width="1.8" filter="url(#glow)"/>
  ${pins}

  <text x="30" y="36" font-size="10" fill="${s.a}" letter-spacing="3">DATA SHARD</text>
  ${s.featured ? `<text x="30" y="52" font-size="10" fill="#FCEE0A" letter-spacing="2">★ FEATURED</text>` : ''}
  ${s.link ? `<text x="30" y="52" font-size="10" fill="#FCEE0A" letter-spacing="1">${esc(s.link)}</text>` : ''}
  <text x="290" y="112" font-size="72" font-weight="700" fill="none" stroke="url(#edge)" stroke-width="1.4" text-anchor="end" opacity=".85">${s.idx}</text>

  <text x="30" y="158" font-size="27" font-weight="700" fill="${s.a}" class="rgb1">${esc(s.title)}</text>
  <text x="30" y="158" font-size="27" font-weight="700" fill="${s.b}" class="rgb2">${esc(s.title)}</text>
  <text x="30" y="158" font-size="27" font-weight="700" fill="#EAF6FF" filter="url(#glow)">${esc(s.title)}</text>
  <text x="30" y="186" font-size="12" fill="#C3CBEE">${esc(s.desc[0])}</text>
  <text x="30" y="204" font-size="12" fill="#C3CBEE">${esc(s.desc[1])}</text>

  <path d="M30 228 H290" stroke="url(#edge)" stroke-opacity=".5" stroke-dasharray="2 4"/>
  <text x="30" y="246" font-size="10" fill="#8C86C9" letter-spacing="2">&gt; PAYLOAD</text>
  ${payload}

  <circle cx="36" cy="372" r="4" fill="#A6FF3B" class="live" filter="url(#glow)"/>
  <text x="46" y="376" font-size="11" fill="#A6FF3B" letter-spacing="2">LIVE</text>
  <text x="290" y="376" font-size="11" font-weight="700" fill="#FCEE0A" text-anchor="end" letter-spacing="2">▶ JACK IN</text>
  <text x="30" y="398" font-size="9" fill="#8C86C9">${esc(s.host)}</text>
</svg>
`;
  fs.writeFileSync(out(s.file), svg);
}

// ---- kilitli (private) shard'lar
const locked = [
  { x: 510, title: 'Dizge', lines: ['Takip ve tahsilat çalışma alanı. Sigorta', 'Takip Sistemi’ni Node.js ile ileri taşıyan', 'yeni sürüm.'], note: 'Geliştiriliyor', tech: 'Node.js · Express · MySQL', a: '#B79CFF' },
  { x: 10, title: 'Sigorta Takip Sistemi', lines: ['Poliçe, müşteri ve süreç takibini tek', 'yerden yöneten web tabanlı sigorta', 'yönetim sistemi.'], note: 'Kişisel proje', tech: 'C# · ASP.NET Core MVC · EF Core · MySQL', a: '#7FF6FF' },
  { x: 260, y: 222, partial: true, title: 'Sigorta Şirketi Sitesi', lines: ['Ailemin sigorta acentesi için kodladığım', 'site. SSL ve hosting nedeniyle yayındaki', 'sitede yalnızca teklif formum kullanılıyor.'], note: 'Kısmen yayında', tech: 'HTML · CSS · JavaScript', a: '#FCEE0A' },
];
const lockShape = x => `M${x + 34} 10 H${x + 458} L${x + 480} 32 V212 H${x + 34} L${x + 22} 200 V22z`;
let body = '';
locked.forEach((l, i) => {
  const pins = Array.from({ length: 8 }, (_, j) => `<rect x="${l.x}" y="${30 + j * 22}" width="18" height="12" rx="1.5" fill="#FCEE0A" fill-opacity=".45"/>`).join('');
  body += `
  <g transform="translate(0 ${l.y || 0})">
  <path d="${lockShape(l.x)}" fill="#0A0820" stroke="${l.a}" stroke-opacity=".55"${l.partial ? "" : " stroke-dasharray=\"6 4\""}/>
  <path d="${lockShape(l.x)}" fill="url(#hatch)"/>
  ${pins}
  <g transform="translate(${l.x + 50} 0)">
    <text x="0" y="40" font-size="10" fill="#FF4FD8" letter-spacing="3">${l.partial ? "PARTIAL SYNC" : "ENCRYPTED SHARD"}</text>
    ${l.partial ? "" : `<g class="scr${i}a"><text x="160" y="40" font-size="10" fill="#8C86C9" letter-spacing="1">0x7A·E9·1C·██·55</text></g>
    <g class="scr${i}b"><text x="160" y="40" font-size="10" fill="#8C86C9" letter-spacing="1">0x██·BD·7A·E9·██</text></g>`}
    <text x="0" y="80" font-size="24" font-weight="700" fill="#EAF6FF" class="gl" style="animation-delay:${i * 1.7}s">${esc(l.title)}</text>
    ${l.lines.map((t, k) => `<text x="0" y="${106 + k * 19}" font-size="12" fill="#C3CBEE">${esc(t)}</text>`).join("")}
    <text x="0" y="172" font-size="11" fill="#8C86C9">${esc(l.note)}</text>
    <text x="0" y="196" font-size="11" fill="${l.a}">${esc(l.tech)}</text>
    ${l.partial ? `<g transform="translate(398 70)" filter="url(#glow)">
      <rect x="-22" y="-14" width="44" height="34" rx="3" fill="none" stroke="#FCEE0A" stroke-width="1.8"/>
      <rect x="-18" y="-10" width="18" height="26" rx="1.5" fill="#FCEE0A" class="half"/>
    </g>
    <text x="398" y="112" font-size="9" fill="#FCEE0A" text-anchor="middle" letter-spacing="2">KISMEN</text>` : `<g transform="translate(398 70)" fill="none" stroke="#FF4FD8" stroke-width="1.8" filter="url(#glow)">
      <path d="M-9 0 V-8 a9 9 0 0 1 18 0 V0"/><rect x="-13" y="0" width="26" height="20" rx="2"/>
      <circle cx="0" cy="9" r="2.4" fill="#FF4FD8" stroke="none"/>
    </g>
    <text x="398" y="112" font-size="9" fill="#FF4FD8" text-anchor="middle" letter-spacing="2">PRIVATE</text>`}
  </g>
  </g>`;
});
// Sigorta Takip → Dizge bağlantısı (Dizge onun yeni sürümü)
body += `
  <g class="link">
    <path d="M255 212 V221 H755 V212" fill="none" stroke="#FCEE0A" stroke-width="1.5" stroke-dasharray="4 3" stroke-opacity=".7" class="flow"/>
    <rect x="452" y="213" width="106" height="16" rx="3" fill="#04030B" stroke="#FCEE0A" stroke-width="1"/>
    <text x="505" y="225" font-size="10" font-weight="700" fill="#FCEE0A" text-anchor="middle" letter-spacing="1.5">v2 · DEVAMI ›</text>
  </g>`;
const lockedSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 444" width="1000" height="444" role="img" aria-label="Private projeler: Sigorta Takip Sistemi ve onun yeni sürümü Dizge. Dizge — Sigorta Takip Sistemi’ni Node.js ile ileri taşıyan takip ve tahsilat çalışma alanı, geliştiriliyor; Sigorta Takip Sistemi — poliçe, müşteri ve süreç takibi yapan web tabanlı sigorta yönetim sistemi, kişisel proje; Sigorta Şirketi Sitesi — ailemin sigorta acentesi için kodladığım site, teklif formu yayındaki sitede kullanılıyor, kısmen yayında">
  <defs>
    <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="10" fill="#B79CFF" opacity=".05"/></pattern>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <style>
    text{font-family:'JetBrains Mono','Cascadia Code',Consolas,'Courier New',monospace;white-space:pre}
    .scr0a,.scr1a{animation:sa .9s steps(1) infinite}.scr0b,.scr1b{animation:sb .9s steps(1) infinite}
    .scr1a,.scr1b{animation-delay:-.4s}
    .flow{animation:flow 1s linear infinite}@keyframes flow{to{stroke-dashoffset:-7}}
    .half{animation:half 2.6s ease-in-out infinite}@keyframes half{50%{opacity:.45}}
    @keyframes sa{50%{opacity:0}}@keyframes sb{0%{opacity:0}50%{opacity:1}}
    .gl{animation:gl 5s steps(1) infinite}@keyframes gl{0%,100%{transform:none}93%{transform:translateX(3px)}95%{transform:translateX(-2px)}97%{transform:none}}
  </style>${body}
</svg>
`;
fs.writeFileSync(out('shards-locked.svg'), lockedSvg);
console.log('shard dosyaları yazıldı');

