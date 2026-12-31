/**
 * Very large letters start a little inside their box, how much depends on the letter. This class puts a heading's first
 * letter in line with the text around it.
 */
export function flush(text: string): string {
  if (/^[BDEFHIKLMNPRU]/.test(text)) return "-ml-[0.09em]";
  if (/^[CGOQS]/.test(text)) return "-ml-[0.06em]";
  return "-ml-[0.02em]";
}
