import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { Placeholder } from '@/components/ProductCard';
import { RequireSignIn } from '@/components/RequireSignIn';
import { Body, Button, Card, Chip, Empty, ErrorText, Field, Heading, Row, Screen } from '@/components/ui';
import { colors } from '@/constants/theme';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { rm } from '@/lib/money';
import { pay } from '@/lib/payments';
import { errorMessage, supabase } from '@/lib/supabase';
import type { StoreSettings } from '@/lib/types';

export default function Cart() {
  const cart = useCart();
  const { session, profile } = useAuth();
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [fulfilment, setFulfilment] = useState<'delivery' | 'pickup'>('delivery');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('store_settings').select('*').single().then(({ data }) => {
      if (!data) return;
      setSettings(data);
      if (!data.delivery_enabled) setFulfilment('pickup');
    });
  }, []);
  useEffect(() => {
    if (profile) {
      setName((n) => n || profile.full_name || '');
      setPhone((p) => p || profile.phone || '');
    }
  }, [profile]);

  if (cart.lines.length === 0)
    return (
      <Screen>
        <Empty text="Your cart is empty." />
        <Button title="Browse the shop" onPress={() => router.replace('/shop')} />
      </Screen>
    );

  const fee = fulfilment === 'delivery' ? settings?.delivery_fee_cents ?? 0 : 0;

  async function checkout() {
    setError(null);
    if (!name.trim() || !phone.trim()) return setError('Please enter your name and phone number.');
    if (fulfilment === 'delivery' && !address.trim()) return setError('Please enter your delivery address.');
    setBusy(true);
    try {
      const { data: orderId, error } = await supabase.rpc('place_order', {
        items: cart.lines.map((l) => ({ product_id: l.product_id, variant: l.variant, quantity: l.quantity })),
        fulfilment,
        contact_name: name.trim(),
        contact_phone: phone.trim(),
        address: address.trim(),
      });
      if (error) throw error;
      cart.clear();
      try {
        await pay('order', orderId as string);
      } finally {
        router.replace(`/orders/${orderId}`);
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      {cart.lines.map((l) => (
        <Card key={l.key} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <View style={{ width: 64, borderRadius: 8, overflow: 'hidden' }}>
            {l.image_url ? <Image source={{ uri: l.image_url }} style={{ width: 64, height: 64 }} /> : <Placeholder label="•" />}
          </View>
          <View style={{ flex: 1 }}>
            <Body style={{ fontWeight: '700' }}>{l.name}</Body>
            {l.variant && <Body muted>Option: {l.variant}</Body>}
            <Body style={{ color: colors.accent, fontWeight: '700' }}>{rm(l.unit_price_cents * l.quantity)}</Body>
          </View>
          <Row>
            <Chip label="−" onPress={() => cart.setQty(l.key, l.quantity - 1)} />
            <Text style={{ fontWeight: '700' }}>{l.quantity}</Text>
            <Chip label="+" onPress={() => cart.setQty(l.key, l.quantity + 1)} />
          </Row>
        </Card>
      ))}

      <Heading>How do you want it?</Heading>
      <Row style={{ marginBottom: 12 }}>
        {settings?.delivery_enabled !== false && (
          <Chip label={`Delivery (${rm(settings?.delivery_fee_cents ?? 0)})`} selected={fulfilment === 'delivery'} onPress={() => setFulfilment('delivery')} />
        )}
        {settings?.pickup_enabled !== false && (
          <Chip label="Pickup (free)" selected={fulfilment === 'pickup'} onPress={() => setFulfilment('pickup')} />
        )}
      </Row>
      {fulfilment === 'pickup' && settings && <Body muted style={{ marginBottom: 12 }}>Pickup at: {settings.pickup_location}</Body>}

      {!session ? (
        <RequireSignIn message="Sign in to check out. Your cart will be kept." />
      ) : (
        <>
          <Field label="Name" value={name} onChangeText={setName} />
          <Field label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          {fulfilment === 'delivery' && <Field label="Delivery address" value={address} onChangeText={setAddress} multiline />}

          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <Body>Subtotal</Body>
              <Body>{rm(cart.subtotal)}</Body>
            </Row>
            <Row style={{ justifyContent: 'space-between' }}>
              <Body>Delivery</Body>
              <Body>{rm(fee)}</Body>
            </Row>
            <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
              <Body style={{ fontWeight: '800' }}>Total</Body>
              <Body style={{ fontWeight: '800' }}>{rm(cart.subtotal + fee)}</Body>
            </Row>
          </Card>
          <ErrorText text={error} />
          <Button title={`Pay ${rm(cart.subtotal + fee)}`} onPress={checkout} loading={busy} />
          <Body muted style={{ textAlign: 'center', fontSize: 12 }}>Secure payment by FPX online banking or card via ToyyibPay.</Body>
        </>
      )}
    </Screen>
  );
}
