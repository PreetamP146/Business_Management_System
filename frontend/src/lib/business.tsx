import { Egg, Fish, Tractor, Wheat, Sprout } from 'lucide-react';
import type { ReactNode } from 'react';

export interface BizMeta { icon: (size?: number) => ReactNode; accent: string; blurb: string }

export const bizMeta: Record<string, BizMeta> = {
  fish_farm: { icon: (s = 20) => <Fish size={s} />, accent: '#2b7a8c', blurb: 'Fresh-water fish farming — rohu, catla and fingerlings.' },
  chicken_farm: { icon: (s = 20) => <Egg size={s} />, accent: '#c9822b', blurb: 'Broiler and layer poultry, supplying eggs and meat.' },
  rice_mill: { icon: (s = 20) => <Wheat size={s} />, accent: '#8a6d2f', blurb: 'Paddy milled into premium rice, with by-products.' },
  tractors: { icon: (s = 20) => <Tractor size={s} />, accent: '#a4472f', blurb: 'Tractor sales, rentals, spares and service.' },
};

export const metaFor = (kind: string): BizMeta =>
  bizMeta[kind] ?? { icon: (s = 20) => <Sprout size={s} />, accent: '#1f7a5c', blurb: '' };
