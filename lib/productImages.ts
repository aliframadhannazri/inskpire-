import type { ImageSourcePropType } from 'react-native';
import type { Product } from './types';

// Merch photos bundled with the app (from the Merch InkSpire designs), keyed by product id.
// A photo uploaded in Admin > Products always takes priority over these.
const BUNDLED: Record<string, ImageSourcePropType> = {
  '22222222-0000-0000-0000-000000000001': require('../assets/merch/candle.jpg'),
  '22222222-0000-0000-0000-000000000002': require('../assets/merch/journal.jpg'),
  '22222222-0000-0000-0000-000000000003': require('../assets/merch/pen.jpg'),
  '22222222-0000-0000-0000-000000000004': require('../assets/merch/pin.jpg'),
  '22222222-0000-0000-0000-000000000005': require('../assets/merch/hoodie.jpg'),
  '22222222-0000-0000-0000-000000000006': require('../assets/merch/mirror.jpg'),
};

export function productImage(p: Pick<Product, 'id' | 'image_url'>): ImageSourcePropType | null {
  if (p.image_url) return { uri: p.image_url };
  return BUNDLED[p.id] ?? null;
}
