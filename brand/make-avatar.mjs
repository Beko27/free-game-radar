// Generates brand/avatar.svg: "Radar Imp", a controller-creature with a radar-scope eye and dish ears.
// Run: node brand/make-avatar.mjs   (then render to PNG, see brand/README.md)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const C = { bg: '#0A0A1F', ind: '#2A1B7A', lime: '#C6FF3D', mag: '#FF3E86', cyan: '#31E8D8', amber: '#FFB63B', cream: '#FFF4D6', ink: '#1A0636' };
const pt = (deg, r, c = 256) => [c + r * Math.cos((deg * Math.PI) / 180), c + r * Math.sin((deg * Math.PI) / 180)].map((n) => +n.toFixed(1));

const ticks = Array.from({ length: 96 }, (_, i) => {
  const long = i % 8 === 0, mid = i % 4 === 0;
  const [x1, y1] = pt(i * 3.75, 247), [x2, y2] = pt(i * 3.75, long ? 232 : mid ? 238 : 241);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${long ? C.lime : C.amber}" stroke-width="${long ? 3 : 1.6}" opacity="${long ? 1 : 0.75}"/>`;
}).join('');

const blip = (deg, r, color, s = 7) => {
  const [x, y] = pt(deg, r);
  return `<g transform="translate(${x} ${y})"><circle r="${s * 2.1}" fill="none" stroke="${color}" stroke-width="1.5" opacity=".35"/>
<circle r="${s * 3.2}" fill="none" stroke="${color}" stroke-width="1" opacity=".18"/>
<rect x="${-s}" y="${-s}" width="${s * 2}" height="${s * 2}" transform="rotate(45)" fill="${color}" filter="url(#glow)"/>
<rect x="${-s / 3}" y="${-s / 3}" width="${(s * 2) / 3}" height="${(s * 2) / 3}" transform="rotate(45)" fill="${C.cream}"/></g>`;
};

