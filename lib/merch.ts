import type { Product } from './types';

// ✏️  The five SIRAT merch items: names and descriptions in both languages, and prices.
//     Same names, words and prices as the website's Shop. Keyed by the product id in the database.
//     Order here is the order in the Shop and the rotating showcase.
export type MerchInfo = {
  id: string;
  name: [en: string, bm: string];
  description: [en: string, bm: string];
  price_cents: number;
};

export const MERCH: MerchInfo[] = [
  {
    id: '22222222-0000-0000-0000-000000000005',
    name: ['SIRAT Jacket', 'Jaket SIRAT'],
    description: [
      'Maroon zip jacket with the INKSPIRE emblem on the chest and the SIRAT moth on the back.',
      'Jaket zip maroon dengan lambang INKSPIRE di dada dan rama-rama SIRAT di belakang.',
    ],
    price_cents: 8990,
  },
  {
    id: '22222222-0000-0000-0000-000000000006',
    name: ['SIRAT Hand Mirror', 'Cermin Tangan SIRAT'],
    description: [
      'Antique brass hand mirror with the SIRAT moth on the frame.',
      'Cermin tangan tembaga antik dengan rama-rama SIRAT pada bingkainya.',
    ],
    price_cents: 2990,
  },
  {
    id: '22222222-0000-0000-0000-000000000002',
    name: ['SIRAT Diary', 'Diari SIRAT'],
    description: [
      'A diary to record the taboos and folklore passed down in your family.',
      'Diari untuk mencatat pantang larang dan cerita rakyat yang diwarisi dalam keluarga anda.',
    ],
    price_cents: 3990,
  },
  {
    id: '22222222-0000-0000-0000-000000000001',
    name: ['SIRAT Aromatherapy Candle', 'Lilin Aromaterapi SIRAT'],
    description: [
      'Aromatherapy candle in deep red glass with a gold lid.',
      'Lilin aromaterapi dalam gelas merah pekat berpenutup emas.',
    ],
    price_cents: 1490,
  },
  {
    id: '22222222-0000-0000-0000-000000000003',
    name: ['INKSPIRE Pen', 'INKSPIRE Pen'],
    description: [
      'Maroon and gold INKSPIRE pen in a coffin-shaped case.',
      'Pen INKSPIRE maroon dan emas, dalam kotak berbentuk keranda.',
    ],
    price_cents: 5990,
  },
];

const BY_ID = Object.fromEntries(MERCH.map((m) => [m.id, m]));

export function merchInfo(id: string): MerchInfo | undefined {
  return BY_ID[id];
}

/** Product with the name, description and price above, in the chosen language (0 = EN, 1 = BM). */
export function localize<P extends Pick<Product, 'id' | 'name' | 'description' | 'price_cents'>>(p: P, k: 0 | 1): P {
  const m = BY_ID[p.id];
  if (!m) return p;
  return { ...p, name: m.name[k], description: m.description[k], price_cents: m.price_cents };
}

/** Sort products into the order of MERCH; anything else goes after. */
export function merchOrder(a: Pick<Product, 'id'>, b: Pick<Product, 'id'>) {
  const ia = MERCH.findIndex((m) => m.id === a.id);
  const ib = MERCH.findIndex((m) => m.id === b.id);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
}
