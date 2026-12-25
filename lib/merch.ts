import type { Product } from './types';

// ✏️  The five SIRAT merch items: names and descriptions in both languages, and prices.
//     Same names, words and prices as the website's Koleksi (showcase/src/data/content.ts). Keyed by the product id in the database.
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
    name: ["The SIRAT Embroidered Zip Jacket", "Jaket Zip SIRAT"],
    description: [
      "A relaxed-fit deep burgundy zip jacket finished with intricate antique-gold moth embroidery on the chest, understated enough for everyday wear, unmistakable after dark.",
      "Jaket potongan santai rona maroon pekat dengan sulaman halus lambang rama-rama SIRAT di dada, selesa dipakai sepanjang hari, penuh karakter apabila melangkah di malam hari.",
    ],
    price_cents: 8990,
  },
  {
    id: '22222222-0000-0000-0000-000000000006',
    name: ["The SIRAT Keepsake Hand Mirror", "Cermin Tangan SIRAT"],
    description: [
      "A vintage-inspired pocket hand mirror echoing old-world superstitions surrounding reflections after dusk, a tactile collector’s piece blending folklore with everyday ritual.",
      "Cermin tangan berbingkai klasik yang mengimbau kepercayaan lama tentang pantang larang cermin di waktu malam, objek koleksi penuh simbolik buat peminat seni dan warisan.",
    ],
    price_cents: 2990,
  },
  {
    id: '22222222-0000-0000-0000-000000000002',
    name: ["The SIRAT Journal", "Diari SIRAT"],
    description: [
      "A clothbound hardcover journal stamped with our antique gold moth emblem, crafted to hold the quiet confessions, midnight thoughts, and unspoken superstitions you only dare trust to paper.",
      "Catatan peribadi berkulit keras dengan kemasan kerajang emas rama-rama. Dicipta untuk menyimpan rahsia, mimpi, dan pantang larang yang hanya berani anda luahkan di atas kertas.",
    ],
    price_cents: 3990,
  },
  {
    id: '22222222-0000-0000-0000-000000000001',
    name: ["The SIRAT Scented Candle", "Lilin Aromaterapi SIRAT"],
    description: [
      "A warm, grounding blend of sandalwood, subtle incense, and midnight spice designed to evoke the quiet stillness of an ancestral home as you read by candlelight.",
      "Aroma hangat kayu cendana, kemenyan halus, dan rempah malam yang membangkitkan suasana rumah lama, menemani saat anda menyelak setiap halaman SIRAT dalam cahaya temaram.",
    ],
    price_cents: 1490,
  },
  {
    id: '22222222-0000-0000-0000-000000000003',
    name: ["The INKSPIRE Signature Pen", "Pena Dakwat INKSPIRE"],
    description: [
      "A weighted matte-burgundy metal pen with a fine-flowing nib, honoring the craft of storytelling and editorial inquiry behind every INKSPIRE publication.",
      "Pena logam maroon dengan mata dakwat halus yang meluncur lancar, simbol seni penulisan dan penceritaan di sebalik setiap naskhah terbitan INKSPIRE.",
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
