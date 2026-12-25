// Breach Protocol tarzı yetenek matrisi üretir → assets/breach.svg
// Çalıştır: node tools/gen-breach.js
const fs = require('fs');
const path = require('path');

const M = [
  ['1C', '55', 'BD', '7A', 'E9', '55'],
  ['55', 'E9', '1C', 'BD', '1C', '7A'],
  ['7A', 'BD', '55', 'E9', '7A', '1C'],
  ['E9', '1C', 'E9', '55', 'BD', '1C'],
  ['1C', '7A', 'BD', 'BD', '55', 'E9'],
  ['BD', '55', '7A', '1C', 'E9', '7A'],
];
// seçim yolu: satır → sütun → satır ... (oyundaki kural)
const picks = [[0, 2], [3, 2], [3, 5], [1, 5], [1, 0], [4, 0], [4, 3]];
// her adımda aktif bant: [tip, index]
const bands = [['r', 0], ['c', 2], ['r', 3], ['c', 5], ['r', 1], ['c', 0], ['r', 4]];
const T0 = 0.6, DT = 0.4;                // ilk seçim zamanı, adım aralığı
const t = i => +(T0 + DT * i).toFixed(2); // i. seçim anı

const daemons = [
  { seq: ['BD', 'E9', '1C'], name: 'Node.js · Express', sub: 'sunucu ve web API', done: 2, col: '#7FF6FF' },
  { seq: ['E9', '1C', '7A'], name: 'Git · GitHub Actions', sub: 'versiyon ve otomasyon', done: 3, col: '#FCEE0A' },
  { seq: ['1C', '7A', '55'], name: 'C# · ASP.NET Core', sub: 'dil ve web framework', done: 4, col: '#B79CFF' },
  { seq: ['55', '1C', 'BD'], name: 'MySQL', sub: 'ilişkisel veritabanı', done: 6, col: '#FF4FD8' },
];

const GX = 78, GY = 168, SX = 62, SY = 44; // matris hücre merkezleri
const cx = c => GX + c * SX, cy = r => GY + r * SY;

let css = '';
let k = 0;
// on/off yardımcıları: belirli anda görün / gizlen (bir kez oynar, son hali kalır)
function vis(on, off) {
  const id = 'v' + (k++);
  let anim = `on .01s linear ${on}s forwards`;
  if (off != null) anim += `, off .01s linear ${off}s forwards`;
  css += `.${id}{opacity:0;animation:${anim}}\n`;
  return id;
}
function hide(at) {
  const id = 'h' + (k++);
  css += `.${id}{animation:off .01s linear ${at}s forwards}\n`;
  return id;
}

let g = '';
// --- bantlar
bands.forEach(([type, idx], i) => {
  const on = i === 0 ? 0.3 : t(i - 1), off = t(i);
  const cls = vis(on, off);
  if (type === 'r') g += `<rect class="${cls}" x="${GX - 30}" y="${cy(idx) - 18}" width="${SX * 5 + 60}" height="36" fill="#7FF6FF" fill-opacity=".09" stroke="#7FF6FF" stroke-opacity=".35"/>\n`;
  else g += `<rect class="${cls}" x="${cx(idx) - 26}" y="${GY - 26}" width="52" height="${SY * 5 + 52}" fill="#7FF6FF" fill-opacity=".09" stroke="#7FF6FF" stroke-opacity=".35"/>\n`;
});
// --- hücreler
for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
  const pi = picks.findIndex(([pr, pc]) => pr === r && pc === c);
  const code = M[r][c];
  if (pi < 0) {
    g += `<text x="${cx(c)}" y="${cy(r) + 6}" class="code" fill="#C3CBEE">${code}</text>\n`;
  } else {
    const at = t(pi);
    g += `<rect class="${vis(at - 0.25, at)}" x="${cx(c) - 22}" y="${cy(r) - 16}" width="44" height="32" fill="none" stroke="#FCEE0A" stroke-width="1.6"/>\n`;
    g += `<text class="${hide(at)}" x="${cx(c)}" y="${cy(r) + 6}" fill="#EAF6FF" font-weight="700" style="font-size:17px;text-anchor:middle">${code}</text>\n`;
    g += `<g class="${vis(at)}"><rect x="${cx(c) - 22}" y="${cy(r) - 16}" width="44" height="32" fill="none" stroke="#3A3170" stroke-dasharray="3 3"/></g>\n`;
  }
}
// --- buffer
let buf = '';
picks.forEach(([r, c], i) => {
  const x = 640 + i * 48;
  buf += `<rect x="${x}" y="30" width="40" height="26" fill="none" stroke="#3A3170" stroke-dasharray="3 3"/>\n`;
  buf += `<g class="${vis(t(i))}"><rect x="${x}" y="30" width="40" height="26" fill="#FCEE0A" fill-opacity=".12" stroke="#FCEE0A"/><text x="${x + 20}" y="48" class="code sm" fill="#FCEE0A">${M[r][c]}</text></g>\n`;
});
// --- yetenek listesi: adlar baştan görünür, kodlar ve INSTALLED sırayla yanar
let dm = '';
daemons.forEach((d, i) => {
  const y = 106 + i * 60;
  const at = t(d.done);
  const seq = col => d.seq.map((s, j) => `<text x="${868 + j * 40}" y="${y - 3}" class="code sm" fill="${col}">${s}</text>`).join('');
  dm += `<rect x="400" y="${y - 22}" width="4" height="44" fill="${d.col}"/>`;
  dm += `<text x="420" y="${y}" font-size="18" font-weight="700" fill="#EAF6FF">${d.name}</text>`;
  dm += `<text x="420" y="${y + 19}" font-size="12" fill="#C3CBEE">${d.sub}</text>\n`;
  dm += `<g class="${hide(at)}">${seq('#8C86C9')}<text x="964" y="${y + 20}" font-size="11" fill="#8C86C9" style="text-anchor:end" letter-spacing="1">LOADING</text></g>\n`;
  dm += `<g class="${vis(at)}">${seq(d.col)}<text x="964" y="${y + 20}" font-size="11" font-weight="700" fill="#A6FF3B" style="text-anchor:end" letter-spacing="1">INSTALLED ✓</text></g>\n`;
  if (i < 3) dm += `<path d="M400 ${y + 33} H966" stroke="#2A1F55"/>\n`;
});
const finish = t(6) + 0.4;
const finOn = vis(finish), finOff = hide(finish); // css üretilmeden önce

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 374" width="1000" height="374" role="img" aria-label="Breach protocol: Node.js, Express, Git, GitHub Actions, C#, ASP.NET Core, MySQL">
  <defs>
    <linearGradient id="lucy" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7FF6FF"/><stop offset=".5" stop-color="#B79CFF"/><stop offset="1" stop-color="#FF4FD8"/></linearGradient>
    <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" opacity=".03"/></pattern>
    <filter id="glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <style>
    .mono,text{font-family:'JetBrains Mono','Cascadia Code',Consolas,'Courier New',monospace;white-space:pre}
    .code{font-size:17px;text-anchor:middle;font-weight:700}
    .sm{font-size:14px}
    @keyframes on{to{opacity:1}}
    @keyframes off{to{opacity:0}}
    .drain{transform-box:fill-box;transform-origin:left;animation:drain ${finish}s linear forwards}
    @keyframes drain{to{transform:scaleX(.18)}}
    .blink{animation:bl 1s steps(1) infinite}@keyframes bl{50%{opacity:0}}
    .glitch{animation:gl 4s steps(1) infinite}@keyframes gl{0%,100%{transform:none}92%{transform:translate(4px,0)}94%{transform:translate(-3px,1px)}96%{transform:none}}
