import { svgUri } from '../../components/materials/svg-uri';

/**
 * The pictures of the year's film (Film.astro): cut paper drawn as SVG with its colours and its
 * small cast shadow baked in. The film keeps its own time of day, told by the story, so it must not
 * follow the page's day and night (owner, 2026-12-18): that is why these are not Paper pieces,
 * whose colours come from the lighting tokens. The colours are the day palette of DESIGN.md, and
 * the shadow is its warm brown, falling right and down as the day's light does.
 */
const C = {
  sky: '#CBE8EE',
  sea: '#9FD3DC',
  lagoon: '#4FA3BA',
  deep: '#173F5F',
  abyss: '#0A1F30',
  sun: '#F6C445',
  moon: '#F4EFD9',
  dusk: '#F0A67A',
  dawn: '#F7D6C1',
  coral: '#D8453A',
  wine: '#7A1F3D',
  wood: '#8A5A33',
  woodDark: '#5E3C22',
  black: '#241812',
  char: '#34261E',
  sand: '#E8CFA0',
  kraft: '#C49A6C',
  palm: '#5FA05A',
  palmDark: '#2F6B35',
  ink: '#2B1D14',
  kelp: '#1F4A3C',
  arm: '#143A33',
  weed: '#2A6A55',
  haze: '#86BFCB',
  skin: '#E2B58E',
  navy: '#12304A',
  stone: '#B9A98C',
} as const;
const SHADOW = 'rgb(60 38 20)';

type Piece = { fill: string; d: string; evenodd?: boolean };

const path = ({ fill, d, evenodd }: Piece) =>
  `<path fill="${fill}"${evenodd ? ' fill-rule="evenodd"' : ''} d="${d}"/>`;

/** pieces of cut paper, each casting a small shadow on what lies under it */
function cut(viewBox: string, pieces: Piece[], { stretch = false, shadow = 1.6 } = {}): string {
  const body = pieces
    .map(
      (piece) =>
        (shadow
          ? `<g transform="translate(${shadow} ${shadow * 1.4})" opacity=".28">${path({ ...piece, fill: SHADOW })}</g>`
          : '') + path(piece),
    )
    .join('');
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${stretch ? ' preserveAspectRatio="none"' : ''}>${body}</svg>`,
  );
}

const n = (value: number) => Number(value.toFixed(1));
/** a round piece: a head, a seal, a barnacle */
const dot = (cx: number, cy: number, r: number) =>
  `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;

type Figure = { coat: string; hat?: string; hair?: string; wave?: boolean; skin?: string };

/** a little paper figure standing at (cx, ground), `s` a tenth of its height or so */
function figure(cx: number, ground: number, s: number, look: Figure): Piece[] {
  const at = (dx: number, dy: number) => `${n(cx + dx * s)} ${n(ground - dy * s)}`;
  const pieces: Piece[] = [
    { fill: look.coat, d: `M${at(-3.2, 0)} ${at(-2.4, 9)} ${at(2.4, 9)} ${at(3.2, 0)}Z` },
  ];
  if (look.wave) {
    pieces.push({
      fill: look.coat,
      d: `M${at(2, 8.6)} ${at(5.6, 13.2)} ${at(6.6, 12.4)} ${at(3.2, 7)}Z`,
    });
  }
  if (look.hair) {
    pieces.push({
      fill: look.hair,
      d: `M${at(-3.6, 9.4)} ${at(-3.4, 13.4)} ${at(0, 14.8)} ${at(3.4, 13.4)} ${at(3.6, 9.4)} ${at(2.2, 10.6)} ${at(-2.2, 10.6)}Z`,
    });
  }
  pieces.push({ fill: look.skin ?? C.skin, d: dot(cx, ground - 11.4 * s, 2.5 * s) });
  if (look.hat) {
    pieces.push({
      fill: look.hat,
      d: `M${at(-4.6, 12.8)} ${at(4.6, 12.8)} ${at(2.2, 15.4)} ${at(-2.2, 15.4)}Z`,
    });
  }
  return pieces;
}

/** deterministic scatter: the same stars and marks at every build */
function scatter(count: number, seed: number): [x: number, y: number, r: number][] {
  let state = seed;
  const next = () => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state / 2147483648;
  };
  return Array.from({ length: count }, () => [next(), next(), next()]);
}

