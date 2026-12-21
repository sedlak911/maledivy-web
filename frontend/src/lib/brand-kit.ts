/**
 * The kit for the media under the documents on /ke-stazeni/ (plan 6A, decision 4): the files in
 * public/brand the page offers, which tools/generate-brand.ts draws (the SVG too: the flat logo of
 * tools/generate-logo.ts cropped to the ink, as the PNG is), and the sizes it draws them at. One
 * list, so the page offers exactly what the generator writes.
 */
import type { PaperColor } from '../components/materials/types';

export interface BrandFile {
  /** its words in cs.json → brandKit */
  id: 'logoSvg' | 'logoPng' | 'profil' | 'uvod';
  /** in public/brand */
  file: string;
  /** the name the visitor's computer saves it under */
  download: string;
}

export const BRAND_FILES: readonly BrandFile[] = [
  { id: 'logoSvg', file: 'logo-download.svg', download: 'dt-maledivy-logo.svg' },
  { id: 'logoPng', file: 'logo-1024.png', download: 'dt-maledivy-logo-1024.png' },
  { id: 'profil', file: 'profil-1080.png', download: 'dt-maledivy-profil-1080.png' },
  {
    id: 'uvod',
    file: 'uvod-facebook-1640x624.png',
    download: 'dt-maledivy-uvod-facebook-1640x624.png',
  },
];

/**
 * The core of the palette, the papers DESIGN.md § Colors names ("jádro je cream + sand + …"):
 * the page shows each as a swatch with its token's name and hex.
 */
export const BRAND_PALETTE = [
  'cream',
  'sand',
  'sky',
  'deep',
  'coral',
  'sun',
  'wine',
] as const satisfies readonly PaperColor[];

/** px: the logo is as wide as its name says and as tall as its ink and margin make it */
export const BRAND_SIZES = {
  logo: { width: 1024 },
  profil: { width: 1080, height: 1080 },
  uvod: { width: 1640, height: 624 },
} as const;
