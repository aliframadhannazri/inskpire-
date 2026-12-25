import type { ImageSourcePropType } from 'react-native';
import type { Product } from './types';

// Merch photos bundled with the app (from the Merch InkSpire designs), keyed by product id.
// A photo uploaded in Admin > Products always takes priority over these.
const BUNDLED: Record<string, ImageSourcePropType> = {
  '22222222-0000-0000-0000-000000000001': require('../assets/showcase/candle.jpg'),
  '22222222-0000-0000-0000-000000000002': require('../assets/showcase/diary.jpg'),
  '22222222-0000-0000-0000-000000000003': require('../assets/showcase/pen.jpg'),
  '22222222-0000-0000-0000-000000000004': require('../assets/showcase/pin.jpg'),
  '22222222-0000-0000-0000-000000000005': require('../assets/showcase/jacket.jpg'),
  '22222222-0000-0000-0000-000000000006': require('../assets/showcase/mirror.jpg'),
};

export function productImage(p: Pick<Product, 'id' | 'image_url'>): ImageSourcePropType | null {
  if (p.image_url) return { uri: p.image_url };
  return BUNDLED[p.id] ?? null;
}
