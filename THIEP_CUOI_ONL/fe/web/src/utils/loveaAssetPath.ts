/** Compatibility for asset URLs saved before the CL → L folder rename. Never change template identities. */
export function canonicalLoveaAssetPath(value: string): string {
  return value.replace(/(\/images\/(?:covers\/v5|entry-covers|repairs)\/)(CL|cl)(?=\d+(?:\/|$|[?#]))/g,
    (_match, prefix: string, token: string) => prefix + (token === 'CL' ? 'L' : 'l'));
}
