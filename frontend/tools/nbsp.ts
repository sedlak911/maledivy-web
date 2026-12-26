/**
 * Czech typography pass for built HTML: one-letter prepositions and conjunctions (k, s, v, z, o,
 * u, i, a) never end a line, a number stays with its unit and its thousands group. Runs on text
 * nodes only (never inside tags, attributes, <script>, <style>, <pre>, <code>, <textarea>).
 */
const NBSP = '\u00a0';
const PREPOSITION = /(?<=^|[\s(„"‚'])([ksvzouiaKSVZOUIA]) +(?=\S)/g;
const UNIT =
  /(\d) +(?=(?:%|Kč|dní|dnů|den|let|rok[yů]?|km|m|cm|mm|h|hod|min|°C|tis\.?|kB|MB|px)(?!\p{L}))/gu;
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

/**
 * "e-mail" breaks at its hyphen, and Czech would have to write the hyphen again on the next line;
 * "Open-Meteo", a name, does the same.
 * The site's fonts have no non-breaking hyphen (U+2011 would come from another font), so an
 * invisible word joiner after the hyphen holds the word together. No element round the word: in a
 * grid or a flex box it would become an item of its own and fall out of its sentence. Not in a
 * <title>, which breaks no lines.
 */
const WORD_JOINER = '\u2060';
const HYPHENED = /(?<![\p{L}\p{N}-])(?:e-(?=mail)|open-(?=meteo))/giu;

export function nbspHtml(html: string): string {
  let title = false;
  return html
    .split(PROTECTED)
    .map((part, i) => {
      if (i % 2) {
        title = /^<title\b/i.test(part);
        return part;
      }
      const text = nbspText(part);
      return title ? text : text.replace(HYPHENED, `$&${WORD_JOINER}`);
    })
    .join('');
}
