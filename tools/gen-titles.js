// Bölüm başlıkları → assets/title-*.svg
const fs = require('fs');
const path = require('path');
const titles = [
  { file: 'title-cyberware.svg', n: '0x01', t: 'CYBERWARE', sub: 'yüklü yetenekler · breach protocol', a: '#7FF6FF', b: '#FF4FD8' },
  { file: 'title-netrun.svg', n: '0x02', t: 'NETRUN', sub: 'backend nasıl çalışır', a: '#B79CFF', b: '#7FF6FF' },
  { file: 'title-shards.svg', n: '0x03', t: 'DATA SHARDS', sub: 'projeler · shard’a tıkla, bağlan', a: '#FF4FD8', b: '#7FF6FF' },
  { file: 'title-trace.svg', n: '0x04', t: 'TRACE', sub: 'katkı aktivitesi', a: '#FCEE0A', b: '#A6FF3B' },
];
for (const x of titles) {
  const w = x.t.length * 25 + 8; // 40px mono genişliği yaklaşık
  const lineStart = 96 + w + 24;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 84" width="1000" height="84" role="img" aria-label="${x.t} — ${x.sub}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#EAF6FF"/><stop offset=".5" stop-color="${x.a}"/><stop offset="1" stop-color="${x.b}"/></linearGradient>
    <linearGradient id="ln" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${x.a}"/><stop offset="1" stop-color="${x.b}" stop-opacity="0"/></linearGradient>
    <clipPath id="top"><rect x="0" y="0" width="1000" height="40"/></clipPath>
    <clipPath id="bot"><rect x="0" y="40" width="1000" height="44"/></clipPath>
    <filter id="glow" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <style>
    text{font-family:'JetBrains Mono','Cascadia Code',Consolas,'Courier New',monospace;white-space:pre}
    .s1{animation:s1 5s steps(1) infinite}@keyframes s1{0%,90%,100%{transform:none}91%{transform:translateX(7px)}93%{transform:translateX(-4px)}95%{transform:none}}
    .s2{animation:s2 5s steps(1) infinite}@keyframes s2{0%,90%,100%{transform:none}91%{transform:translateX(-6px)}93%{transform:translateX(5px)}95%{transform:none}}
    .ca{animation:ca 5s steps(1) infinite}@keyframes ca{0%,90%,96%,100%{opacity:0}91%,95%{opacity:.7}}
    .tick{animation:tk 2s linear infinite}@keyframes tk{from{transform:translateX(0)}to{transform:translateX(-20px)}}
  </style>
  <text x="20" y="34" font-size="12" font-weight="700" fill="#FCEE0A" letter-spacing="2">${x.n}</text>
  <path d="M20 42 H74 M20 46 H52" stroke="#FCEE0A" stroke-opacity=".6"/>
  <g font-size="40" font-weight="700" letter-spacing="2">
    <text x="94" y="56" fill="${x.a}" class="ca" transform="translate(-3 0)">${x.t}</text>
    <text x="100" y="56" fill="${x.b}" class="ca">${x.t}</text>
    <g clip-path="url(#top)"><text x="96" y="56" fill="url(#g)" class="s1" filter="url(#glow)">${x.t}</text></g>
    <g clip-path="url(#bot)"><text x="96" y="56" fill="url(#g)" class="s2" filter="url(#glow)">${x.t}</text></g>
  </g>
  <text x="${lineStart}" y="40" font-size="11" fill="#8C86C9" letter-spacing="1">// ${x.sub}</text>
  <rect x="${lineStart}" y="50" width="${976 - lineStart}" height="1.5" fill="url(#ln)"/>
  <svg x="${lineStart}" y="54" width="${976 - lineStart}" height="10"><g class="tick" fill="${x.a}" fill-opacity=".5">${Array.from({ length: 50 }, (_, i) => `<rect x="${i * 20}" y="0" width="${i % 5 ? 1 : 2}" height="${i % 5 ? 4 : 8}"/>`).join('')}</g></svg>
  <rect x="970" y="44" width="6" height="14" fill="${x.b}"/>
</svg>
`;
  fs.writeFileSync(path.join(__dirname, '..', 'assets', x.file), svg);
}
console.log('başlıklar yazıldı');
