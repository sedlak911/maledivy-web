import { parse } from 'yaml';

/** A Markdown file's front matter, read as the YAML it is (quoted or not), and its body. */
export function frontMatter(source: string): { data: Record<string, unknown>; body: string } {
  const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error('no front matter');
  return { data: (parse(match[1]!) ?? {}) as Record<string, unknown>, body: match[2]! };
}
