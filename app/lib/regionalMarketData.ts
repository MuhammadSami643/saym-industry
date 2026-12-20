import type { RegionalMarketConfig } from '../components/RegionalPrivateLabelTemplate';
import { REGIONAL_MARKETS_PART_1 } from './regionalDataPart1';
import { REGIONAL_MARKETS_PART_2 } from './regionalDataPart2';

export const REGIONAL_MARKETS: Record<string, RegionalMarketConfig> = {
  ...REGIONAL_MARKETS_PART_1,
  ...REGIONAL_MARKETS_PART_2,
};

export function getMarketBySlug(slug: string): RegionalMarketConfig | undefined {
  return Object.values(REGIONAL_MARKETS).find((m) => m.slug === slug);
}

export function getAllMarketSlugs(): string[] {
  return Object.values(REGIONAL_MARKETS).map((m) => m.slug);
}
