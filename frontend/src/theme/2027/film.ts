/**
 * The film of 2027, shot by shot (Film.astro has the pieces, story.ts the words, scripts/film.ts
 * the frame). Positions are on the ruler of FILM_LENGTH: a shot takes about twelve units. Only
 * transform and opacity move, so a phone keeps up; distances that depend on the window are
 * functions, measured again when the window changes.
 */
import type { FilmBuild } from '../../scripts/film';
import { ROUTE } from './film-art';

/** where each line of the story is on screen: one more boundary than there are lines */
const SHOTS = [0, 11.5, 21.5, 30.5, 43.5, 57.5, 71.5, 85.5, 100];
/** how far down the world the ship sinks: from the surface to the bottom, in world heights */
const DIVE = 0.7;
/** the camera goes two windows down: the world is three windows tall */
const DEPTH = -100 * (2 / 3);

export const film2027: FilmBuild = (t, film) => {
  const one = <T extends HTMLElement = HTMLElement>(name: string) =>
    film.querySelector<T>(`.film__${name}`)!;
  const all = (name: string) => [...film.querySelectorAll<HTMLElement>(`.film__${name}`)];
  const view = one('view');
  const world = one('world');
  const ship = one('ship');
  const map = one('map');
  const boat = one('boat');

  // the words: one line at a time, each over its shot
  const shots = all('shot');
  shots.forEach((shot, i) => {
    if (i > 0) t.fromTo(shot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, SHOTS[i]!);
    if (i < shots.length - 1) t.to(shot, { autoAlpha: 0, duration: 1 }, SHOTS[i + 1]! - 1);
  });
  t.to(one('hint'), { autoAlpha: 0, duration: 3 }, 2);
  t.fromTo(one('actions'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 2 }, 95);

  // 1 · a merchant ship comes in on a bright day
  t.fromTo(
    ship,
    { x: () => -(view.offsetWidth / 2 + ship.offsetWidth) },
    { x: 0, duration: 10, ease: 'power1.out' },
    0,
  );
  t.to(all('cloud'), { xPercent: 60, duration: 44 }, 0);

  // 2–3 · the day wears on: the sun goes down into a red evening
  t.to(one('sun'), { y: () => view.offsetHeight * 0.62, duration: 16 }, 12);
  t.to(one('sky--dusk'), { opacity: 1, duration: 6 }, 16);

  // 4 · the brand, the night and the fire
  t.fromTo(
    one('brand'),
    { autoAlpha: 0, scale: 2.6, rotation: -24 },
    { autoAlpha: 1, scale: 1, rotation: -8, duration: 2.5, ease: 'power3.in' },
    30.5,
  );
  t.to(one('brand'), { autoAlpha: 0, duration: 3 }, 38);
  t.to(one('sky--night'), { opacity: 1, duration: 6 }, 32);
  t.to(one('moon'), { opacity: 1, duration: 6 }, 36);
  t.fromTo(
    all('flame'),
    { autoAlpha: 0, scaleY: 0 },
    { autoAlpha: 1, scaleY: 1, duration: 6, stagger: 1.5, ease: 'power1.out' },
    33,
  );

  // 5 · she goes down, and the camera goes with her
  const dive = () => world.offsetHeight * DIVE;
  t.to(ship, { y: dive, rotation: 16, duration: 14, ease: 'power1.inOut' }, 44);
  t.to(world, { yPercent: DEPTH, duration: 13, ease: 'power1.inOut' }, 45);
  t.to(all('flame'), { autoAlpha: 0, duration: 2 }, 46.5);
  t.fromTo(
    one('bubbles'),
    { autoAlpha: 0, y: 0 },
    { autoAlpha: 1, y: () => -world.offsetHeight * 0.16, duration: 12 },
    47,
  );
  t.to(one('bubbles'), { autoAlpha: 0, duration: 2 }, 58);
  t.to(one('ship-look--black'), { opacity: 1, duration: 7 }, 50);

  // 6 · on the bottom somebody waits
  t.to(ship, { rotation: 7, duration: 2 }, 58);
  t.fromTo(one('arms'), { xPercent: 105 }, { xPercent: 0, duration: 6, ease: 'power2.out' }, 59.5);
  t.to(one('arms'), { xPercent: 105, duration: 4, ease: 'power2.in' }, 68.5);

  // 7 · in the morning she comes up, black
  t.to(ship, { y: 0, rotation: 0, duration: 12, ease: 'power1.inOut' }, 72);
  t.to(world, { yPercent: 0, duration: 11, ease: 'power1.inOut' }, 72);
  t.to(one('moon'), { opacity: 0, duration: 4 }, 73);
  t.to(one('sky--dawn'), { opacity: 1, duration: 8 }, 76);
  // behind the sea by now: it moves over to where the morning comes from, unseen
  t.set(one('sun'), { x: () => view.offsetWidth * 0.52 }, 76.5);
  t.to(one('sun'), { y: () => view.offsetHeight * 0.14, duration: 9 }, 77);

  // 8 · the camera rises until the sea is a spot on a map, and the ship sets her course
  const [from, ...legs] = ROUTE;
  t.set(map, { autoAlpha: 1 }, 86);
  t.to(
    view,
    {
      scale: 0.2,
      x: () => ((from[0] - 50) / 100) * view.offsetWidth,
      y: () => ((from[1] - 50) / 100) * view.offsetHeight,
      duration: 5,
      ease: 'power2.inOut',
    },
    86,
  );
  t.to(view, { autoAlpha: 0, duration: 1.5 }, 90.5);
  t.fromTo(boat, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.5 }, 90.5);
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
        duration: 2,
        ease: 'power1.inOut',
      },
      92 + i * 2,
    );
    last = leg;
  });
  t.fromTo(
    one('cross'),
    { scale: 1 },
    { scale: 1.5, duration: 1, yoyo: true, repeat: 1, ease: 'power1.out' },
    97.5,
  );
};
