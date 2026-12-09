import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import type { Product } from './types';

export type CartLine = {
  key: string;
  product_id: string;
  name: string;
  image_url: string | null;
  variant: string | null;
  unit_price_cents: number;
  quantity: number;
};

type CartState = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (p: Product, variant: string | null, qty: number) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartState | null>(null);
const STORAGE_KEY = 'inkspire.cart.v1';

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => raw && setLines(JSON.parse(raw)));
  }, []);
  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines]);

  const value = useMemo<CartState>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + l.quantity * l.unit_price_cents, 0),
      add: (p, variant, qty) =>
        setLines((prev) => {
          const key = `${p.id}:${variant ?? ''}`;
          const existing = prev.find((l) => l.key === key);
          if (existing) return prev.map((l) => (l.key === key ? { ...l, quantity: l.quantity + qty } : l));
          return [
            ...prev,
            {
              key,
              product_id: p.id,
              name: p.name,
              image_url: p.image_url,
              variant,
              unit_price_cents: p.price_cents,
              quantity: qty,
            },
          ];
        }),
      setQty: (key, qty) =>
        setLines((prev) =>
          qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, quantity: qty } : l)),
        ),
      clear: () => setLines([]),
    }),
    [lines],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const c = useContext(CartContext);
  if (!c) throw new Error('useCart must be used inside CartProvider');
  return c;
}
