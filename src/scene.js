// The shopfront, drawn in SVG as four layers that share one 1600x900 frame, so they stay
// registered at every screen shape. Each layer is moved by the scroll at its own rate.
const NS = 'http://www.w3.org/2000/svg';

function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

const DEFS = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="crust" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ecb468"/><stop offset="1" stop-color="#b4651f"/>
    </linearGradient>
    <g id="layercake">
      <rect x="-36" y="-24" width="72" height="24" rx="5" fill="#d9a05b"/>
      <rect x="-36" y="-30" width="72" height="7" fill="#fbf0dc"/>
      <rect x="-36" y="-52" width="72" height="22" rx="5" fill="#e3b06a"/>
      <path d="M-38-52C-38-62-24-62-20-58S-6-64 2-58 20-64 26-58 38-60 38-52Z" fill="#f7e8d0"/>
      <circle cx="0" cy="-62" r="5.5" fill="#c0392b"/>
    </g>
    <g id="loafcake">
      <rect x="-46" y="-32" width="92" height="32" rx="9" fill="#e6b25f"/>
      <path d="M-46-26C-46-40-30-38-24-34S-8-40 0-34 20-40 28-34 46-38 46-26Z" fill="#fff3dd"/>
      <circle cx="-12" cy="-37" r="6" fill="#f3d15a"/><path d="M-12-43v12M-18-37h12" stroke="#d9b13a" stroke-width="1.5"/>
    </g>
    <g id="cupcake">
      <path d="M-17 0-21-18h42L17 0Z" fill="#8aa6c8"/>
      <path d="M-22-18C-22-30-8-28-5-34-1-44 10-40 8-32 18-31 22-26 22-18Z" fill="#fbe3d2"/>
      <circle cx="0" cy="-42" r="4" fill="#c0392b"/>
    </g>
    <g id="boule">
      <path d="M-34 0C-37-27-18-41 0-41S37-27 34 0Z" fill="url(#crust)"/>
      <path d="M-15-31 4-13M-3-35 17-15M-24-22-8-8" stroke="#f6dcae" stroke-width="3.2" stroke-linecap="round" fill="none" opacity=".8"/>
    </g>
    <g id="batard">
      <path d="M-54 0C-57-20-34-31 0-31S57-20 54 0Z" fill="url(#crust)"/>
      <path d="M-32-23-20-7M-9-27 3-8M14-25 26-8" stroke="#f6dcae" stroke-width="3.2" stroke-linecap="round" fill="none" opacity=".8"/>
    </g>
    <g id="baguette">
      <path d="M-62 0C-67-10-60-17-50-17H50C60-17 67-10 62 0Z" fill="url(#crust)"/>
      <path d="M-40-12-33-3M-14-12-7-3M12-12 19-3M38-12 45-3" stroke="#f6dcae" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/>
    </g>
    <g id="croissant">
      <path d="M-40 0C-42-15-24-31 0-31S42-15 40 0C32-6 25-8 17-6C13-14 5-19 0-19S-13-14-17-6C-25-8-32-6-40 0Z" fill="url(#crust)"/>
      <path d="M-17-6-11-25M0-19 0-31M17-6 11-25" stroke="#8f4f17" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".5"/>
    </g>
    <g id="knot">
      <ellipse cx="0" cy="-15" rx="25" ry="15" fill="url(#crust)"/>
      <path d="M-16-15C-8-27 6-3 16-15" stroke="#8f4f17" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/>
      <circle cx="-9" cy="-22" r="1.6" fill="#fbeed3"/><circle cx="8" cy="-9" r="1.6" fill="#fbeed3"/><circle cx="14" cy="-21" r="1.6" fill="#fbeed3"/>
    </g>
  </defs>
</svg>`;

const svg = (name, inner) =>
  `<svg class="layer__art" data-art="${name}" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${inner}</svg>`;

function skyLayer() {
  const r = rng(7);
  let stars = '';
  for (let i = 0; i < 70; i++) {
    const x = r() * 1600, y = r() * 380, s = 0.6 + r() * 1.5;
    stars += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(1)}" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`;
  }
  return svg('sky', `
    <defs>
      <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1"><stop id="sky-a" offset="0" stop-color="#060a18"/><stop id="sky-b" offset="1" stop-color="#122049"/></linearGradient>
      <radialGradient id="dawng" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb06a" stop-opacity=".95"/><stop offset="1" stop-color="#ffb06a" stop-opacity="0"/></radialGradient>
      <mask id="moonmask"><rect x="1180" y="100" width="140" height="140" fill="#fff"/><circle cx="1270" cy="160" r="30" fill="#000"/></mask>
    </defs>
    <rect width="1600" height="900" fill="url(#skyg)"/>
    <g id="stars" fill="#f4f1ea">${stars}</g>
    <circle id="moon" cx="1250" cy="170" r="36" fill="#f1ecdd" mask="url(#moonmask)"/>
    <ellipse id="dawn" cx="800" cy="560" rx="980" ry="440" fill="url(#dawng)" opacity="0"/>`);
}

