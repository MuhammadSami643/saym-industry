import type { CapabilityPageConfig } from '../components/CapabilityLandingTemplate';
import { CAPABILITY_TECHNIQUES } from './capabilityPagesTechniques';
import { CAPABILITY_FIGHT_GEAR } from './capabilityPagesFightGear';

export const ALL_CAPABILITY_PAGES: CapabilityPageConfig[] = [
  ...CAPABILITY_TECHNIQUES,
  ...CAPABILITY_FIGHT_GEAR,
];

export function getCapabilityPageBySlug(slug: string): CapabilityPageConfig | undefined {
  return ALL_CAPABILITY_PAGES.find((p) => p.slug === slug);
}

export function getCapabilityPageSlugs(): string[] {
  return ALL_CAPABILITY_PAGES.map((p) => p.slug);
}
