/**
 * Today where the camp is, as YYYY-MM-DD. The one place that asks the clock: a build server's time
 * zone must not decide when a notice ends or a camp is over.
 */
export function pragueDay(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Prague' }).format(now);
}

/** Czech dates and sums, without Date: nothing here may shift with the build's time zone. */
const parts = (iso: string) => {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month, day };
};

export function formatDate(iso: string): string {
  const { year, month, day } = parts(iso);
  return `${day}. ${month}. ${year}`;
}

export function formatTermin(od?: string, do_?: string): string {
  if (!od || !do_) return 'Termín upřesníme';
  if (od === do_) return formatDate(od);
  const a = parts(od);
  const b = parts(do_);
  if (a.year !== b.year) return `${formatDate(od)} – ${formatDate(do_)}`;
  if (a.month !== b.month) return `${a.day}. ${a.month}. – ${formatDate(do_)}`;
  return `${a.day}.–${formatDate(do_)}`;
}

export function formatKc(castka: number): string {
  return `${String(castka).replace(/\B(?=(\d{3})+$)/g, ' ')} Kč`;
}

/** Czech plural for the seats left on the card's sticker */
export function formatMista(n: number): string {
  if (n === 1) return 'zbývá 1 místo';
  if (n >= 2 && n <= 4) return `zbývají ${n} místa`;
  return `zbývá ${n} míst`;
}

export function formatDny(n: number): string {
  if (n === 1) return '1 den';
  if (n >= 2 && n <= 4) return `${n} dny`;
  return `${n} dní`;
}

/** A sentence of cs.json with its places filled: `{rok}` takes `values.rok`. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (!(key in values)) throw new Error(`fill: no value for {${key}} in "${template}"`);
    return String(values[key]);
  });
}

/** a file's size as the documents give it (documents.json: "236 kB"), 1 kB = 1000 B */
export function formatVelikost(bytes: number): string {
  if (bytes < 999_500) return `${Math.max(1, Math.round(bytes / 1000))} kB`;
  return `${String(Math.round(bytes / 100_000) / 10).replace('.', ',')} MB`;
}

export function telHref(telefon: string): string {
  return `tel:+420${telefon.replace(/\s/g, '')}`;
}

export function formatFotky(n: number): string {
  if (n === 1) return '1 fotka';
  if (n >= 2 && n <= 4) return `${n} fotky`;
  return `${n} fotek`;
}
