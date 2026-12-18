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
  waveFront: svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 200" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stop-color="${C.sea}"/><stop offset="1" stop-color="${C.lagoon}" stop-opacity="0"/></linearGradient></defs><path fill="url(#g)" d="M0 44C70 14 170 62 280 30S470 58 590 26 750 52 800 30V200H0Z"/></svg>`,
  ),
  shipMerchant: cut(SHIP_BOX, [
    { fill: C.moon, d: SAILS },
    { fill: C.woodDark, d: RIG },
    { fill: C.wood, d: HULL },
    { fill: C.kraft, d: GUNS, evenodd: true },
    { fill: C.coral, d: FLAG },
  ]),
  shipBlack: cut(SHIP_BOX, [
    { fill: C.char, d: SAILS_TORN, evenodd: true },
    { fill: C.woodDark, d: RIG },
    { fill: C.black, d: HULL },
    { fill: C.woodDark, d: GUNS, evenodd: true },
    { fill: C.black, d: FLAG },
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
  island: (seed: 0 | 1) =>
    cut(
      '0 0 200 140',
      seed === 0
        ? [
            {
              fill: C.sand,
              d: 'M14 84C10 40 56 12 104 16S192 44 186 90 136 132 86 128 18 118 14 84Z',
            },
            {
              fill: C.palm,
              d: 'M44 80C42 52 70 36 102 38S160 56 156 84 122 110 90 108 46 102 44 80Z',
            },
          ]
        : [
            {
              fill: C.sand,
              d: 'M24 70C28 34 70 20 112 26S180 60 170 96 110 126 70 118 20 104 24 70Z',
            },
            {
              fill: C.palmDark,
              d: 'M56 70C60 48 86 40 112 44S150 66 144 88 108 104 84 100 52 90 56 70Z',
            },
          ],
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
        )}" fill="none" stroke="${C.ink}" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 7" vector-effect="non-scaling-stroke"/></svg>`,
    ),
};

/** the course on the map in per cent of the map: from where the sea scene shrinks to, to the X */
export const ROUTE = [
  [30, 50],
  [44, 40],
  [58, 52],
  [74, 34],
] as const;
