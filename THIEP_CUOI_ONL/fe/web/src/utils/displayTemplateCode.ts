/** Presentation only: persisted template ids/codes and API paths remain stable. */
export function displayTemplateCode(value?: string | null): string {
  return (value || '').replace(/^cl(?=[\s_-]?\d)/i, 'L');
}