function skylineLayer() {
  const r = rng(21);
  let x = -40, out = '', wins = '';
  while (x < 1640) {
    const w = 70 + r() * 90;
    const h = 150 + r() * 150;
    const y = 640 - h;
    out += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${w.toFixed(0)}" height="${h + 260}"/>`;
    if (r() > 0.55) out += `<rect x="${(x + w * 0.65).toFixed(0)}" y="${(y - 34).toFixed(0)}" width="14" height="40"/>`;
    for (let k = 0; k < 3; k++) {
      if (r() > 0.55) wins += `<rect x="${(x + 12 + r() * (w - 34)).toFixed(0)}" y="${(y + 18 + r() * (h - 50)).toFixed(0)}" width="9" height="12" rx="1"/>`;
    }
    x += w - 6;
  }
  return svg('skyline', `<g id="far" fill="#0f1635">${out}</g><g id="farlit" fill="#ffb347" opacity=".7">${wins}</g>`);
}

// Where each kind of bread sits in the window, and when (0-1 of the clock) it comes out.
const SPOTS = [
  ['cupcake', 650, 625, 0.3], ['cupcake', 720, 625, 0.33], ['cupcake', 790, 625, 0.36],
  ['cupcake', 860, 625, 0.4], ['cupcake', 930, 625, 0.43],
  ['layercake', 700, 692, 0.5], ['loafcake', 830, 692, 0.55], ['boule', 940, 692, 0.6],
  ['loafcake', 690, 545, 0.64], ['layercake', 790, 545, 0.68], ['layercake', 890, 545, 0.72],
];

function shopLayer() {
  let awning = '';
  for (let i = 0; i < 10; i++) {
    const x = 575 + i * 45;
    awning += `<path d="M${x} 345h45v45a22.5 22.5 0 0 1-45 0z" fill="${i % 2 ? '#f4f1ea' : '#ffb347'}"/>`;
  }
  const bread = SPOTS.map(
    ([id, x, y, t], i) =>
      `<g class="bread" data-t="${t}" data-i="${i}"><use href="#${id}" transform="translate(${x} ${y})"/></g>`,
  ).join('');
  return svg('shop', `
    <defs>
      <radialGradient id="glowg" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#ffe0a3"/><stop offset=".55" stop-color="#ffa93f"/><stop offset="1" stop-color="#8a3f10"/></radialGradient>
      <clipPath id="winclip"><rect x="612" y="442" width="376" height="270" rx="10"/></clipPath>
    </defs>
    <rect id="wall" x="420" y="230" width="760" height="500" fill="#161d40"/>
    <rect x="400" y="212" width="800" height="28" fill="#000" opacity=".28"/>
    <rect x="420" y="240" width="34" height="490" fill="#000" opacity=".13"/>
    <rect x="1146" y="240" width="34" height="490" fill="#000" opacity=".13"/>
    <rect x="585" y="262" width="430" height="70" rx="8" fill="#0b1124"/>
    <text x="800" y="311" text-anchor="middle" font-family="'Bricolage Grotesque Variable', sans-serif" font-weight="780" font-size="40" letter-spacing="-1" fill="#f4f1ea">Crumb Notes</text>
    ${awning}
    <rect x="600" y="430" width="400" height="290" rx="16" fill="#0b1124"/>
    <rect x="612" y="442" width="376" height="270" rx="10" fill="#1b1008"/>
    <rect id="glow" x="612" y="442" width="376" height="270" rx="10" fill="url(#glowg)" opacity=".1"/>
    <g clip-path="url(#winclip)">
      ${bread}
      <rect x="612" y="553" width="376" height="9" fill="#5a3716"/>
      <rect x="612" y="633" width="376" height="9" fill="#5a3716"/>
      <rect x="612" y="692" width="376" height="20" fill="#4a2c12"/>
      <path d="M612 442h120L640 712h-28zM770 442h40L718 712h-40z" fill="#fff" opacity=".07"/>
    </g>
    <rect x="590" y="714" width="420" height="14" rx="3" fill="#0b1124"/>
    <rect x="460" y="470" width="110" height="170" rx="12" fill="#0b1124"/>
    <rect x="470" y="480" width="90" height="150" rx="7" fill="#ffb347" opacity=".7" id="kitchen"/>
    <g id="baker" fill="#2a1608"><circle cx="515" cy="548" r="13"/><path d="M490 630c0-40 10-66 25-66s25 26 25 66z"/><rect x="488" y="590" width="36" height="5" rx="2" fill="#4a2c12"/></g>
    <rect x="1050" y="470" width="100" height="258" fill="#0b1124"/>
    <rect id="doorglass" x="1060" y="482" width="80" height="190" fill="#ffb347" opacity=".1"/>
    <rect x="1066" y="558" width="68" height="40" rx="6" fill="#f4f1ea"/>
    <text id="sign-closed" x="1100" y="585" text-anchor="middle" font-family="'Bricolage Grotesque Variable', sans-serif" font-weight="700" font-size="15" fill="#0b1124">Resting</text>
    <text id="sign-open" x="1100" y="585" text-anchor="middle" font-family="'Bricolage Grotesque Variable', sans-serif" font-weight="700" font-size="15" fill="#0b1124" opacity="0">Ready</text>
    <circle cx="1134" cy="610" r="4" fill="#f4f1ea" opacity=".7"/>`);
}

