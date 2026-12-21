/**
 * Czech typography pass for built HTML: one-letter prepositions and conjunctions (k, s, v, z, o,
 * u, i, a) never end a line, a number stays with its unit and its thousands group. Runs on text
 * nodes only (never inside tags, attributes, <script>, <style>, <pre>, <code>, <textarea>).
 */
const NBSP = '\u00a0';
const PREPOSITION = /(?<=^|[\s(„"‚'])([ksvzouiaKSVZOUIA]) +(?=\S)/g;
const UNIT =
  /(\d) +(?=(?:%|Kč|dní|dnů|den|let|rok[yů]?|km|m|cm|mm|h|hod|min|°C|tis\.?)(?!\p{L}))/gu;
const THOUSANDS = /(\d) +(?=\d{3}(?!\d))/g;
/** a postcode and its town: "602 00 Brno" */
const POSTCODE = /(?<!\d)(\d{3}) +(\d{2}) +(?=\p{Lu})/gu;
/** a word that announces a number keeps it: "z roku 2026", "str. 12", "č. 4", "tel. 777" */
/** a date in Czech has spaces in it, and half of it on the next line is no date: "8. 11. 2026" */
const DATE = /(?<=(?<!\d)\d{1,2}\.) +(?=\d)/g;
const ANNOUNCER = /(?<=^|\s)((?:roku|rok|let|léta|str\.|č\.|tel\.|kap\.|s\.)) +(?=\d)/g;

export function nbspText(text: string): string {
  return text
    .replace(THOUSANDS, `$1${NBSP}`)
    .replace(POSTCODE, `$1${NBSP}$2${NBSP}`)
    .replace(UNIT, `$1${NBSP}`)
    .replace(DATE, NBSP)
    .replace(ANNOUNCER, `$1${NBSP}`)
    .replace(PREPOSITION, `$1${NBSP}`);
}

const PROTECTED =
  /(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<pre\b[\s\S]*?<\/pre>|<code\b[\s\S]*?<\/code>|<textarea\b[\s\S]*?<\/textarea>|<!--[\s\S]*?-->|<(?:[^>"']|"[^"]*"|'[^']*')*>)/i;

export function nbspHtml(html: string): string {
  return html
    .split(PROTECTED)
    .map((part, i) => (i % 2 ? part : nbspText(part)))
    .join('');
}
