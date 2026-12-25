export type Profile = { id: string; full_name: string | null; phone: string | null; is_admin: boolean };

export type StoreSettings = {
  delivery_enabled: boolean;
  delivery_fee_cents: number;
  pickup_enabled: boolean;
  pickup_location: string;
  submission_min_words: number;
  submission_max_words: number;
};

export type Issue = {
  id: string;
  issue_number: number;
  title: string;
  description: string;
  cover_url: string | null;
  digital_price_cents: number;
  preview_pages: number;
  digital_release_date: string | null;
  published: boolean;
};

export type Product = {
  id: string;
  kind: 'hardcopy' | 'merch';
  name: string;
  description: string;
  price_cents: number;
  image_url: string | null;
  variants: string[];
  stock: number;
  issue_id: string | null;
  includes_digital: boolean;
  featured: boolean;
  active: boolean;
};

export type OrderStatus =
  | 'pending_payment' | 'paid' | 'packed' | 'shipped' | 'ready_for_pickup' | 'delivered' | 'cancelled';

export type Order = {
  id: string;
  order_no: number;
  user_id: string;
  status: OrderStatus;
  fulfilment: 'delivery' | 'pickup';
  contact_name: string;
  contact_phone: string;
  address: string | null;
  subtotal_cents: number;
  delivery_fee_cents: number;
  total_cents: number;
  created_at: string;
  order_items?: OrderItem[];
};

export type OrderItem = {
  id: string;
  product_name: string;
  variant: string | null;
  quantity: number;
  unit_price_cents: number;
};

export type Theme = { id: string; title: string; description: string; deadline: string | null; active: boolean };

export type SubmissionStatus =
  | 'received' | 'in_review' | 'shortlisted' | 'selected' | 'not_selected' | 'withdrawn';

export type Submission = {
  id: string;
  user_id: string;
  theme_id: string | null;
  title: string;
  body: string;
  photo_path: string | null;
  credit_as: 'full_name' | 'pen_name' | 'anonymous';
  pen_name: string | null;
  status: SubmissionStatus;
  message_to_writer: string | null;
  selected_for_issue: number | null;
  created_at: string;
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: 'Awaiting payment',
  paid: 'Paid',
  packed: 'Packed',
  shipped: 'Shipped',
  ready_for_pickup: 'Ready for pickup',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const SUBMISSION_STATUS_LABEL: Record<SubmissionStatus, string> = {
  received: 'Received',
  in_review: 'In review',
  shortlisted: 'Shortlisted',
  selected: 'Selected',
  not_selected: 'Not selected this time',
  withdrawn: 'Withdrawn',
};

export const SUBMISSION_STATUS_LABEL_MS: Record<SubmissionStatus, string> = {
  received: 'Diterima',
  in_review: 'Dalam semakan',
  shortlisted: 'Disenarai pendek',
  selected: 'Terpilih',
  not_selected: 'Tidak terpilih kali ini',
  withdrawn: 'Ditarik balik',
};

export function statusTone(s: OrderStatus) {
  if (s === 'pending_payment') return 'warn' as const;
  if (s === 'cancelled') return 'bad' as const;
  return 'good' as const;
}

/** 'Next issue theme: "A Turning Point"' → 'A Turning Point' (for big headlines). */
export function themeHeadline(title: string) {
  return title.replace(/^next issue theme:\s*/i, '').replace(/^["“](.*)["”]$/, '$1');
}
