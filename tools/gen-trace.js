// Katkı takvimini "Night City silüeti"ne çevirir → assets/trace.svg
// Kullanım: node tools/gen-trace.js [kullanıcı]
// GITHUB_TOKEN varsa GraphQL API'den, yoksa herkese açık katkı sayfasından okur.
const fs = require('fs');
const path = require('path');

const LOGIN = process.argv[2] || process.env.GH_USER || 'eylyilmaz';
const OUT = path.join(__dirname, '..', 'assets', 'trace.svg');

async function fromGraphQL(token) {
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{
    weeks{contributionDays{date contributionCount}}}}}}`;
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'trace-svg' },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
  });
  const j = await r.json();
  if (!j.data || !j.data.user) throw new Error('GraphQL: ' + JSON.stringify(j.errors || j));
  return j.data.user.contributionsCollection.contributionCalendar.weeks
    .map(w => w.contributionDays.map(d => ({ date: d.date, count: d.contributionCount })));
}

async function fromPublicPage() {
  const r = await fetch(`https://github.com/users/${LOGIN}/contributions`, { headers: { 'User-Agent': 'trace-svg' } });
  const html = await r.text();
  const days = new Map();
  // <td ... data-date="2026-01-05" id="contribution-day-component-0-0" data-level="0">
  for (const m of html.matchAll(/<td[^>]*data-date="(\d{4}-\d\d-\d\d)"[^>]*id="([^"]+)"[^>]*>/g)) days.set(m[2], { date: m[1], count: 0 });
  // <tool-tip for="contribution-day-component-0-0">3 contributions on ...</tool-tip>
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)<\/tool-tip>/g)) {
    const d = days.get(m[1]);
    const n = m[2].match(/^(\d+)/);
    if (d && n) d.count = +n[1];
  }
  const list = [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
  if (!list.length) throw new Error('katkı sayfası okunamadı');
  // pazar başlangıçlı haftalara böl
  const weeks = [];
  let cur = [];
  for (const d of list) {
    if (new Date(d.date + 'T00:00:00Z').getUTCDay() === 0 && cur.length) { weeks.push(cur); cur = []; }
    cur.push(d);
  }
  if (cur.length) weeks.push(cur);
  return weeks;
}

function stats(weeks) {
  const days = weeks.flat();
  const total = days.reduce((s, d) => s + d.count, 0);
  const active = days.filter(d => d.count > 0).length;
  let longest = 0, run = 0;
  for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
  let current = 0;
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--; // bugün henüz commit yoksa seri dünden sayılır
  for (; i >= 0 && days[i].count > 0; i--) current++;
  const best = days.reduce((b, d) => (d.count > b.count ? d : b), { count: 0, date: '' });
  return { total, active, longest, current, best };
}

const C = { cyan: '#7FF6FF', lav: '#B79CFF', mag: '#FF4FD8', yel: '#FCEE0A', lime: '#A6FF3B', txt: '#EAF6FF', dim: '#8C86C9' };
const level = n => (n <= 0 ? null : n <= 2 ? C.cyan : n <= 5 ? C.lav : n <= 9 ? C.mag : C.yel);
const AYLAR = ['OCA', 'ŞUB', 'MAR', 'NİS', 'MAY', 'HAZ', 'TEM', 'AĞU', 'EYL', 'EKİ', 'KAS', 'ARA'];

