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
