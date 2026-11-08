/** Is the laboratory on? Lives apart from the lab registry, so pages do not depend on the lab. */
export function isLabEnabled(flag: string | undefined): boolean {
  return flag !== undefined && flag !== '' && flag !== '0' && flag.toLowerCase() !== 'false';
}