/** a little palm for the map, its foot at (x, y) */
const palm = (x: number, y: number, k: number): Piece[] => {
  const p = (dx: number, dy: number) => `${n(x + dx * k)} ${n(y - dy * k)}`;
  return [
    {
      fill: C.wood,
      d: `M${p(-1, 0)}Q${p(0, 7)} ${p(2, 13)}L${p(3.6, 12.6)}Q${p(1.6, 6)} ${p(1.4, 0)}Z`,
    },
    {
      fill: C.palmDark,
      d: `M${p(3, 13)}Q${p(-4, 18)} ${p(-8, 11)}Q${p(-3, 13)} ${p(3, 13)}Q${p(1, 21)} ${p(-4, 21)}Q${p(4, 23)} ${p(3, 13)}Q${p(9, 21)} ${p(13, 15)}Q${p(8, 15)} ${p(3, 13)}Q${p(11, 12)} ${p(11, 6)}Q${p(8, 11)} ${p(3, 13)}Z`,
    },
  ];
};
/** the crest of a wave with its water under it, thinning out downwards */
const crest = (d: string, top: string, bottom: string) =>
  svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="${top}"/><stop offset="1" stop-color="${bottom}" stop-opacity="0"/></linearGradient></defs><path fill="url(#g)" d="${d}"/></svg>`,
  );
const FRONT = 'M0 44C70 14 170 62 280 30S470 58 590 26 750 52 800 30V200H0Z';
/** cut in short arcs, as the sea of a paper theatre */
const SCALLOPS = `M0 40${'q25-34 50 0'.repeat(16)}V200H0Z`;

const flat = (fill: string) =>
  svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" preserveAspectRatio="none"><rect width="8" height="8" fill="${fill}"/></svg>`,
  );

const fade = (stops: [offset: number, colour: string, opacity?: number][]) =>
  svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 100" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">${stops
      .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`)
      .join('')}</linearGradient></defs><rect width="8" height="100" fill="url(#g)"/></svg>`,
  );

/* the ship of ship.svg, ship-sail.svg and ship-rigging.svg, in one 200 × 178 box */
const HULL =
  'M8 98 52 96 54 114 146 116 148 108 174 105 197 89 198 94 179 113 169 140 155 170 50 176 24 158 12 128Z';
const RIG =
  'M93 116 94 12 98 12 99 116ZM86 18H106L104 26H88ZM72 30H120V33H72ZM64 56H128V59H64ZM139 116 140 36 143 36 144 116ZM122 44H160V47H122ZM27 98 28 52 31 52 32 98Z';
const GUNS =
  'M30 126 166 128 162 143 36 142ZM45.8 135a4.2 4.2 0 1 0 8.4 0 4.2 4.2 0 1 0-8.4 0ZM69.8 135a4.2 4.2 0 1 0 8.4 0 4.2 4.2 0 1 0-8.4 0ZM93.8 135a4.2 4.2 0 1 0 8.4 0 4.2 4.2 0 1 0-8.4 0ZM117.8 135a4.2 4.2 0 1 0 8.4 0 4.2 4.2 0 1 0-8.4 0ZM141.8 135a4.2 4.2 0 1 0 8.4 0 4.2 4.2 0 1 0-8.4 0Z';
/** whole sails, as a merchant keeps them */
const SAILS =
  'M74 33H118L121 42 118 53H74L72 42ZM66 59H126L130 78 126 104H63L62 80ZM124 47H158L162 64 158 96H122L121 66ZM30 54 52 92 34 90Z';
/** the same sails after the fire: frayed and holed */
const SAILS_TORN =
  'M74 33 118 33 121 42 118 52 111 49 106 53 99 48 92 53 86 49 79 52 74 42ZM66 59 126 59 130 78 126 104 119 99 114 106 106 97 99 104 91 96 84 103 77 98 70 104 63 80ZM80 70 88 68 91 76 84 81 78 77ZM110 82 117 80 114 89ZM124 47 158 47 162 64 158 96 152 91 147 98 141 90 134 97 128 91 122 66ZM137 60 143 58 145 66 139 68ZM30 54 52 92 45 89 40 94 34 88Z';