const dish = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">
<path d="M0,12 L0,40" stroke="${C.ink}" stroke-width="11" stroke-linecap="round"/>
<path d="M0,12 L0,40" stroke="${C.amber}" stroke-width="5" stroke-linecap="round"/>
<path d="M0,-34 L0,2" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>
<path d="M0,-34 L0,2" stroke="${C.cream}" stroke-width="3.5" stroke-linecap="round"/>
<path d="M-40,-24 Q0,34 40,-24 Q0,-6 -40,-24 Z" fill="${C.amber}" stroke="${C.ink}" stroke-width="9" stroke-linejoin="round"/>
<path d="M-40,-24 Q0,34 40,-24 Q0,-6 -40,-24 Z" fill="${C.amber}" stroke="${C.cream}" stroke-width="3" stroke-linejoin="round"/>
<path d="M-30,-18 Q0,14 30,-18" fill="none" stroke="#B8731A" stroke-width="5" stroke-linecap="round"/>
<circle cx="0" cy="-36" r="6" fill="${C.lime}" filter="url(#glow)"/>
<path d="M-15,-47 A17 17 0 0 1 15,-47 M-24,-55 A29 29 0 0 1 24,-55" fill="none" stroke="${C.cyan}" stroke-width="3" stroke-linecap="round" opacity=".9"/></g>`;

const body = 'M120,232 C120,190 150,170 200,170 L312,170 C362,170 392,190 392,232 C392,302 372,376 338,376 C312,376 304,334 290,318 L222,318 C208,334 200,376 174,376 C140,376 120,302 120,232 Z';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<defs>
<clipPath id="disc"><circle cx="256" cy="256" r="256"/></clipPath>
<radialGradient id="bg" cx="50%" cy="46%" r="62%"><stop offset="0" stop-color="${C.ind}"/><stop offset=".7" stop-color="#150F4A"/><stop offset="1" stop-color="${C.bg}"/></radialGradient>
<linearGradient id="sweep" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${C.lime}" stop-opacity=".6"/><stop offset="1" stop-color="${C.lime}" stop-opacity="0"/></linearGradient>
<linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6BA3"/><stop offset=".55" stop-color="${C.mag}"/><stop offset="1" stop-color="#A3195F"/></linearGradient>
<linearGradient id="eyeSweep" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${C.lime}" stop-opacity=".75"/><stop offset="1" stop-color="${C.lime}" stop-opacity="0"/></linearGradient>
<pattern id="dots" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><circle cx="2.5" cy="2.5" r="1.3" fill="#5B45D6"/></pattern>
<radialGradient id="fade" cx="50%" cy="50%" r="50%"><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></radialGradient>
<mask id="dotmask"><rect width="512" height="512" fill="url(#fade)"/></mask>
<clipPath id="eyeclip"><circle r="50"/></clipPath>
<filter id="glow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<path id="arc" d="M47.4,331.9 A222 222 0 0 0 464.6,331.9"/>
</defs>
<rect width="512" height="512" fill="${C.bg}"/>
<g clip-path="url(#disc)">
<rect width="512" height="512" fill="url(#bg)"/>
<rect width="512" height="512" fill="url(#dots)" mask="url(#dotmask)" opacity=".55"/>
<g fill="none" stroke="${C.cyan}" stroke-width="1.6">
<circle cx="256" cy="256" r="218" opacity=".4"/><circle cx="256" cy="256" r="178" opacity=".3" stroke-dasharray="3 7"/>
<circle cx="256" cy="256" r="138" opacity=".35"/><circle cx="256" cy="256" r="98" opacity=".25" stroke-dasharray="2 6"/>
<path d="M256,20 V492 M20,256 H492 M89,89 L423,423 M423,89 L89,423" opacity=".22"/></g>
<path d="M256,256 L256,30 A226 226 0 0 1 453,143 Z" fill="url(#sweep)" opacity=".85"/>
<path d="M256,256 L453,143" stroke="${C.lime}" stroke-width="3" opacity=".9" filter="url(#glow)"/>
${ticks}
${blip(0, 205, C.mag)}${blip(180, 208, C.lime, 6)}${blip(22, 196, C.cyan, 5)}${blip(338, 198, C.amber, 6)}${blip(200, 200, C.cyan, 5)}${blip(160, 200, C.mag, 5)}${blip(270, 214, C.lime, 6)}
<path d="M47.4,331.9 A222 222 0 0 0 464.6,331.9" fill="none" stroke="${C.bg}" stroke-width="30" stroke-linecap="round" opacity=".8"/>
<text font-family="Consolas,'Courier New',monospace" font-weight="700" font-size="19" letter-spacing="5.5" fill="${C.cream}" opacity=".92"><textPath href="#arc" startOffset="50%" text-anchor="middle">FREE · GAME · RADAR</textPath></text>
<ellipse cx="256" cy="396" rx="112" ry="9" fill="#000" opacity=".4"/>
<g stroke-linecap="round"><path d="M256,172 L256,136" stroke="${C.ink}" stroke-width="10"/><path d="M256,172 L256,136" stroke="${C.cream}" stroke-width="3.5"/></g>
<circle cx="256" cy="128" r="10" fill="${C.lime}" stroke="${C.ink}" stroke-width="4" filter="url(#glow)"/>
<path d="M240,106 A18 18 0 0 1 272,106 M232,96 A30 30 0 0 1 280,96" fill="none" stroke="${C.lime}" stroke-width="3" stroke-linecap="round" opacity=".85"/>
${dish(148, 132, -26)}${dish(364, 132, 26)}
<path d="${body}" fill="none" stroke="${C.bg}" stroke-width="14" stroke-linejoin="round"/>
<path d="${body}" fill="url(#skin)" stroke="${C.cream}" stroke-width="4" stroke-linejoin="round"/>
<path d="M132,222 C134,196 156,182 196,181 L240,181" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/>
<path d="M148,330 C152,352 160,364 170,366 M364,330 C360,352 352,364 342,366" fill="none" stroke="#7A0F45" stroke-width="5" stroke-linecap="round" opacity=".55"/>
<g stroke="${C.ink}" stroke-width="3" stroke-linejoin="round">
<g transform="translate(176 234)"><rect x="-7" y="-21" width="14" height="42" rx="3.5" fill="${C.cream}"/><rect x="-21" y="-7" width="42" height="14" rx="3.5" fill="${C.cream}"/><rect x="-5" y="-5" width="10" height="10" rx="2" fill="#D9C79A" stroke="none"/></g>
<circle cx="338" cy="215" r="8.5" fill="${C.lime}"/><circle cx="355" cy="232" r="8.5" fill="${C.cyan}"/><circle cx="338" cy="249" r="8.5" fill="${C.amber}"/><circle cx="321" cy="232" r="8.5" fill="#FFB1D0"/></g>
<g transform="translate(256 232)">
<circle r="55" fill="${C.ink}"/><circle r="50" fill="${C.cream}" stroke="${C.bg}" stroke-width="2"/><circle r="44" fill="#06061A"/>
<g clip-path="url(#eyeclip)"><g fill="none" stroke="${C.lime}" stroke-width="1.6"><circle r="34" opacity=".5"/><circle r="22" opacity=".45" stroke-dasharray="2 3"/><circle r="10" opacity=".6"/><path d="M-44,0 H44 M0,-44 V44" opacity=".35"/></g>
<path d="M0,0 L0,-46 A46 46 0 0 1 40,-23 Z" fill="url(#eyeSweep)"/><path d="M0,0 L40,-23" stroke="${C.lime}" stroke-width="2.6" filter="url(#glow)"/>
<circle cx="-17" cy="-19" r="4.5" fill="${C.mag}" filter="url(#glow)"/><circle cx="15" cy="17" r="3.2" fill="${C.cyan}" filter="url(#glow)"/><circle cx="26" cy="-4" r="2.4" fill="${C.amber}"/>
<ellipse cx="-20" cy="-30" rx="14" ry="6" transform="rotate(-35 -20 -30)" fill="#fff" opacity=".35"/>
<path d="M-56,-56 L56,-56 L56,-12 L-56,-30 Z" fill="url(#skin)"/><path d="M-56,-30 L56,-12" stroke="${C.cream}" stroke-width="3.5"/><path d="M-56,-30 L56,-12" stroke="${C.ink}" stroke-width="1.2" transform="translate(0 4)" opacity=".5"/></g>
</g>
<path d="M219,292 Q256,330 293,292 Z" fill="#14052E" stroke="${C.cream}" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M233,294 L241,308 L249,296 Z M263,296 L271,308 L279,294 Z" fill="${C.cream}"/>
<path d="M244,314 Q256,322 268,314" fill="none" stroke="${C.mag}" stroke-width="4" stroke-linecap="round" opacity=".0"/>
<g fill="${C.cream}" opacity=".95"><path d="M96,150 l4,12 12,4 -12,4 -4,12 -4,-12 -12,-4 12,-4z"/><path d="M420,300 l3,9 9,3 -9,3 -3,9 -3,-9 -9,-3 9,-3z"/><path d="M104,330 l2.5,7 7,2.5 -7,2.5 -2.5,7 -2.5,-7 -7,-2.5 7,-2.5z"/></g>
<circle cx="256" cy="256" r="250" fill="none" stroke="${C.amber}" stroke-width="7"/>
<circle cx="256" cy="256" r="244" fill="none" stroke="${C.bg}" stroke-width="2" opacity=".8"/>
${[45, 135, 225, 315].map((a) => { const [x, y] = pt(a, 250); return `<circle cx="${x}" cy="${y}" r="4.5" fill="${C.cream}" stroke="${C.ink}" stroke-width="1.5"/>`; }).join('')}
</g></svg>
`;

writeFileSync(fileURLToPath(new URL('./avatar.svg', import.meta.url)), svg);
console.log('wrote brand/avatar.svg', svg.length, 'bytes');
