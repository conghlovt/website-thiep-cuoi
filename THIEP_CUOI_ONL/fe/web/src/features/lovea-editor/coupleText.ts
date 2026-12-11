/** Keep separators and line breaks from the source invitation. */
export function splitCoupleText(value: string): string[] {
  return value.split(/(\s*(?:&|\+)\s*|\s+-\s+|\s*\n+\s*)/).filter((part, index, all) => part !== '' || (index !== 0 && index !== all.length - 1));
}
