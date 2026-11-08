/** A feed without a dependency: RSS 2.0 is a few tags, and escaping is the one thing to get right. */
const escapeXml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

interface Channel {
  title: string;
  link: string;
  description: string;
}

interface Item {
  title: string;
  link: string;
  /** ISO date; noon, so no reader's time zone moves it to another day */
  date: string;
  description: string;
}

export function rssXml(channel: Channel, items: Item[]): string {
  const tag = (name: string, value: string) => `<${name}>${escapeXml(value)}</${name}>`;
  const entries = items.map((item) =>
    [
      '<item>',
      tag('title', item.title),
      tag('link', item.link),
      tag('guid', item.link),
      tag('pubDate', new Date(`${item.date}T12:00:00Z`).toUTCString()),
      tag('description', item.description),
      '</item>',
    ].join(''),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0"><channel>',
    tag('title', channel.title),
    tag('link', channel.link),
    tag('description', channel.description),
    tag('language', 'cs'),
    ...entries,
    '</channel></rss>',
  ].join('\n');
}

/** The first words of a Markdown text, for a description: no markup, cut at a word. */
export function excerpt(markdown: string, max = 160): string {
  const plain = markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_#>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= max) return plain;
  return `${plain.slice(0, plain.lastIndexOf(' ', max)).trimEnd()}…`;
}
