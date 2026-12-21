import { arcPoints, parsePath } from './cut-path';

/**
 * One A4 page of drawn paths as a PDF (ADR 0043): the printables for children on /ke-stazeni/ are
 * the site's own drawings in lines, so they are made at build time and never drift from it. Paths
 * only, no text: a font would have to travel with the file.
 */
export interface PdfPath {
  d: string;
  /** closed shapes are white unless told otherwise, so the nearer one covers the farther */
  open?: boolean;
  dashed?: boolean;
  evenodd?: boolean;
  /** pt on the paper */
  line?: number;
}

/** pt */
const A4 = { width: 595.28, height: 841.89 } as const;
const MARGIN = 28;
const n = (value: number) => String(Number(value.toFixed(2)));

/** the drawing's ruler: the box is fitted into the page, whole, in the middle */
export interface PdfPage {
  box: { x: number; y: number; width: number; height: number };
  landscape?: boolean;
  /** pt for one unit of the ruler, when the size on the paper matters (a thing to cut out) */
  scale?: number;
  paths: PdfPath[];
}

/** the path as PDF operators, in the page's own units */
function operators(d: string, X: (x: number) => number, Y: (y: number) => number): string {
  let [x, y, startX, startY] = [0, 0, 0, 0];
  const point = (px: number, py: number) => `${n(X(px))} ${n(Y(py))}`;
  return parsePath(d)
    .map(({ code, n: v }) => {
      if (code === 'Z') {
        [x, y] = [startX, startY];
        return 'h';
      }
      const [fromX, fromY] = [x, y];
      [x, y] = v.slice(-2) as [number, number];
      if (code === 'M') {
        [startX, startY] = [x, y];
        return `${point(x, y)} m`;
      }
      if (code === 'C') return `${point(v[0]!, v[1]!)} ${point(v[2]!, v[3]!)} ${point(x, y)} c`;
      if (code === 'Q') {
        // PDF knows only the cubic curve: the same one with two control points
        const [cx, cy] = [v[0]!, v[1]!];
        const third = (from: number, control: number) => from + ((control - from) * 2) / 3;
        return `${point(third(fromX, cx), third(fromY, cy))} ${point(third(x, cx), third(y, cy))} ${point(x, y)} c`;
      }
      if (code === 'A') {
        return arcPoints(fromX, fromY, v, 24)
          .map(([px, py]) => `${point(px, py)} l`)
          .join('\n');
      }
      return `${point(x, y)} l`;
    })
    .join('\n');
}

export function pdf({ box, landscape = false, scale, paths }: PdfPage): Uint8Array {
  const [width, height] = landscape ? [A4.height, A4.width] : [A4.width, A4.height];
  const fit =
    scale ?? Math.min((width - 2 * MARGIN) / box.width, (height - 2 * MARGIN) / box.height);
  const left = (width - box.width * fit) / 2;
  const top = (height - box.height * fit) / 2;
  const X = (x: number) => left + (x - box.x) * fit;
  // the page grows up from its bottom edge
  const Y = (y: number) => height - top - (y - box.y) * fit;
  const content = [
    '1 1 1 rg 0.15 0.15 0.15 RG 1 J 1 j',
    ...paths.map(({ d, open, dashed, evenodd, line = 0.9 }) =>
      [
        `${n(line)} w`,
        dashed ? '[5 4] 0 d' : '[] 0 d',
        operators(d, X, Y),
        open ? 'S' : evenodd ? 'B*' : 'B',
      ].join('\n'),
    ),
  ].join('\n');
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << >> /Contents 4 0 R >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let file = '%PDF-1.4\n';
  const offsets = objects.map((body, i) => {
    const offset = file.length;
    file += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xref = file.length;
  file += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets
    .map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`)
    .join('')}`;
  file += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  // ASCII throughout, so a character is a byte and the offsets hold
  return new TextEncoder().encode(file);
}
