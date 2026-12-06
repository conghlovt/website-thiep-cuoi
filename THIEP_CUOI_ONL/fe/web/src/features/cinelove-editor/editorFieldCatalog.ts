export const EXTENDED_COUPLE_FIELDS = [
  ['brideShortName', 'Tên ngắn cô dâu'], ['groomShortName', 'Tên ngắn chú rể'],
  ['brideFatherName', 'Bố cô dâu'], ['brideMotherName', 'Mẹ cô dâu'],
  ['groomFatherName', 'Bố chú rể'], ['groomMotherName', 'Mẹ chú rể'],
  ['invitationText', 'Lời mời'], ['loveStory', 'Câu chuyện tình yêu'],
] as const;

/** Only an explicit role printed in the source establishes bride/groom identity. */
export function sourceNameRole(text: string): { field: 'brideName' | 'groomName'; name: string; prefix: string } | null {
  const match = text.match(/^(\s*(cô\s*dâu|chú\s*rể|bride|groom)[ \t\u00a0]*(?:[:/|–—-]\s*|\r?\n\s*))([\p{L}\p{M}][\p{L}\p{M} .'-]{1,149})\s*$/iu);
  if (!match) return null;
  return { field: /cô\s*dâu|bride/iu.test(match[2]) ? 'brideName' : 'groomName', name: match[3].trim(), prefix: match[1] };
}
