/**
 * The film of 2027, shot by shot (Film.astro has the pieces, story.ts the words, scripts/film.ts
 * the frame). Positions are on the ruler of FILM_LENGTH. Only transform and opacity move, so a
 * phone keeps up; distances that depend on the window are functions, measured again when the
 * window changes.
 */
import type { FilmBuild } from '../../scripts/film';
import { ROUTE } from './film-art';

/** where each line of the story begins; the last number is the end of the film */
const SHOTS = [0, 7.5, 14.5, 21.5, 28, 35.5, 42, 47.5, 56.5, 64.5, 71, 90, 95.2, 100];
/** the line of the morning leaves when the camera starts to rise, long before the map */
const RISE = 82;
/** when the line of shot i starts to leave */
const leaves = (i: number) => (SHOTS[i + 1]! === 90 ? RISE : SHOTS[i + 1]!) - 1.1;
/**
 * Where a scroll stops (scripts/film.ts): the top of the page, then each shot just before its line
 * leaves, when all of the shot has played, and the end. One scroll, one line.
 */
export const STOPS_2027: readonly number[] = [
  0,
  ...SHOTS.slice(0, -2).map((_, i) => leaves(i) - 0.2),
  100,
];
/** how far down the world the ship sinks: from the surface to the bottom, in world heights */
const DIVE = 0.7;
/** the camera goes two windows down: the world is three windows tall */
const DEPTH = -100 * (2 / 3);
/** how much closer the map is when the clouds part, before the camera goes on rising */
const MAP_CLOSE = 2.6;

