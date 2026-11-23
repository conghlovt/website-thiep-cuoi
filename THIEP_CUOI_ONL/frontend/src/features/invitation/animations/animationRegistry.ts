/**
 * Wedding Invitation Animation Registry (Per-Template Animation System)
 * Lưu trữ và cung cấp cấu hình chuyển động nguyên bản của từng mẫu thiệp cưới CineLove.
 */

import catalogData from './templateAnimationCatalog.json';
import { normalizeTemplateSlug } from './transitionKey';

export interface AnimationElementConfig {
  id: string;
  targetNodeId: string;
  type: string;
  duration: number; // giây (e.g. 1.3 hoặc 1.6)
  delay: number; // giây (e.g. 0 hoặc 0.2)
  easing: string; // e.g. "ease-out"
  once: boolean;
}

export interface TemplateAnimationConfig {
  templateId: string;
  totalAnimations: number;
  typesDistribution: Record<string, number>;
  elements: Record<string, AnimationElementConfig>;
  continuousKeyframes?: string[];
}

const typedCatalog = catalogData as unknown as Record<string, TemplateAnimationConfig>;

/**
 * Chuẩn hóa template slug thành key chuẩn trong catalog (ví dụ: 'thiep-cuoi-38')
 */
export { normalizeTemplateSlug, parseTransitionKey } from './transitionKey';

/**
 * Lấy cấu hình animation đầy đủ của một mẫu thiệp
 */
export function getTemplateAnimationConfig(templateSlug: string): TemplateAnimationConfig | null {
  const normalized = normalizeTemplateSlug(templateSlug);
  return typedCatalog[normalized] || typedCatalog[templateSlug] || null;
}

/**
 * Lấy danh sách tất cả các template ID đã có cấu hình trong catalog
 */
export function getAllConfiguredTemplateIds(): string[] {
  return Object.keys(typedCatalog);
}
