export interface SourceTransition {
  effectType?: string;
  effectDuration?: number;
  effectDelay?: number;
  effectEasing?: string;
  effectEnabled?: boolean;
}

export interface SourceContinuousAnimation {
  type: string;
  duration?: number;
  delay?: number;
}

export interface SourceNode {
  type: { resolvedName: string };
  props: Record<string, unknown> & {
    transition?: SourceTransition;
    continuousAnimation?: SourceContinuousAnimation;
  };
  parent?: string;
  nodes: string[];
  linkedNodes: Record<string, string>;
  hidden: boolean;
}

export interface SourceOpeningConfiguration {
  type?: string;
  id?: string;
  duration?: number;
  [key: string]: unknown;
}

export interface SourceTemplate {
  schemaVersion: 1;
  slug: string;
  rootId: string;
  canvas: Record<string, unknown>;
  metadata: Record<string, unknown> & { openingEffect?: SourceOpeningConfiguration | null };
  nodes: Record<string, SourceNode>;
  assets: string[];
  media: Record<string, string>;
  fonts?: { family: string; url: string; weight: string; style: string; unicodeRange?: string }[];
  provenance: { sourceSha256: string; supplementMatches: boolean; [key: string]: unknown };
}