export const film2027: FilmBuild = (t, film) => {
  const one = <T extends HTMLElement = HTMLElement>(name: string) =>
    film.querySelector<T>(`.film__${name}`)!;
  const all = (name: string) => [...film.querySelectorAll<HTMLElement>(`.film__${name}`)];
  const view = one('view');
  const world = one('world');
  const ship = one('ship');
  const map = one('map');
  const boat = one('boat');
  const wide = () => view.offsetWidth;

  // the words: one line at a time, drifting up into its place and leaving the same way
  const shots = all('shot');
  shots.forEach((shot, i) => {
    const last = i === shots.length - 1;
    if (i > 0) {
      t.fromTo(
        shot,
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 1.4, ease: 'power1.out' },
        SHOTS[i]! + 0.4,
      );
    }
    if (!last) {
      t.to(shot, { autoAlpha: 0, y: -10, duration: 1.1 }, leaves(i));
    }
  });
  t.to(one('hint'), { autoAlpha: 0, duration: 2 }, 1.5);
  t.to(one('title'), { autoAlpha: 0, y: -10, duration: 1.1 }, SHOTS[1]! - 1.1);
  t.fromTo(one('actions'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.5 }, 97.5);

  // where the story has got to, on the course over the buttons
  const course = one('course');
  const marker = one('course-ship');
  t.fromTo(
    marker,
    { x: 0 },
    { x: () => course.offsetWidth - marker.getBoundingClientRect().width, duration: 100 },
    0,
  );
  /** the camera: how near it is to the ship and how far it has moved aside, in per cent */
  const camera = (place: number, scale: number, xPercent = 0, duration = 2.6) =>
    t.to(world, { scale, xPercent, duration, ease: 'power1.inOut' }, place);
  // a phone sees less of the sea to the sides, so its camera may come nearer
  const near = (wideScale: number, phoneScale: number) => (wide() > 768 ? wideScale : phoneScale);
  t.fromTo(all('swell'), { xPercent: -3 }, { xPercent: 3, duration: 46 }, 0);

  // 1–2 · a merchant ship comes in on a bright day, her captain on the quarterdeck
  t.fromTo(
    ship,
    { x: () => -(wide() / 2 + ship.offsetWidth) },
    { x: 0, duration: 7, ease: 'power1.out' },
    0,
  );
  t.to(all('cloud'), { xPercent: 70, duration: 36 }, 0);
  t.fromTo(one('gulls'), { x: 0, y: 0 }, { x: () => wide() * 0.3, y: -30, duration: 34 }, 0);

  camera(7.6, near(1.36, 1.3), 3);

  // 3–4 · the Company's quay, the lord who keeps its books, and the new cargo
  const dock = one('dock');
  const off = (el: HTMLElement) => () => el.offsetWidth * 1.15;
  camera(14, near(1.1, 1.05), near(-3.5, -2));
  // the mast stays right of the words
  camera(21.2, near(1.22, 1.24), near(-7, -12));
  t.fromTo(dock, { autoAlpha: 1, x: off(dock) }, { x: 0, duration: 3.5, ease: 'power2.out' }, 14.5);
  t.fromTo(
    one('cargo'),
    { autoAlpha: 0, y: 10 },
    { autoAlpha: 1, y: 0, duration: 2, ease: 'power1.out' },
    21.8,
  );
  t.to(dock, { x: off(dock), duration: 3, ease: 'power2.in' }, 27);
  t.set(dock, { autoAlpha: 0 }, 30);

  // 5 · their island in the evening light, and them on it
  camera(27.4, 1, 0, 2.2);
  camera(31, near(1.22, 1.16), near(-8, -8));
  const isle = one('isle');
  t.to(one('sun'), { y: () => view.offsetHeight * 0.62, duration: 18 }, 18);
  t.to(one('sky--dusk'), { opacity: 1, duration: 6 }, 26);
  t.fromTo(isle, { autoAlpha: 1, x: off(isle) }, { x: 0, duration: 3.5, ease: 'power2.out' }, 29);
  t.to(isle, { x: off(isle), duration: 3, ease: 'power2.in' }, 35);
  t.set(isle, { autoAlpha: 0 }, 38);

  // 6 · the brand, and the night
  t.fromTo(
    one('brand'),
    { autoAlpha: 0, scale: 2.6, rotation: -24 },
    { autoAlpha: 1, scale: 1, rotation: -8, duration: 2, ease: 'power3.in' },
    36,
  );
  camera(35.4, 1);
  t.to(all('night'), { opacity: 1, duration: 5 }, 36);
  t.to(one('brand'), { autoAlpha: 0, duration: 2.5 }, 40.5);
  t.to([...all('cloud'), one('gulls'), one('horizon')], { autoAlpha: 0, duration: 3.5 }, 35);
  t.to(one('sky--night'), { opacity: 1, duration: 5 }, 36);
  t.to(one('moon'), { opacity: 1, duration: 5 }, 39);
  t.to(one('stars'), { opacity: 1, duration: 5 }, 38.5);

  // 7 · the fire: it takes the whole ship
  t.fromTo(
    all('flame'),
    { autoAlpha: 0, scale: 0 },
    { autoAlpha: 1, scale: 1, duration: 3.5, stagger: 0.5, ease: 'power1.out' },
    42,
  );
  t.fromTo(
    [one('glow'), one('embers'), one('shine')],
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: 4 },
    42.5,
  );
  camera(41.6, near(1.42, 1.34), near(2, 0), 4);

  // 8 · she goes down, and the camera goes with her
  const dive = () => world.offsetHeight * DIVE;
  t.to(ship, { y: dive, rotation: 16, duration: 12, ease: 'power1.inOut' }, 47.5);
  camera(47, 1, 0, 3);
  t.to(world, { yPercent: DEPTH, duration: 11, ease: 'power1.inOut' }, 47.9);
  t.to(
    [...all('flame'), one('glow'), one('embers'), one('shine')],
    { autoAlpha: 0, duration: 2 },
    49,
  );
  // the near waves part for the camera, and close again before she is back
  t.to([...all('swell'), one('night--swell')], { autoAlpha: 0, duration: 2 }, 48.2);
  t.to(all('swell'), { autoAlpha: 1, duration: 2 }, 75.5);
  t.to(one('rays'), { opacity: 1, duration: 3 }, 49.5);
  t.to(one('rays'), { opacity: 0, duration: 3 }, 58);
  t.fromTo(
    one('fish--deep'),
    { autoAlpha: 1, x: () => wide() * 0.95 },
    { x: () => -wide() * 0.3, duration: 14 },
    51,
  );
  t.fromTo(
    one('bubbles'),
    { autoAlpha: 0, y: 0 },
    { autoAlpha: 1, y: () => -world.offsetHeight * 0.16, duration: 11 },
    50,
  );
  t.to(one('bubbles'), { autoAlpha: 0, duration: 2 }, 60);
  t.fromTo(
    one('fish'),
    { autoAlpha: 1, x: () => -wide() * 0.35 },
    { x: () => wide() * 1.05, duration: 16 },
    49,
  );
  t.to(one('ship-look--black'), { opacity: 1, duration: 7 }, 53);

  // 9–10 · on the bottom somebody waits; a bargain is struck
  const jones = one('jones');
  t.to(ship, { rotation: 7, x: () => -wide() * 0.1, duration: 3 }, 58);
  t.fromTo(one('arms'), { xPercent: 105 }, { xPercent: 0, duration: 5, ease: 'power2.out' }, 57.5);
  t.fromTo(
    jones,
    { autoAlpha: 1, yPercent: 115 },
    { yPercent: 0, duration: 4.5, ease: 'power2.out' },
    58.5,
  );
  t.fromTo(
    one('pact'),
    { autoAlpha: 0, scale: 0.3, rotation: -24 },
    { autoAlpha: 1, scale: 1, rotation: -6, duration: 2.5, ease: 'back.out(1.6)' },
    64.8,
  );
  t.to(one('pact'), { autoAlpha: 0, y: -30, duration: 1.8 }, 69.5);
  t.to(one('arms'), { xPercent: 105, duration: 3.5, ease: 'power2.in' }, 69.5);
  t.to(jones, { yPercent: 115, duration: 3.5, ease: 'power2.in' }, 70);
  t.set(jones, { autoAlpha: 0 }, 73.5);

  // 11 · in the morning she comes up, black
  t.to(ship, { y: 0, x: 0, rotation: 0, duration: 8.2, ease: 'power1.inOut' }, 72);
  t.to(world, { yPercent: 0, duration: 8, ease: 'power1.inOut' }, 72);
  t.to([one('moon'), one('stars'), ...all('night')], { opacity: 0, duration: 4 }, 73);
  camera(78.6, near(1.28, 1.3), near(2, 0), 2.4);
  t.to(one('sky--dawn'), { opacity: 1, duration: 7 }, 75);
  // behind the sea by now: it moves over to where the morning comes from, unseen
  t.set(one('sun'), { x: () => -wide() * 0.56 }, 75.5);
  t.to(one('sun'), { y: () => view.offsetHeight * 0.1, duration: 7 }, 76);
  t.to(one('horizon'), { autoAlpha: 1, duration: 3 }, 78);
  // the surface passes behind her line, and over the light of the morning it is written in dark ink
  t.set(shots[10]!, { color: getComputedStyle(shots[10]!).getPropertyValue('--film-ink') }, 78);

  // the camera rises off the sea into the clouds; when they part she is seen from above, a ship
  // on a map, and the camera goes on rising until the whole map is in the window
  const [from, ...legs] = ROUTE;
  const veil = one('veil');
  const puffs = all('puff');
  const side = (i: number) => (i % 2 ? 1 : -1);
  t.to(world, { yPercent: 30, scale: 1, duration: 4.5, ease: 'power2.in' }, RISE);
  t.to(one('sun'), { y: () => view.offsetHeight * 0.9, duration: 4.5, ease: 'power2.in' }, RISE);
  t.fromTo(veil, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2.5 }, 84);
  t.fromTo(
    puffs,
    { xPercent: (i: number) => side(i) * 70 },
    { xPercent: 0, duration: 3, ease: 'power1.out' },
    83.5,
  );
  t.set(view, { autoAlpha: 0 }, 86.6);
  t.set(map, { autoAlpha: 1 }, 86.6);
  // over the map the film's controls are written in dark ink too
  t.set(one('go'), { '--film-go-ink': 'var(--film-ink)' }, 87.4);
  t.set(boat, { autoAlpha: 1 }, 86.6);
  t.to(veil, { autoAlpha: 0, duration: 4 }, 87.4);
  t.to(puffs, { xPercent: (i: number) => side(i) * 90, duration: 5, ease: 'power1.inOut' }, 86.8);
  t.fromTo(
    map,
    { scale: MAP_CLOSE, transformOrigin: `${from[0]}% ${from[1]}%` },
    { scale: 1, duration: 5, ease: 'power2.out' },
    86.6,
  );

  // 12 · the compass that does not point north: its needle swings round and settles on you
  const compass = all('compass');
  t.to(compass, { scale: () => near(1.7, 1.35), duration: 1.5, ease: 'power1.out' }, 90.3);
  t.to(one('needle'), { rotation: 900, duration: 3.6, ease: 'power2.out' }, 90.6);
  t.to(compass, { scale: 1, duration: 1.2 }, 94.2);

  // 13 · she sets her course for the port where the crew is hired
  let last: readonly [number, number] = from;
  legs.forEach((leg, i) => {
    const [dx, dy] = [leg[0] - last[0], leg[1] - last[1]];
    const [x, y] = [leg[0] - from[0], leg[1] - from[1]];
    t.to(
      boat,
      {
        x: () => (x / 100) * map.offsetWidth,
        y: () => (y / 100) * map.offsetHeight,
        // the bow of the drawing points up the map
        rotation: () => (Math.atan2(dx * map.offsetWidth, -dy * map.offsetHeight) * 180) / Math.PI,
        duration: 3.3 / legs.length,
        ease: 'none',
      },
      95.4 + (i * 3.3) / legs.length,
    );
    last = leg;
  });
  t.fromTo(
    one('cross'),
    { scale: 1 },
    { scale: 1.5, duration: 0.6, yoyo: true, repeat: 1, ease: 'power1.out' },
    98.7,
  );
};
