// Icônes pédagogiques du livre — style des références : contour noir arrondi,
// aplats de la palette. Utilisation dans le HTML : <i data-icon="bulb"></i>
// (remplacé au moment de la construction par le SVG en ligne).

const K = '#10211A'; // contour
const S = `fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;
const F = (c) => `fill="${c}" stroke="${K}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"`;

const G = '#3E9440', GD = '#2E7D32', Y = '#F2CD4B', YL = '#FBE58C', R = '#D9574A', T = '#2F8F8B',
  TAN = '#E7C08B', TAND = '#C99A5B', CREAM = '#FFFDF6', SAGE = '#CFDDB6', GREY = '#C9C6BE', NAVY = '#0B1E2D', CY = '#29D7E3';

export const icons = {
  bulb: `<path d="M24 34c0-3-6-6-6-13a8.5 8.5 0 0 1 17 0c0 7-6 10-6 13z" transform="translate(-2.5 0)" ${F(Y)}/>
    <path d="M18.5 37.5h11M19.5 41.5h9" ${S}/><path d="M21 34v3.5M27 34v3.5" ${S}/>
    <path d="M24 3.5v4M9 10l3 3M39 10l-3 3M5 22h4M43 22h-4" fill="none" stroke="${GD}" stroke-width="2.4" stroke-linecap="round"/>`,
  sparkle: `<path d="M20 6c1.6 8 4 10.4 12 12-8 1.6-10.4 4-12 12-1.6-8-4-10.4-12-12 8-1.6 10.4-4 12-12z" ${F(G)}/>
    <path d="M36 28c.8 4 2 5.2 6 6-4 .8-5.2 2-6 6-.8-4-2-5.2-6-6 4-.8 5.2-2 6-6z" ${F(Y)}/>`,
  warning: `<path d="M24 6 44 41H4z" ${F(Y)}/><path d="M24 18v11" ${S} stroke-width="3.2"/><circle cx="24" cy="35" r="1.9" fill="${K}"/>`,
  xcircle: `<circle cx="24" cy="24" r="18" ${F(R)}/><path d="M17 17l14 14M31 17 17 31" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`,
  loupe: `<circle cx="20" cy="20" r="12" ${F('#CBE9E6')}/><path d="M29 29l12 12" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M14 18a7 7 0 0 1 6-5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
  chat: `<path d="M8 10h32a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H22l-9 7v-7H8a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z" ${F(CREAM)}/>
    <path d="M24 14c.9 4.4 2.2 5.7 6.6 6.6-4.4.9-5.7 2.2-6.6 6.6-.9-4.4-2.2-5.7-6.6-6.6 4.4-.9 5.7-2.2 6.6-6.6z" ${F(Y)} stroke-width="1.8"/>`,
  chatnight: `<path d="M8 10h32a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H22l-9 7v-7H8a3 3 0 0 1-3-3V13a3 3 0 0 1 3-3z" fill="${NAVY}" stroke="${CY}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M24 14c.9 4.4 2.2 5.7 6.6 6.6-4.4.9-5.7 2.2-6.6 6.6-.9-4.4-2.2-5.7-6.6-6.6 4.4-.9 5.7-2.2 6.6-6.6z" fill="#FFD43B" stroke="#FFD43B" stroke-width="1.2" stroke-linejoin="round"/>`,
  pencil: `<path d="M32 6l10 10-24 24H8V30z" ${F(Y)}/><path d="M28 10l10 10" ${S}/><path d="M8 30l10 10" ${S}/><path d="M8 40l4-4" ${S}/>`,
  clipboard: `<rect x="9" y="8" width="30" height="36" rx="3" ${F(CREAM)}/><rect x="17" y="4.5" width="14" height="7" rx="2" ${F(GREY)}/>
    <path d="M15 20l2.5 2.5L22 18M15 29l2.5 2.5L22 27M15 38l2.5 2.5L22 36" fill="none" stroke="${GD}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M26 21h8M26 30h8M26 39h6" ${S}/>`,
  flag: `<path d="M10 44V6" ${S} stroke-width="3"/><path d="M10 7h26l-5 8 5 8H10" ${F(G)}/>`,
  book: `<path d="M6 10c6-2 12-2 18 2 6-4 12-4 18-2v28c-6-2-12-2-18 2-6-4-12-4-18-2z" ${F(CREAM)}/><path d="M24 12v28" ${S}/>`,
  copy: `<rect x="15" y="15" width="24" height="26" rx="3" ${F(CREAM)}/><path d="M33 15V10a3 3 0 0 0-3-3H12a3 3 0 0 0-3 3v20a3 3 0 0 0 3 3h3" ${S}/>`,
  // Modèles de revenus
  shop: `<rect x="5" y="13" width="38" height="25" rx="3" ${F(CREAM)}/>
    <path d="M7 13l3-7h28l3 7z" ${F(G)}/><path d="M14.5 6 13 13M24 6v7M33.5 6 35 13" ${S}/>
    <path d="M7 13c0 3 2 4.5 4.3 4.5S15.7 16 15.7 13c0 3 2 4.5 4.2 4.5S24 16 24 13c0 3 2 4.5 4.2 4.5s4.1-1.5 4.1-4.5c0 3 2 4.5 4.3 4.5S41 16 41 13" ${F('#fff')}/>
    <path d="M17 24h3l2 7h9l2-5H21" ${S}/><circle cx="23" cy="34.5" r="1.4" fill="${K}"/><circle cx="30" cy="34.5" r="1.4" fill="${K}"/>
    <path d="M2 42h44" ${S}/>`,
  box: `<path d="M6 15 24 7l18 8v20l-18 8-18-8z" ${F(TAN)}/><path d="M6 15l18 8 18-8M24 23v20" ${S}/>
    <path d="M15 11l18 8v6" fill="none" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/><path d="M15 11l18 8v6l-4-2v-6L11 13" fill="#8FB8B5" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>`,
  people: `<circle cx="12" cy="23" r="5" ${F(TAN)}/><circle cx="36" cy="23" r="5" ${F(TAN)}/>
    <path d="M3 41c0-6 4-10 9-10s9 4 9 10z" ${F('#8FB8B5')}/><path d="M27 41c0-6 4-10 9-10s9 4 9 10z" ${F(TAND)}/>
    <circle cx="24" cy="21" r="5.6" ${F(TAN)}/><path d="M13 43c0-7 5-11.5 11-11.5S35 36 35 43z" ${F(G)}/>
    <path d="M30 3h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-6l-3 3v-3h-3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" ${F(R)} stroke-width="2"/>
    <path d="M36 11.4l-2.7-2.6a1.6 1.6 0 0 1 2.7-1.6 1.6 1.6 0 0 1 2.7 1.6z" fill="#fff"/>`,
  mission: `<rect x="9" y="8" width="30" height="36" rx="3" ${F('#fff')}/><path d="M18 5h12v6H18z" ${F(GREY)}/>
    <path d="M15 20l2.5 2.5L22 18M15 29l2.5 2.5L22 27M15 38l2.5 2.5L22 36" fill="none" stroke="${GD}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M26 21h8M26 30h8M26 39h8" ${S}/>`,
  // Repères de fiche
  clock: `<circle cx="24" cy="24" r="18" ${F(CREAM)}/><path d="M24 13v11l7 5" ${S} stroke-width="2.8"/>`,
  coins: `<ellipse cx="20" cy="34" rx="12" ry="5" ${F(Y)}/><path d="M8 34v-6c0 2.8 5.4 5 12 5s12-2.2 12-5v6" ${F(Y)}/><ellipse cx="20" cy="28" rx="12" ry="5" ${F(YL)}/>
    <ellipse cx="30" cy="18" rx="12" ry="5" ${F(YL)}/><path d="M18 18v-6c0 2.8 5.4 5 12 5s12-2.2 12-5v6" ${F(Y)}/><ellipse cx="30" cy="12" rx="12" ry="5" ${F(YL)}/>`,
  gauge: `<path d="M6 34a18 18 0 0 1 36 0z" ${F(CREAM)}/><path d="M10 34a14 14 0 0 1 4-9.8" fill="none" stroke="${G}" stroke-width="4"/><path d="M14 24.2A14 14 0 0 1 30 21" fill="none" stroke="${Y}" stroke-width="4"/><path d="M30 21a14 14 0 0 1 8 13" fill="none" stroke="${R}" stroke-width="4"/>
    <path d="M24 34l-6-11" ${S} stroke-width="3"/><circle cx="24" cy="34" r="2.6" fill="${K}"/>`,
  user: `<circle cx="24" cy="16" r="8" ${F(TAN)}/><path d="M9 42c0-9 7-14 15-14s15 5 15 14z" ${F(GREY)}/>`,
  globe: `<circle cx="24" cy="24" r="18" ${F('#CBE9E6')}/><path d="M6 24h36M24 6c-6 6-6 30 0 36M24 6c6 6 6 30 0 36M9 14h30M9 34h30" ${S} stroke-width="2"/>`,
  shield: `<path d="M24 4l16 6v12c0 10-7 17-16 22C15 39 8 32 8 22V10z" ${F(G)}/><path d="M17 23l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  laptop: `<rect x="9" y="9" width="30" height="21" rx="2" ${F('#545A5C')}/><path d="M4 34h40l-3 5H7z" ${F(GREY)}/><path d="M22 15.5c0-1.5 4-1.5 4 0s-4 1.5-4 3 4 1.5 4 0M24 13.5v10" fill="none" stroke="${CY}" stroke-width="2" stroke-linecap="round"/>`,
  chart: `<path d="M6 42h36" ${S}/><rect x="9" y="30" width="6" height="12" ${F(Y)}/><rect x="18" y="24" width="6" height="18" ${F(Y)}/><rect x="27" y="18" width="6" height="24" ${F(Y)}/><rect x="36" y="11" width="6" height="31" ${F(Y)}/><path d="M7 26 18 17l7 4 15-14" fill="none" stroke="${GD}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 7h7v7" fill="none" stroke="${GD}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  dollar: `<circle cx="24" cy="24" r="18" ${F(Y)}/><path d="M29 17.5c-1.2-1.6-3-2.5-5-2.5-3 0-5 1.6-5 4s2 3.4 5 4 5.4 1.6 5.4 4.3S27.2 31.5 24 31.5c-2.4 0-4.4-1-5.6-2.8M24 12v4M24 31v5" fill="none" stroke="${K}" stroke-width="2.8" stroke-linecap="round"/>`,
  download: `<path d="M24 6v24M15 21l9 9 9-9" fill="none" stroke="${GD}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 32v6a3 3 0 0 0 3 3h28a3 3 0 0 0 3-3v-6" ${S}/>`,
  file: `<path d="M11 4h18l10 10v30H11z" ${F('#fff')}/><path d="M29 4v10h10" ${S}/><rect x="15" y="22" width="20" height="9" rx="2" ${F(R)} stroke-width="2"/><path d="M18 26.5h2.5M23 25v3M27 25h3v3" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M16 36h18M16 40h12" ${S} stroke-width="2"/>`,
  arrow: `<path d="M4 26c10-3 22-4 34-2" fill="none" stroke="${G}" stroke-width="3.2" stroke-linecap="round"/><path d="M31 16l9 8-10 7" fill="none" stroke="${G}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  target: `<circle cx="24" cy="24" r="18" ${F('#fff')}/><circle cx="24" cy="24" r="11.5" ${F(R)}/><circle cx="24" cy="24" r="5" ${F('#fff')}/><path d="M24 24 40 8M34 8h6v6" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
  calendar: `<rect x="6" y="9" width="36" height="33" rx="3" ${F('#fff')}/><path d="M6 18h36" ${S}/><path d="M6 12a3 3 0 0 1 3-3h30a3 3 0 0 1 3 3v6H6z" ${F(G)}/><path d="M15 5v8M33 5v8" ${S} stroke-width="3"/><path d="M13 25h4M22 25h4M31 25h4M13 33h4M22 33h4" ${S} stroke-width="3"/>`,
  check: `<circle cx="24" cy="24" r="19" fill="#2E7D32"/><path d="M14 24.5l7 7 13-14" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  gear: `<circle cx="24" cy="24" r="7" ${F(CREAM)}/><path d="M24 4l3 5 6-2 1 6 6 1-2 6 5 3-5 3 2 6-6 1-1 6-6-2-3 5-3-5-6 2-1-6-6-1 2-6-5-3 5-3-2-6 6-1 1-6 6 2z" ${F(GREY)}/><circle cx="24" cy="24" r="7" ${F(CREAM)}/>`,
  cart: `<path d="M4 8h6l5 24h22l5-16H13" ${F(CREAM)}/><circle cx="18" cy="39" r="3" ${F(GREY)}/><circle cx="34" cy="39" r="3" ${F(GREY)}/><path d="M17 22h22" ${S}/>`,
  truck: `<rect x="3" y="12" width="26" height="20" rx="2" ${F(Y)}/><path d="M29 18h9l6 7v7H29z" ${F(CREAM)}/><circle cx="13" cy="35" r="4" ${F(GREY)}/><circle cx="36" cy="35" r="4" ${F(GREY)}/>`,
  camera: `<rect x="5" y="14" width="38" height="26" rx="4" ${F(GREY)}/><path d="M16 14l3-5h10l3 5" ${F(GREY)}/><circle cx="24" cy="27" r="8" ${F('#CBE9E6')}/><circle cx="24" cy="27" r="3.5" fill="${K}"/>`,
  mic: `<rect x="17" y="4" width="14" height="24" rx="7" ${F(GREY)}/><path d="M11 22a13 13 0 0 0 26 0M24 35v8M16 43h16" ${S}/>`,
  video: `<rect x="4" y="12" width="28" height="24" rx="3" ${F(R)}/><path d="M32 20l12-6v20l-12-6z" ${F(GREY)}/><path d="M15 19v10l8-5z" fill="#fff"/>`,
  tag: `<path d="M6 6h17l19 19-17 17L6 23z" ${F(Y)}/><circle cx="15" cy="15" r="3" ${F('#fff')}/>`,
  cube: `<path d="M24 4l18 10v20L24 44 6 34V14z" ${F('#CBE9E6')}/><path d="M6 14l18 10 18-10M24 24v20" ${S}/>`,
  megaphone: `<path d="M6 19h8l20-10v30L14 29H6z" ${F(Y)}/><path d="M14 29l3 12h6l-3-12" ${F(GREY)}/><path d="M40 18c3 3 3 9 0 12" ${S}/>`,
  code: `<rect x="4" y="7" width="40" height="34" rx="4" ${F('#545A5C')}/><path d="M17 18l-6 6 6 6M31 18l6 6-6 6M27 15l-6 18" fill="none" stroke="${CY}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`,
  mail: `<rect x="5" y="10" width="38" height="28" rx="3" ${F(CREAM)}/><path d="M5 13l19 14 19-14" ${S}/>`,
  phone: `<rect x="13" y="4" width="22" height="40" rx="4" ${F('#545A5C')}/><rect x="16" y="9" width="16" height="27" rx="1" fill="#CBE9E6"/><circle cx="24" cy="40" r="1.6" fill="#fff"/>`,
  heart: `<path d="M24 41S6 30 6 17a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 13-18 24-18 24z" ${F(R)}/>`,
  play: `<circle cx="24" cy="24" r="19" ${F(R)}/><path d="M19 15v18l15-9z" fill="#fff"/>`,
  printer: `<rect x="12" y="5" width="24" height="12" ${F('#fff')}/><rect x="5" y="17" width="38" height="18" rx="3" ${F(GREY)}/><rect x="12" y="28" width="24" height="15" ${F('#fff')}/><path d="M16 33h16M16 38h10" ${S} stroke-width="2"/>`,
  brush: `<path d="M38 5l5 5-17 19-6-6z" ${F(Y)}/><path d="M20 23l6 6c-1 7-9 13-18 12 4-3 2-8 4-12 2-4 5-6 8-6z" ${F(G)}/>`,
  headset: `<path d="M8 28v-4a16 16 0 0 1 32 0v4" ${S} stroke-width="3"/><rect x="5" y="26" width="9" height="14" rx="3" ${F(GREY)}/><rect x="34" y="26" width="9" height="14" rx="3" ${F(GREY)}/><path d="M38 40c0 3-4 5-10 5" ${S}/>`,
  handshake: `<path d="M4 22l10-8 8 4 8-4 14 8-6 10-10 8-8-6-10-2z" ${F(TAN)}/><path d="M22 18l-6 7c2 2 5 2 7 0l5-4 8 7" ${S}/>`,
  search: `<circle cx="20" cy="20" r="12" ${F('#CBE9E6')}/><path d="M29 29l12 12" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
  star: `<path d="M24 5l5.6 12 13 1.5-9.7 8.8 2.7 12.9L24 33.6 12.4 40.2l2.7-12.9-9.7-8.8 13-1.5z" ${F(Y)}/>`,
  users: `<circle cx="17" cy="17" r="6" ${F(TAN)}/><circle cx="32" cy="19" r="5" ${F(TAN)}/><path d="M5 40c0-8 5-13 12-13s12 5 12 13z" ${F(G)}/><path d="M26 40c0-6 3-10 7-10s9 4 9 10z" ${F('#8FB8B5')}/>`,
  lock: `<rect x="9" y="21" width="30" height="22" rx="3" ${F(Y)}/><path d="M15 21v-6a9 9 0 0 1 18 0v6" ${S} stroke-width="3"/><circle cx="24" cy="31" r="2.6" fill="${K}"/><path d="M24 33v4" ${S}/>`,
};

export function svgIcon(name, cls = 'ico') {
  const body = icons[name];
  if (!body) throw new Error(`Icône inconnue : ${name}`);
  return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}