${css}    @media (prefers-reduced-motion:reduce){*{animation-duration:.01s!important;animation-delay:0s!important}}
  </style>

  <rect x="10" y="10" width="980" height="354" fill="#07060F"/>
  <rect x="10" y="10" width="980" height="354" fill="url(#scan)"/>

  <g transform="translate(8 14) scale(.74)">
  <!-- üst: süre çubuğu -->
  <text x="34" y="42" font-size="11" fill="#FCEE0A" letter-spacing="3">BREACH TIME REMAINING</text>
  <rect x="34" y="52" width="440" height="6" fill="#1A1440"/>
  <rect class="drain" x="34" y="52" width="440" height="6" fill="#FCEE0A" filter="url(#glow)"/>
  <text x="474" y="42" font-size="11" fill="#FCEE0A" style="text-anchor:end">${finish.toFixed(2)}</text>

  <!-- matris -->
  <path d="M34 80 H474 M34 80 V124" stroke="#7FF6FF" stroke-opacity=".6" fill="none"/>
  <text x="44" y="108" font-size="15" font-weight="700" fill="#7FF6FF" letter-spacing="3" class="glitch">CODE MATRIX</text>
  <text x="474" y="108" font-size="13" fill="#8C86C9" style="text-anchor:end">netrunner: eylyilmaz</text>
  ${g}
  <path d="M34 424 H474" stroke="#7FF6FF" stroke-opacity=".3"/>
  </g>

  <!-- sağ: buffer + sequence -->
  <text x="400" y="48" font-size="12" fill="#FCEE0A" letter-spacing="3">BUFFER</text>
  ${buf}
  <path d="M400 70 H972" stroke="#FF4FD8" stroke-opacity=".6"/>
  ${dm}
  <g class="${finOn}">
    <rect x="400" y="324" width="566" height="26" fill="#FCEE0A"/>
    <text x="683" y="342" font-size="12" font-weight="700" fill="#07060F" style="text-anchor:middle" letter-spacing="2">BREACH SUCCESSFUL · 4/4 YETENEK YÜKLENDİ</text>
  </g>
  <g class="${finOff}"><text x="400" y="342" font-size="12" fill="#8C86C9">&gt; yetenekler yükleniyor</text><rect x="572" y="331" width="8" height="14" fill="#7FF6FF" class="blink"/></g>

  <!-- köşe HUD işaretleri -->
  <g stroke-width="2" fill="none">
    <path d="M10 34 V10 H34" stroke="#7FF6FF"/><path d="M966 10 H990 V34" stroke="#FCEE0A"/>
    <path d="M10 340 V364 H34" stroke="#FF4FD8"/><path d="M966 364 H990 V340" stroke="#7FF6FF"/>
  </g>
</svg>
`;
fs.writeFileSync(path.join(__dirname, '..', 'assets', 'breach.svg'), svg);
console.log('breach.svg yazıldı, son durum anı:', finish, 's');
