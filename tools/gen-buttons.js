// İletişim butonları → assets/btn-*.svg (dış servise bağlı değil, her zaman yüklenir)
const fs = require('fs');
const path = require('path');
const btns = [
  { file: 'btn-github.svg', k: 'GITHUB', v: 'eylyilmaz', c: '#7FF6FF' },
  { file: 'btn-portfolio.svg', k: 'PORTFOLYO', v: 'eylyilmaz.github.io', c: '#FF4FD8' },
  { file: 'btn-linkedin.svg', k: 'LINKEDIN', v: 'Eylül Yılmaz', c: '#B79CFF' },
  { file: 'btn-mail.svg', k: 'MAIL', v: 'eyluuly@hotmail.com', c: '#FCEE0A' },
];
for (const b of btns) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 52" width="240" height="52" role="img" aria-label="${b.k}: ${b.v}">
  <defs><filter id="g" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <style>text{font-family:'JetBrains Mono','Cascadia Code',Consolas,'Courier New',monospace}.p{animation:p 2.4s ease-in-out infinite}@keyframes p{50%{opacity:.35}}</style>
  <path d="M10 4 H226 L236 14 V48 H14 L4 38 V4z" fill="#0B0A22" stroke="${b.c}" stroke-width="1.4" filter="url(#g)"/>
  <rect x="4" y="4" width="4" height="34" fill="${b.c}"/>
  <circle cx="22" cy="26" r="3.5" fill="${b.c}" class="p"/>
  <text x="34" y="22" font-size="9" fill="${b.c}" letter-spacing="2.5" font-weight="700">${b.k}</text>
  <text x="34" y="38" font-size="12" fill="#EAF6FF">${b.v}</text>
  <text x="224" y="38" font-size="11" fill="${b.c}" text-anchor="end">▶</text>
</svg>
`;
  fs.writeFileSync(path.join(__dirname, '..', 'assets', b.file), svg);
}
console.log('butonlar yazıldı');