function foregroundLayer() {
  return svg('fg', `
    <defs><radialGradient id="lampg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf86" stop-opacity=".85"/><stop offset="1" stop-color="#ffcf86" stop-opacity="0"/></radialGradient></defs>
    <rect id="pave" x="0" y="730" width="1600" height="170" fill="#0c1128"/>
    <rect x="0" y="730" width="1600" height="12" fill="#fff" opacity=".08"/>
    <ellipse id="puddle" cx="800" cy="790" rx="250" ry="16" fill="#ffb347" opacity="0"/>
    <path d="M0 830h1600M0 870h1600" stroke="#fff" stroke-opacity=".05" stroke-width="2"/>
    <circle id="lampglow" cx="380" cy="470" r="150" fill="url(#lampg)"/>
    <rect x="376" y="480" width="8" height="260" fill="#070b18"/>
    <path d="M362 470h36l-6-24h-24z" fill="#070b18"/>
    <rect x="368" y="466" width="24" height="6" fill="#ffcf86"/>
    <g transform="translate(1235 650)">
      <path d="M-4 150 28-8l32 0 32 158" fill="none" stroke="#070b18" stroke-width="7" stroke-linejoin="round"/>
      <path d="M2 140 30 0h60l28 140z" fill="#10172e" stroke="#070b18" stroke-width="6" stroke-linejoin="round" transform="translate(-30 0)"/>
      <text x="0" y="40" text-anchor="middle" transform="translate(30 0)" font-family="'Bricolage Grotesque Variable', sans-serif" font-weight="700" font-size="22" fill="#f4f1ea" opacity=".92">On the rack</text>
      <text x="0" y="70" text-anchor="middle" transform="translate(30 0)" font-family="'Bricolage Grotesque Variable', sans-serif" font-size="15" fill="#f4f1ea" opacity=".75">Lemon cake, 7:10</text>
      <text x="0" y="92" text-anchor="middle" transform="translate(30 0)" font-family="'Bricolage Grotesque Variable', sans-serif" font-size="15" fill="#f4f1ea" opacity=".75">Tea at 8</text>
    </g>`);
}

export function buildScene(root) {
  root.insertAdjacentHTML('afterbegin', DEFS);
  const make = (name, html, extra = '') => {
    const d = document.createElement('div');
    d.className = `layer layer--${name}`;
    d.dataset.layer = name;
    d.innerHTML = html + extra;
    return d;
  };
  const pin = root.querySelector('.stage__pin');
  const copy = pin.querySelector('.stage__copy');
  pin.insertBefore(make('sky', skyLayer()), copy);
  pin.insertBefore(make('skyline', skylineLayer()), copy);
  pin.insertBefore(make('shop', shopLayer()), copy);
  pin.insertBefore(make('fg', foregroundLayer(), '<div class="apron"></div>'), copy.nextSibling);
  return {
    q: (sel) => root.querySelector(sel),
    layers: Object.fromEntries([...pin.querySelectorAll('[data-layer]')].map((el) => [el.dataset.layer, el])),
  };
}
