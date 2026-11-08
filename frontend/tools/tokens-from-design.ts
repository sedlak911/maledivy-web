/**
 * Generates src/styles/tokens.generated.css from the YAML front matter of ../DESIGN.md
 * (google-labs design.md format) plus the fluid font-size table in its Typography section.
 * Fails loudly instead of falling back: a dangling reference, a role without a fluid row or a
 * text/paper pair under 7:1 all abort the build.
 *
 * Usage: tsx tools/tokens-from-design.ts ../DESIGN.md src/styles/tokens.generated.css
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import { contrastRatio } from './lib/contrast';

export interface Typography {
  fontFamily: string;
  fontSize: string;
  fontWeight?: number;
  lineHeight?: number | string;
  letterSpacing?: string;
}

export interface DesignTokens {
  name: string;
  colors: Record<string, string>;
  typography: Record<string, Typography>;
  rounded: Record<string, string>;
  spacing: Record<string, string>;
  components: Record<string, Record<string, string>>;
  /** role → clamp() from the "Fluidní škála" table; several roles may share one row */
  fluid: Record<string, string>;
}

export class ContrastError extends Error {}

/** Text/paper pairs (semantic colour names) that must stay ≥ 7:1 before texture. */
export const REQUIRED_CONTRAST_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['text', 'surface'],
  ['text', 'surface-alt'],
  ['text-muted', 'surface'],
  ['heading', 'surface'],
  ['heading', 'surface-alt'],
  ['link', 'surface'],
  ['on-cta', 'cta'],
  ['on-dark', 'paper-deep'],
  ['danger', 'surface'],
  ['danger', 'surface-alt'],
];
export const MIN_TEXT_CONTRAST = 7;

const REF = /^\{([a-z]+)\.([\w-]+)\}$/;

export function parseDesignMd(md: string): DesignTokens {
  const fm = md.match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) throw new Error('DESIGN.md has no YAML front matter');
  const data = parseYaml(fm[1]) as Partial<DesignTokens>;

  const fluid: Record<string, string> = {};
  const typographySection = md.split(/^## Typography\s*$/m)[1]?.split(/^## /m)[0];
  if (!typographySection) throw new Error('DESIGN.md has no "## Typography" section');
  for (const row of typographySection.matchAll(
    /^\|\s*([^|]+?)\s*\|\s*`?(clamp\([^`|]+\))`?\s*\|/gm,
  )) {
    for (const role of row[1].split('/')) fluid[role.replace(/`/g, '').trim()] = row[2].trim();
  }

  return {
    name: data.name ?? 'design',
    colors: data.colors ?? {},
    typography: data.typography ?? {},
    rounded: data.rounded ?? {},
    spacing: data.spacing ?? {},
    components: data.components ?? {},
    fluid,
  };
}

export function resolveRef(tokens: DesignTokens, value: string): string {
  let current = value;
  for (let i = 0; i < 10; i++) {
    const m = current.match(REF);
    if (!m) return current;
    const group = tokens[m[1] as keyof DesignTokens] as Record<string, unknown> | undefined;
    const next = group?.[m[2]];
    if (typeof next !== 'string') throw new Error(`Unresolvable token reference ${value}`);
    current = next;
  }
  throw new Error(`Reference chain too deep: ${value}`);
}

/** CSS custom property name for a colour token. Primitives keep their name, semantics get color-. */
function colorVar(name: string, value: string): string {
  const primitive = name.startsWith('paper-') || name === 'ink' || name.startsWith('ink-');
  return primitive && !REF.test(value) ? `--${name}` : `--color-${name}`;
}

function fontGroup(role: string): string {
  if (role.startsWith('display')) return 'display';
  if (role.startsWith('body')) return 'body';
  if (role === 'theme-word') return 'theme';
  return role;
}

function checkColours(tokens: DesignTokens): void {
  for (const [name, value] of Object.entries(tokens.colors)) {
    const m = value.match(REF);
    if (m && m[1] !== 'colors') {
      throw new Error(`Colour token "${name}" may only reference colors.*, got ${value}`);
    }
    resolveRef(tokens, value); // throws on a dangling reference
  }
}

function checkContrast(tokens: DesignTokens): void {
  for (const [fg, bg] of REQUIRED_CONTRAST_PAIRS) {
    const a = tokens.colors[fg];
    const b = tokens.colors[bg];
    if (!a || !b) throw new ContrastError(`Missing colour token for contrast pair ${fg}/${bg}`);
    const ratio = contrastRatio(resolveRef(tokens, a), resolveRef(tokens, b));
    if (ratio < MIN_TEXT_CONTRAST) {
      throw new ContrastError(
        `${fg} on ${bg} is ${ratio.toFixed(2)}:1, below ${MIN_TEXT_CONTRAST}:1 (DESIGN.md § Colors)`,
      );
    }
  }
}

export function renderCss(tokens: DesignTokens): string {
  checkColours(tokens);
  checkContrast(tokens);
  const lines: string[] = [];
  const push = (s: string) => lines.push(`  ${s}`);

  push('/* colours */');
  for (const [name, value] of Object.entries(tokens.colors)) {
    const m = value.match(REF);
    const css = m ? `var(${colorVar(m[2], tokens.colors[m[2]])})` : value;
    push(`${colorVar(name, value)}: ${css};`);
  }

  push('');
  push('/* type: families per role group */');
  const families = new Map<string, string>();
  for (const [role, t] of Object.entries(tokens.typography)) {
    const group = fontGroup(role);
    const prev = families.get(group);
    if (prev && prev !== t.fontFamily) {
      throw new Error(`Font group "${group}" mixes ${prev} and ${t.fontFamily}`);
    }
    families.set(group, t.fontFamily);
  }
  for (const [group, family] of families) push(`--font-${group}: "${family}";`);

  push('');
  push('/* type: fluid sizes from the Typography table, weights, leading, tracking */');
  for (const [role, t] of Object.entries(tokens.typography)) {
    const fluid = tokens.fluid[role];
    if (!fluid) {
      throw new Error(
        `Typography role "${role}" has no fluid clamp() row in DESIGN.md § Typography (desktop value ${t.fontSize})`,
      );
    }
    const sizeVar = role.startsWith('display-') ? `--${role}` : `--text-${role}`;
    push(`${sizeVar}: ${fluid};`);
    if (t.fontWeight !== undefined) push(`--font-weight-${role}: ${t.fontWeight};`);
    if (t.lineHeight !== undefined) push(`--leading-${role}: ${t.lineHeight};`);
    if (t.letterSpacing !== undefined) push(`--tracking-${role}: ${t.letterSpacing};`);
  }

  push('');
  push('/* shape */');
  for (const [name, value] of Object.entries(tokens.rounded)) push(`--rounded-${name}: ${value};`);

  push('');
  push('/* spacing */');
  for (const [name, value] of Object.entries(tokens.spacing)) push(`--space-${name}: ${value};`);

  return [
    `/* generated from DESIGN.md (${tokens.name}) by tools/tokens-from-design.ts — do not edit */`,
    '@layer tokens {',
    '  :root {',
    ...lines.map((l) => (l.trim() ? `  ${l}` : '')),
    '  }',
    '}',
    '',
  ].join('\n');
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const [, , input, output] = process.argv;
  if (!input || !output) {
    console.error('usage: tokens-from-design <DESIGN.md> <out.css>');
    process.exit(2);
  }
  const css = renderCss(parseDesignMd(readFileSync(input, 'utf8')));
  writeFileSync(output, css);
  console.log(`wrote ${output} (${css.split('\n').length} lines)`);
}
