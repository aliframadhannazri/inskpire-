// ToyyibPay calls this after a payment (POST, server to server) and also sends the
// reader's browser here when they finish paying (GET). Deploy with --no-verify-jwt.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { crypto } from 'jsr:@std/crypto@1';
import { encodeHex } from 'jsr:@std/encoding@1/hex';

async function md5(text: string) {
  const buf = await crypto.subtle.digest('MD5', new TextEncoder().encode(text));
  return encodeHex(buf);
}

function page(title: string, msg: string) {
  return new Response(
    `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<body style="font-family:system-ui;background:#F6F1E7;color:#1F1A17;text-align:center;padding:48px 24px">
<h2>${title}</h2><p>${msg}</p><p>You can close this page and return to the Inkspire app.</p></body>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  );
}

Deno.serve(async (req) => {
  if (req.method === 'GET') {
    const status = new URL(req.url).searchParams.get('status_id');
    if (status === '1') return page('Payment successful', 'Thank you for supporting SIRAT!');
    if (status === '2') return page('Payment pending', 'We will update your order once the bank confirms.');
    return page('Payment not completed', 'No money was taken. You can try again from the app.');
  }

  const form = await req.formData();
  const status = String(form.get('status') ?? '');
  const orderId = String(form.get('order_id') ?? ''); // our billExternalReferenceNo, e.g. "order:<uuid>"
  const refno = String(form.get('refno') ?? '');
  const hash = String(form.get('hash') ?? '');

  const secret = Deno.env.get('TOYYIBPAY_SECRET_KEY') ?? '';
  const expected = await md5(secret + status + orderId + refno + 'ok');
  if (hash !== expected) return new Response('bad hash', { status: 400 });

  if (status === '1') {
    const [kind, id] = orderId.split(':');
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { error } = await admin.rpc('mark_paid', { p_kind: kind, p_id: id, p_ref: refno });
    if (error) return new Response(error.message, { status: 500 });
  }
  return new Response('OK');
});