const FLAG = 'M96 6V12L120 10 112 8 122 5Z';
const SHIP_BOX = '0 0 200 178';

const WAVE = 'M0 30C60 60 140 0 250 28S450 6 560 34 740 16 800 44V200H0Z';
const CLOUD =
  'M90.61 250A58 58 0 0 1 135.24 144.04 75 75 0 0 1 238.77 80.74 95 95 0 0 1 409.48 98.08 70 70 0 0 1 499.02 153.34 52 52 0 0 1 531.06 250Z';
const MOON =
  'M118 8 92 12 62 24 38 46 20 76 14 108 22 140 42 168 72 186 104 192 136 186 162 170 180 148 168 152 146 156 120 152 96 140 78 120 68 94 70 66 82 42 100 22Z';
const COMPASS =
  'M50 3 58 26A26 26 0 0 1 74 42L97 50 74 58A26 26 0 0 1 58 74L50 97 42 74A26 26 0 0 1 26 58L3 50 26 42A26 26 0 0 1 42 26ZM50 40A10 10 0 1 0 50 60 10 10 0 1 0 50 40Z';

export const art = {
  skyDay: flat(C.sky),
  skyDusk: fade([
    [0, C.dusk],
    [0.7, C.dawn],
    [1, C.dawn],
  ]),
  skyNight: fade([
    [0, C.abyss],
    [1, C.deep],
  ]),
  skyDawn: fade([
    [0, C.sky],
    [0.55, C.dawn],
    [1, C.dusk],
  ]),
  sun: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="${C.sun}"/></svg>`,
  ),
  moon: cut('0 0 200 200', [{ fill: C.moon, d: MOON }], { shadow: 0 }),
  cloud: cut('52 25 515 252', [{ fill: C.moon, d: CLOUD }], { shadow: 5 }),
  /** the far tone of the sea, with everything under the surface: the water the ship sinks through */
  water: fade([
    [0, C.lagoon],
    [0.3, C.deep],
    [1, C.abyss],
  ]),
  waveBack: cut('0 0 800 200', [{ fill: C.lagoon, d: WAVE }], { stretch: true, shadow: 0 }),
  /** the near tone: a wave in front of the hull, thinning out below so the deep shows through */
  waveFront: crest(FRONT, C.sea, C.lagoon),
  /** two rows of cut waves nearer than the ship: they fill the foot of the picture */
  swellNear: crest(SCALLOPS, C.lagoon, C.deep),
  swellNearest: crest(SCALLOPS, '#2F6E8A', C.abyss),
  /** the same sea without the sun: laid over the day's when the night comes */
  waveBackNight: cut('0 0 800 200', [{ fill: C.navy, d: WAVE }], { stretch: true, shadow: 0 }),
  waveFrontNight: crest(FRONT, C.deep, C.navy),
  waterNight: fade([
    [0, C.abyss, 0],
    [0.12, C.abyss, 0.9],
    [1, C.abyss, 0.9],
  ]),
  /** over the near waves, thin enough for their cut edges to show */
  swellNight: fade([
    [0, C.abyss, 0],
    [0.3, C.abyss, 0.5],
    [1, C.abyss, 0.8],
  ]),
  shipMerchant: cut(SHIP_BOX, [
    { fill: C.moon, d: SAILS },
    { fill: C.woodDark, d: RIG },
    { fill: C.wood, d: HULL },
    { fill: C.kraft, d: GUNS, evenodd: true },
    { fill: C.coral, d: FLAG },
    ...figure(165, 107, 1.5, { coat: C.navy, hat: C.black }),
  ]),
  shipBlack: cut(SHIP_BOX, [
    { fill: C.char, d: SAILS_TORN, evenodd: true },
    { fill: C.woodDark, d: RIG },
    { fill: C.black, d: HULL },
    { fill: C.woodDark, d: GUNS, evenodd: true },
    { fill: C.black, d: FLAG },
    ...figure(165, 107, 1.5, { coat: C.wine, hat: C.black }),
  ]),
  flame: cut(
    '0 0 100 120',
    [
      {
        fill: C.coral,
        d: 'M50 2 58 20 72 30 70 44 84 56 82 78 70 98 52 106 30 100 18 82 18 62 30 50 30 36 42 26Z',
      },
      { fill: C.sun, d: 'M50 40 56 54 66 64 64 84 52 100 38 96 32 80 36 66 44 56Z' },
    ],
    { shadow: 0 },
  ),
  /** sparks over the fire */
  embers: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${scatter(34, 41)
      .map(
        ([x, y, r]) =>
          `<path fill="${r > 0.5 ? C.sun : C.coral}" d="M${n(x * 196)} ${n(y * 196)}l${n(1.6 + r * 2)}-1 1 ${n(1.6 + r * 2)}-${n(1.6 + r * 2)} 1Z"/>`,
      )
      .join('')}</svg>`,
  ),
  /** the last light from above, in shafts */
  rays: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sea}" stop-opacity=".34"/><stop offset="1" stop-color="${C.sea}" stop-opacity="0"/></linearGradient></defs><path fill="url(#g)" d="M40 0H96L30 300H-60ZM140 0H176L150 300H70ZM220 0H300L320 300H210ZM340 0H372L440 300H380Z"/></svg>`,
  ),
  /** the brand: a P in a ring, pressed in red */
  brand: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="${C.coral}" stroke-width="8"/><path fill="${C.coral}" fill-rule="evenodd" d="M42 28H66C92 28 92 70 66 70H56V94H42ZM56 41V57H65C74 57 74 41 65 41Z"/></svg>`,
  ),
  bubbles: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 300" fill="none" stroke="${C.sea}" stroke-width="1.6" opacity=".8"><circle cx="20" cy="40" r="6"/><circle cx="62" cy="90" r="9"/><circle cx="38" cy="150" r="4"/><circle cx="78" cy="200" r="6"/><circle cx="24" cy="250" r="8"/><circle cx="56" cy="282" r="3"/></svg>`,
  ),
  seabed: cut(
    '0 0 800 200',
    [
      {
        fill: C.kelp,
        d: 'M96 120C84 84 110 70 98 30 124 62 104 90 118 120ZM640 110C628 80 652 64 642 34 666 60 648 86 660 110ZM700 118C694 96 708 88 702 66 718 86 706 100 714 118Z',
      },
      { fill: C.deep, d: 'M0 96C120 60 220 110 360 84S620 60 800 100V200H0Z' },
      { fill: C.abyss, d: 'M0 150C160 120 300 160 460 138S680 130 800 156V200H0Z' },
    ],
    { stretch: true, shadow: 0 },
  ),
  /** who waits on the bottom: arms out of the dark and two lights, no face and nobody's likeness */
  arms: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" fill="none" stroke="${C.arm}" stroke-linecap="round"><path stroke-width="26" d="M310 70C230 60 210 120 150 110S84 56 52 84 60 124 82 108"/><path stroke-width="20" d="M310 170C240 180 200 140 150 170S92 232 44 204 40 160 66 172"/><path stroke-width="16" d="M310 262C250 250 222 286 170 262S118 240 98 262 106 290 122 278"/><g fill="${C.sun}" stroke="none"><ellipse cx="262" cy="118" rx="9" ry="6"/><ellipse cx="288" cy="124" rx="7" ry="5"/></g></svg>`,
  ),
  /** hills far off on the horizon */
  horizon: cut(
    '0 0 300 60',
    [{ fill: C.haze, d: 'M0 60C30 22 70 12 112 60ZM150 60C178 36 222 30 262 60Z' }],
    { shadow: 0 },
  ),
  gulls: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60" fill="none" stroke="${C.ink}" stroke-width="2.6" stroke-linecap="round"><path d="M8 34Q18 20 28 32Q38 20 48 34"/><path d="M70 16Q78 6 85 15Q92 6 100 16"/><path d="M58 50Q64 42 70 49Q76 42 82 50"/></svg>`,
  ),
  stars: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" fill="${C.moon}">${scatter(
      46,
      2027,
    )
      .map(
        ([x, y, r]) =>
          `<circle cx="${n(x * 400)}" cy="${n(y * 200)}" r="${n(0.7 + r * 1.5)}" opacity="${n(0.5 + r * 0.5)}"/>`,
      )
      .join('')}</svg>`,
  ),
  /** the Company's quay: stone, posts, crates, its flag, and the lord who keeps the books */
  dock: cut('0 0 240 200', [
    { fill: C.woodDark, d: 'M222 18H227V122H222Z' },
    { fill: C.wine, d: 'M222 22 182 30 222 44Z' },
    { fill: C.stone, d: 'M36 120H240V200H36Z' },
    { fill: C.woodDark, d: 'M48 108H60V200H48ZM108 112H118V200H108Z' },
    { fill: C.wood, d: 'M150 88H182V120H150ZM186 96H208V120H186Z' },
    { fill: C.kraft, d: 'M160 62H186V88H160Z' },
    { fill: C.woodDark, d: 'M150 102H182V105H150ZM160 74H186V77H160ZM186 107H208V110H186Z' },
    ...figure(88, 120, 3.4, { coat: C.wine, hat: C.black, hair: C.moon }),
    { fill: C.wine, d: 'M95 92 118 84 120 90 97 100Z' },
  ]),
  /** the new cargo: people, in a row by the crates */
  cargo: cut('0 0 240 200', [
    ...figure(124, 120, 2.2, { coat: C.kraft, skin: C.wood }),
    ...figure(136, 120, 2.5, { coat: C.sand, skin: C.woodDark }),
    ...figure(147, 120, 2, { coat: C.stone, skin: C.wood }),
    { fill: C.ink, d: 'M120 110H151V112H120Z' },
  ]),
  /** their island, and them on it: free */
  isle: cut('0 0 260 200', [
    { fill: C.wood, d: 'M96 128C98 100 104 82 112 62L118 64C110 86 106 104 105 128Z' },
    {
      fill: C.palm,
      d: 'M114 62C96 46 74 48 62 60 80 56 98 60 114 64ZM114 62C132 42 156 44 168 58 150 54 132 58 114 64Z',
    },
    {
      fill: C.palmDark,
      d: 'M114 62C108 42 92 32 78 34 94 40 104 50 112 64ZM114 62C122 42 140 34 152 36 138 42 124 52 116 64Z',
    },
    { fill: C.wood, d: 'M204 140C205 122 208 112 213 100L217 101C212 114 210 124 210 140Z' },
    {
      fill: C.palm,
      d: 'M214 100C203 90 190 92 183 99 194 97 205 99 214 102ZM214 100C225 88 240 90 247 98 236 96 225 98 214 102Z',
    },
    { fill: C.sand, d: 'M0 176C40 124 110 112 160 124S240 152 260 176V200H0Z' },
    ...figure(146, 128, 2.2, { coat: C.kraft, skin: C.wood, wave: true }),
    ...figure(162, 131, 2.5, { coat: C.coral, skin: C.woodDark, wave: true }),
    ...figure(178, 136, 2, { coat: C.sun, skin: C.wood, wave: true }),
  ]),
  fish: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80" fill="${C.sea}" opacity=".85">${[
      [10, 12, 1],
      [58, 30, 1.3],
      [110, 8, 0.9],
      [140, 46, 1.1],
      [36, 58, 0.8],
      [92, 62, 1],
    ]
      .map(
        ([x, y, k]) =>
          `<path transform="translate(${x} ${y}) scale(${k})" d="M0 8 6 2 22 0 34 8 22 16 6 14ZM0 8-8 1V15Z"/>`,
      )
      .join('')}</svg>`,
  ),
  /** what the bottom keeps: a chest, an anchor, the ribs of an older wreck */
  wreck: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 160"><g fill="none" stroke="${C.kelp}" stroke-width="7" stroke-linecap="round"><path d="M150 150C150 96 170 60 204 40"/><path d="M186 150C188 104 206 76 236 60"/><path d="M222 150C224 116 240 96 264 84"/><path d="M130 150H290"/></g><g fill="none" stroke="${C.haze}" stroke-width="6" stroke-linecap="round" opacity=".7"><path d="M92 70V140M68 120C72 146 112 146 116 120M80 84H104"/></g><path fill="${C.wood}" d="M14 122H60V152H14Z"/><path fill="${C.woodDark}" d="M12 122C12 104 62 104 62 122Z"/><path fill="${C.sun}" d="M33 116H41V130H33Z"/></svg>`,
  ),
  /** the captain of the bottom of the sea: a hat, a coat grown over, a beard of weed, two lights */
  jones: cut(
    '0 0 200 260',
    [
      { fill: C.arm, d: 'M52 124 20 196 36 204 66 152Z' },
      { fill: C.arm, d: 'M148 124 182 190 166 200 136 152Z' },
      { fill: C.arm, d: 'M54 116H146L174 260H26Z' },
      { fill: C.kelp, d: 'M100 118 82 176 100 260 118 176Z' },
      { fill: C.kelp, d: 'M68 64H132V102C132 122 68 122 68 102Z' },
      {
        fill: C.weed,
        d: 'M70 100C64 124 78 138 70 162 86 142 78 122 84 102ZM84 104C80 132 94 148 88 178 102 152 94 130 98 104ZM100 104C98 136 112 152 108 184 120 156 112 132 114 104ZM116 102C116 126 130 140 126 166 138 142 130 122 130 100Z',
      },
      { fill: C.black, d: 'M40 64 160 64 138 34 100 24 62 34Z' },
      { fill: C.black, d: 'M28 64C60 54 140 54 172 64 140 74 60 74 28 64Z' },
      { fill: C.sun, d: dot(86, 84, 5.5) + dot(114, 84, 5.5) },
      {
        fill: C.haze,
        d: dot(64, 150, 3) + dot(138, 196, 4) + dot(76, 222, 2.5) + dot(124, 140, 2.5),
      },
    ],
    { shadow: 2.4 },
  ),
  /** the bargain: a paper with lines nobody else may read, and a seal */
  pact: cut(
    '0 0 160 120',
    [
      { fill: C.sand, d: 'M18 20H142V100H18Z' },
      { fill: C.kraft, d: 'M10 16H150V26H10ZM10 94H150V104H10Z' },
      { fill: C.ink, d: 'M32 40H128V43H32ZM32 52H120V55H32ZM32 64H126V67H32ZM32 76H92V79H32Z' },
      { fill: C.coral, d: dot(118, 82, 10) },
    ],
    { shadow: 2 },
  ),
  /** marks of the sea on the map, and what swims in the white places */
  mapSea: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 240" fill="none" stroke="${C.lagoon}" stroke-width="1.6" stroke-linecap="round" opacity=".7">${scatter(
      26,
      77,
    )
      .map(([x, y]) => {
        const [cx, cy] = [n(10 + x * 370), n(14 + y * 212)];
        return `<path d="M${cx} ${cy}q4-5 8 0t8 0"/>`;
      })
      .join('')}</svg>`,
  ),
  serpent: cut(
    '0 0 200 80',
    [
      {
        fill: C.lagoon,
        d: 'M8 70C12 36 44 36 48 70ZM62 70C66 28 104 28 108 70ZM122 70C126 40 154 40 158 70ZM166 70C168 40 176 22 192 18L196 28 186 30C180 40 180 54 180 70Z',
      },
      { fill: C.ink, d: dot(188, 24, 1.6) },
    ],
    { shadow: 1.6 },
  ),
  needle: cut(
    '0 0 100 100',
    [
      { fill: C.coral, d: 'M50 12 57 50H43Z' },
      { fill: C.ink, d: 'M50 88 57 50H43Z' },
    ],
    { shadow: 1 },
  ),
  /** the islands of the map: 0 theirs, 1 the port with its roofs, 2 and 3 small ones */
  island: (which: 0 | 1 | 2 | 3) =>
    cut(
      '0 0 200 140',
      {
        0: [
          {
            fill: C.sand,
            d: 'M14 84C10 40 56 12 104 16S192 44 186 90 136 132 86 128 18 118 14 84Z',
          },
          {
            fill: C.palm,
            d: 'M34 82C32 48 66 30 102 32S166 54 162 86 124 114 88 112 36 106 34 82Z',
          },
          { fill: C.palmDark, d: 'M60 84 84 46 100 66 112 52 140 86Q100 98 60 84Z' },
          { fill: C.moon, d: 'M84 46 92 56 86 60 78 56Z' },
          ...palm(52, 100, 1.5),
          ...palm(146, 104, 1.7),
        ],
        1: [
          {
            fill: C.sand,
            d: 'M24 70C28 34 70 20 112 26S180 60 170 96 110 126 70 118 20 104 24 70Z',
          },
          {
            fill: C.palmDark,
            d: 'M50 66C54 42 84 34 114 38S158 64 152 88 110 106 82 102 46 90 50 66Z',
          },
          { fill: C.moon, d: 'M74 74H92V90H74ZM100 66H124V86H100ZM88 84H104V98H88Z' },
          { fill: C.coral, d: 'M71 75 83 64 95 75ZM97 67 112 54 127 67ZM85 85 96 76 107 85Z' },
          { fill: C.wood, d: 'M30 84 8 96 10 100 34 90ZM40 98 24 114 28 116 46 102Z' },
          ...palm(140, 84, 1.5),
          ...palm(62, 66, 1.3),
        ],
        2: [
          { fill: C.sand, d: 'M46 84C52 56 92 50 124 60S160 98 130 108 42 112 46 84Z' },
          ...palm(82, 92, 2.6),
          ...palm(110, 98, 2),
        ],
        3: [
          { fill: C.stone, d: 'M52 104 66 62 84 78 100 40 120 74 134 66 150 104Q100 116 52 104Z' },
          { fill: C.moon, d: 'M100 40 108 55 100 60 94 53Z' },
        ],
      }[which],
      { shadow: 2.4 },
    ),
  /** the ship from above, as a map draws it */
  shipTop: cut(
    '0 0 60 120',
    [
      { fill: C.black, d: 'M30 4C46 30 50 70 44 108Q30 118 16 108C10 70 14 30 30 4Z' },
      { fill: C.char, d: 'M8 44H52V52H8ZM10 72H50V80H10Z' },
    ],
    { shadow: 2 },
  ),
  /** the frame of the map: two lines and a rose in each corner stay the same on any window */
  mapFrame: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" stroke="${C.wood}"><path stroke-width="5" vector-effect="non-scaling-stroke" d="M1 1H99V99H1Z"/><path stroke-width="1.5" vector-effect="non-scaling-stroke" d="M2.2 2.6H97.8V97.4H2.2Z"/><path stroke-width="1" stroke-dasharray="1 9" stroke-linecap="round" opacity=".7" vector-effect="non-scaling-stroke" d="M2 34H98M2 66H98M34 2V98M66 2V98"/></svg>`,
  ),
  compass: cut('0 0 100 100', [{ fill: C.sun, d: COMPASS, evenodd: true }], { shadow: 1.4 }),
  cross: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none" stroke="${C.coral}" stroke-width="7" stroke-linecap="round"><path d="M8 8 32 32M32 8 8 32"/></svg>`,
  ),
  /** the course on the map, through the points of ROUTE */
  route: (points: readonly (readonly [number, number])[]) =>
    svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${points
        .map(([x, y]) => `${x},${y}`)
        .join(
          ' ',
        )}" fill="none" stroke="${C.wine}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 10" vector-effect="non-scaling-stroke"/></svg>`,
    ),
};

/**
 * the course on the map in per cent of the map: from where the sea scene shrinks to, in one long
 * swing past the serpent to the X
 */
export const ROUTE = [
  [26, 40],
  [33, 47],
  [41, 50],
  [49, 47],
  [56, 40],
  [63, 34],
  [70, 32],
  [76, 33],
] as const;