function render(weeks) {
  const s = stats(weeks);
  const maxWeek = Math.max(1, ...weeks.map(w => w.reduce((a, d) => a + d.count, 0)));
  const BASE = 276, X0 = 24, STEP = 18, W = 15;
  let city = '', wins = '', roofs = '', months = '';
  let lastMonth = -1;
  weeks.forEach((w, i) => {
    const x = X0 + i * STEP;
    const sum = w.reduce((a, d) => a + d.count, 0);
    const act = w.filter(d => d.count > 0).length;
    // sabit şehir profili (her hafta aynı binayı çizer), katkılar binayı yükseltir ve ışıklarını yakar
    const rnd = (Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
    const r01 = Math.abs(rnd);
    const cap = x < 400 ? 50 : 130;                       // sol üstte istatistiklere yer bırak
    const h = Math.min(cap + 40, 26 + Math.round(r01 * cap) + act * 6 + Math.round(40 * Math.sqrt(sum / maxWeek)));
    const y = BASE - h;
    const isNow = i === weeks.length - 1;
    city += `<rect x="${x}" y="${y}" width="${W}" height="${h}" fill="#08071A" stroke="${isNow ? C.yel : '#2A1F55'}" stroke-width="${isNow ? 1.4 : 1}"/>`;
    if (sum > 0) roofs += `<rect x="${x}" y="${y - 1}" width="${W}" height="2" fill="${level(Math.max(...w.map(d => d.count)))}"/>`;
    // sönük pencereler (şehir hep orada)
    for (let wy = y + 8; wy < BASE - 6; wy += 9) {
      if (((i * 7 + wy) % 5) === 0) continue;
      wins += `<rect x="${x + 3}" y="${wy}" width="3" height="3" fill="#1E1848"/><rect x="${x + 9}" y="${wy}" width="3" height="3" fill="#1E1848"/>`;
    }
    // her aktif gün yanan bir pencere, alttan yukarı
    let k = 0;
    w.forEach(d => {
      const col = level(d.count);
      if (!col) return;
      const wy = BASE - 9 - k * 8;
      wins += `<rect x="${x + 3}" y="${wy}" width="9" height="4" fill="${col}"${d.count > 9 ? ' class="hot"' : ''}><title>${d.date}: ${d.count}</title></rect>`;
      k++;
    });
    const m = +w[0].date.slice(5, 7) - 1;
    if (m !== lastMonth) {
      if (lastMonth !== -1 || +w[0].date.slice(8, 10) <= 7) months += `<text x="${x}" y="306" font-size="9" fill="${C.dim}" letter-spacing="1">${AYLAR[m]}</text>`;
      lastMonth = m;
    }
    if (isNow) roofs += `<text x="${x + W / 2}" y="${y - 10}" font-size="9" fill="${C.yel}" text-anchor="middle">▼</text>`;
  });
  const updated = new Date().toISOString().slice(0, 10);
  const stat = (x, label, val, col) =>
    `<text x="${x}" y="114" font-size="20" font-weight="700" fill="${col}">${val}</text><text x="${x}" y="130" font-size="9" fill="${C.dim}" letter-spacing="2">${label}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 320" width="1000" height="320" role="img" aria-label="Katkı silüeti: son bir yılda ${s.total} katkı, ${s.active} aktif gün, en uzun seri ${s.longest} gün">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03020A"/><stop offset=".7" stop-color="#0B0922"/><stop offset="1" stop-color="#1B0C32"/></linearGradient>
    <linearGradient id="lucy" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#EAF6FF"/><stop offset=".35" stop-color="${C.cyan}"/><stop offset=".7" stop-color="${C.lav}"/><stop offset="1" stop-color="${C.mag}"/></linearGradient>
    <linearGradient id="rail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset=".2" stop-color="${C.cyan}"/><stop offset=".8" stop-color="${C.mag}"/><stop offset="1" stop-color="${C.mag}" stop-opacity="0"/></linearGradient>
    <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.mag}" stop-opacity="0"/><stop offset="1" stop-color="${C.mag}" stop-opacity=".22"/></linearGradient>
    <radialGradient id="moon" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#E4E8FF"/><stop offset="1" stop-color="#A9B4E6"/></radialGradient>
    <radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#CFF8FF" stop-opacity=".45"/><stop offset="1" stop-color="${C.lav}" stop-opacity="0"/></radialGradient>
    <clipPath id="card"><rect x="10" y="10" width="980" height="300" rx="16"/></clipPath>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <style>
    text{font-family:'JetBrains Mono','Cascadia Code',Consolas,'Courier New',monospace;white-space:pre}
    .tw{animation:tw 3s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.3}50%{opacity:1}}
    .hot{animation:hot 1.4s steps(1) infinite}@keyframes hot{50%{opacity:.45}}
    .train{animation:train 11s linear infinite}@keyframes train{from{transform:translateX(-120px)}to{transform:translateX(1100px)}}
  </style>
  <g clip-path="url(#card)">
    <rect x="10" y="10" width="980" height="300" fill="url(#sky)"/>
    <g fill="#EAF6FF"><circle class="tw" cx="520" cy="40" r="1.1"/><circle class="tw" cx="640" cy="90" r="1" style="animation-delay:-1s"/><circle class="tw" cx="740" cy="34" r="1.2" style="animation-delay:-2s"/><circle class="tw" cx="960" cy="120" r="1"/><circle class="tw" cx="470" cy="110" r=".9" style="animation-delay:-.6s"/></g>

    <circle cx="880" cy="70" r="80" fill="url(#halo)"/>
    <circle cx="880" cy="70" r="32" fill="url(#moon)"/>
    <g fill="#A3ADDF" opacity=".55"><ellipse cx="870" cy="60" rx="6" ry="4.5"/><ellipse cx="892" cy="82" rx="8" ry="5.5"/><ellipse cx="894" cy="58" rx="3" ry="2.4"/></g>
    <g filter="url(#glow)">
      <path d="M816 40 l2 4.6 4.6 2 -4.6 2 -2 4.6 -2 -4.6 -4.6 -2 4.6 -2z" fill="${C.cyan}" class="tw"/>
      <path d="M830 52 l1.5 3.4 3.4 1.5 -3.4 1.5 -1.5 3.4 -1.5 -3.4 -3.4 -1.5 3.4 -1.5z" fill="${C.yel}" class="tw" style="animation-delay:-1.5s"/>
    </g>

    <text x="34" y="40" font-size="11" fill="${C.yel}" letter-spacing="3">TRACE <tspan fill="${C.dim}">//</tspan> <tspan fill="${C.txt}">commit_skyline</tspan>   <tspan fill="${C.dim}" font-size="9" letter-spacing="1">güncellendi ${updated}</tspan></text>
    <text x="34" y="80" font-size="34" font-weight="700" fill="url(#lucy)" filter="url(#glow)">${s.total}</text>
    <text x="${34 + String(s.total).length * 21 + 10}" y="80" font-size="11" fill="${C.dim}">katkı · son 1 yıl</text>
    ${stat(34, 'AKTİF GÜN', s.active, C.cyan)}
    ${stat(134, 'EN UZUN SERİ', s.longest + 'g', C.mag)}
    ${stat(254, 'ŞU ANKİ SERİ', s.current + 'g', C.yel)}

    <rect x="10" y="200" width="980" height="80" fill="url(#fog)"/>
    <g>${city}</g>
    <g filter="url(#glow)">${roofs}</g>
    <g>${wins}</g>

    <!-- ray + tren (David sarısı) -->
    <rect x="10" y="282" width="980" height="2" fill="url(#rail)" filter="url(#glow)"/>
    <g class="train" filter="url(#glow)">
      <rect x="0" y="272" width="84" height="9" rx="3" fill="${C.yel}"/>
      <g fill="#07061A"><rect x="8" y="274" width="8" height="3"/><rect x="22" y="274" width="8" height="3"/><rect x="36" y="274" width="8" height="3"/><rect x="50" y="274" width="8" height="3"/><rect x="64" y="274" width="8" height="3"/></g>
      <rect x="80" y="274" width="4" height="5" fill="#fff"/>
    </g>
    <rect x="10" y="284" width="980" height="26" fill="#05040F"/>
    ${months}
      </g>
  <rect x="10" y="10" width="980" height="300" rx="16" fill="none" stroke="${C.lav}" stroke-opacity=".35"/>
</svg>
`;
}

(async () => {
  let weeks;
  try {
    weeks = process.env.GITHUB_TOKEN ? await fromGraphQL(process.env.GITHUB_TOKEN) : await fromPublicPage();
  } catch (e) {
    console.error('GraphQL başarısız, açık sayfa deneniyor:', e.message);
    weeks = await fromPublicPage();
  }
  weeks = weeks.slice(-53);
  fs.writeFileSync(OUT, render(weeks));
  const s = stats(weeks);
  console.log(`trace.svg yazıldı · ${weeks.length} hafta · toplam ${s.total} · aktif ${s.active} · en uzun ${s.longest} · şu an ${s.current}`);
})();
