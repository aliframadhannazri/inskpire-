// Starts a payment for a shop order or an online issue.
// Body: { "kind": "order" | "issue", "id": "<order id or purchase id>" }
// Returns { paid: true } in demo mode, or { url } to open the ToyyibPay payment page.
//
// Secrets (Supabase > Edge Functions > Secrets):
//   DEMO_PAYMENTS        "true" to skip real payment (marks paid instantly) – for PROVATS'26 demos
//   TOYYIBPAY_BASE_URL   https://dev.toyyibpay.com (sandbox) or https://toyyibpay.com (live)
//   TOYYIBPAY_SECRET_KEY your ToyyibPay user secret key
//   TOYYIBPAY_CATEGORY   your ToyyibPay category code
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const admin = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
  const { data: userData } = await admin.auth.getUser(token);
  const user = userData?.user;
  if (!user) return json({ error: 'Please sign in first' }, 401);

  const { kind, id } = await req.json();
  let amount = 0;
  let name = '';
  let description = '';

  if (kind === 'order') {
    const { data: o } = await admin.from('orders').select('*').eq('id', id).single();
    if (!o || o.user_id !== user.id) return json({ error: 'Order not found' }, 404);
    if (o.status !== 'pending_payment') return json({ paid: true });
    amount = o.total_cents;
    name = `Inkspire order ${o.order_no}`;
    description = `SIRAT shop order #${o.order_no}`;
  } else if (kind === 'issue') {
    const { data: p } = await admin.from('purchases').select('*, issues(title)').eq('id', id).single();
    if (!p || p.user_id !== user.id) return json({ error: 'Purchase not found' }, 404);
    if (p.status === 'paid') return json({ paid: true });
    amount = p.amount_cents;
    name = 'SIRAT online issue';
    description = `Online edition: ${p.issues?.title ?? 'SIRAT'}`;
  } else {
    return json({ error: 'Unknown payment type' }, 400);
  }

  if (Deno.env.get('DEMO_PAYMENTS') === 'true' || amount === 0) {
    const { error } = await admin.rpc('mark_paid', { p_kind: kind, p_id: id, p_ref: 'DEMO' });
    if (error) return json({ error: error.message }, 500);
    return json({ paid: true, demo: true });
  }

  const base = Deno.env.get('TOYYIBPAY_BASE_URL') ?? 'https://dev.toyyibpay.com';
  const callback = `${supabaseUrl}/functions/v1/toyyibpay-callback`;
  const form = new URLSearchParams({
    userSecretKey: Deno.env.get('TOYYIBPAY_SECRET_KEY') ?? '',
    categoryCode: Deno.env.get('TOYYIBPAY_CATEGORY') ?? '',
    billName: name.slice(0, 30),
    billDescription: description.slice(0, 100),
    billPriceSetting: '1',
    billPayorInfo: '1',
    billAmount: String(amount),
    billReturnUrl: callback,
    billCallbackUrl: callback,
    billExternalReferenceNo: `${kind}:${id}`,
    billTo: (user.user_metadata?.full_name as string) || 'Inkspire reader',
    billEmail: user.email ?? '',
    billPhone: (user.user_metadata?.phone as string) || '0100000000',
    billPaymentChannel: '2', // 0 = FPX, 1 = card, 2 = both
  });

  const res = await fetch(`${base}/index.php/api/createBill`, { method: 'POST', body: form });
  const text = await res.text();
  let billCode: string | undefined;
  try {
    billCode = JSON.parse(text)?.[0]?.BillCode;
  } catch {
    /* ToyyibPay returns plain-text error codes */
  }
  if (!billCode) return json({ error: `Payment gateway error: ${text.slice(0, 200)}` }, 502);

  await admin.from(kind === 'order' ? 'orders' : 'purchases').update({ bill_code: billCode }).eq('id', id);
  return json({ url: `${base}/${billCode}` });
});
