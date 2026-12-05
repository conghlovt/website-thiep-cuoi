export function accountPlanLabel(tier: string) {
  return ({ FREE: 'Miễn phí', BASIC: 'Cơ bản', PREMIUM: 'Cao cấp' } as Record<string, string>)[tier.toUpperCase()] || tier;
}
