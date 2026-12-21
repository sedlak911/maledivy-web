import { disc } from './cut-path';
import { CAMP_FRAME, CAMP_MAP } from './maps';
import type { PdfPage, PdfPath } from './pdf';

/**
 * What children can print (ADR 0043): the campsite's map to colour in and a paper tent to cut out
 * and glue. The tent is a net in millimetres: floor, two sides of the roof, the front with its door
 * and the back, and the tabs to glue.
 */
const MM = 72 / 25.4;

const RIDGE = 92;
const SIDE = 58;
const FLOOR = 62;
const TALL = Math.sqrt(SIDE ** 2 - (FLOOR / 2) ** 2);
const TAB = 9;

/** the floor in the middle of the net, its front to the left */
const [x0, x1] = [TALL + 6, TALL + 6 + RIDGE];
const [y0, y1, y2, y3] = [TAB, TAB + SIDE, TAB + SIDE + FLOOR, TAB + 2 * SIDE + FLOOR];
const middle = (y1 + y2) / 2;

const outline = [
  `M${x0 + 4} 0H${x1 - 4}L${x1} ${y0}V${y1}L${x1 + TALL} ${middle}L${x1} ${y2}V${y3}H${x0}V${y2}L${x0 - TALL} ${middle}L${x0} ${y1}V${y0}Z`,
];
/** along the two slopes of the front and of the back */
const tab = (ax: number, ay: number, bx: number, by: number) => {
  const long = Math.hypot(bx - ax, by - ay);
  const [ux, uy] = [(bx - ax) / long, (by - ay) / long];
  const [nx, ny] = [uy * TAB * 0.8, -ux * TAB * 0.8];
  const inset = 7;
  return `M${ax} ${ay}L${ax + ux * inset + nx} ${ay + uy * inset + ny}L${bx - ux * inset + nx} ${by - uy * inset + ny}L${bx} ${by}`;
};

const TENT: PdfPage = {
  box: { x: x0 - TALL - 8, y: -2, width: RIDGE + 2 * TALL + 16, height: y3 + 4 },
  scale: MM,
  paths: [
    { d: tab(x0 - TALL, middle, x0, y1), open: true, line: 1.1 },
    { d: tab(x0, y2, x0 - TALL, middle), open: true, line: 1.1 },
    { d: tab(x1, y1, x1 + TALL, middle), open: true, line: 1.1 },
    { d: tab(x1 + TALL, middle, x1, y2), open: true, line: 1.1 },
    { d: outline[0]!, line: 1.1 },
    // folds
    {
      d: `M${x0} ${y0}H${x1}M${x0} ${y1}H${x1}M${x0} ${y2}H${x1}M${x0} ${y1}V${y2}M${x1} ${y1}V${y2}`,
      open: true,
      dashed: true,
      line: 0.7,
    },
    {
      d: `M${x0 - TALL} ${middle}L${x0} ${y1}M${x0 - TALL} ${middle}L${x0} ${y2}`,
      open: true,
      dashed: true,
      line: 0.7,
    },
    {
      d: `M${x1 + TALL} ${middle}L${x1} ${y1}M${x1 + TALL} ${middle}L${x1} ${y2}`,
      open: true,
      dashed: true,
      line: 0.7,
    },
    // the door, the seams of the canvas and the boards of the base, all to colour in
    {
      d: `M${x0 - 9} ${middle - 13}L${x0 - TALL + 9} ${middle}L${x0 - 9} ${middle + 13}Z`,
      line: 0.7,
    },
    { d: `M${x0 - 9} ${middle}H${x0 - TALL + 9}`, open: true, line: 0.7 },
    { d: `M${x0} ${y1 - 9}H${x1}M${x0} ${y2 + 9}H${x1}`, open: true, line: 0.7 },
    { d: `M${x0 - 9} ${y1 + 5}V${y2 - 5}M${x1 + 9} ${y1 + 5}V${y2 - 5}`, open: true, line: 0.7 },
    {
      d: `M${x0 + 30} ${y0 + 4}V${y1 - 9}M${x0 + 62} ${y0 + 4}V${y1 - 9}M${x0 + 30} ${y2 + 9}V${y3 - 4}M${x0 + 62} ${y2 + 9}V${y3 - 4}`,
      open: true,
      line: 0.5,
    },
  ],
};

const MAP: PdfPage = {
  box: CAMP_FRAME,
  landscape: true,
  paths: [
    // each tree and tent by itself, so the nearer one hides the lines of the one behind
    ...[CAMP_MAP.back, CAMP_MAP.train, CAMP_MAP.land, CAMP_MAP.things]
      .flat()
      .flatMap(({ d, evenodd }): PdfPath[] =>
        evenodd
          ? [{ d, evenodd, line: 0.7 }]
          : d.split(/(?=M)/).map((one) => ({ d: one, line: 0.7 })),
      ),
    { d: disc(1090, -36, 34), line: 0.7 },
  ],
};

export const PRINTABLES = { omalovanka: MAP, stan: TENT } as const satisfies Record<
  string,
  PdfPage
>;
export type Printable = keyof typeof PRINTABLES;
