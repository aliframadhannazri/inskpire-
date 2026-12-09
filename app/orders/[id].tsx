import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Badge, Body, Button, Card, ErrorText, Heading, Loading, Row, Screen, Title } from '@/components/ui';
import { colors } from '@/constants/theme';
import { rm, shortDate } from '@/lib/money';
import { pay } from '@/lib/payments';
import { errorMessage, supabase } from '@/lib/supabase';
import { ORDER_STATUS_LABEL, statusTone, type Order, type OrderStatus } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

const STEPS: Record<'delivery' | 'pickup', OrderStatus[]> = {
  delivery: ['paid', 'packed', 'shipped', 'delivered'],
  pickup: ['paid', 'packed', 'ready_for_pickup', 'delivered'],
};

export default function OrderPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [busy, setBusy] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const { data: o, loading, error, reload } = useQuery(
    async () => must<Order>(await supabase.from('orders').select('*, order_items(*)').eq('id', id).single()),
    [id],
  );

  if (loading) return <Loading />;
  if (!o) return <Screen><ErrorText text={error ?? 'Order not found'} /></Screen>;

  const steps = STEPS[o.fulfilment];
  const reached = steps.indexOf(o.status);

  async function retryPay() {
    setBusy(true);
    setPayError(null);
    try {
      await pay('order', o!.id);
      await reload();
    } catch (e) {
      setPayError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Title>Order #{o.order_no}</Title>
      <Row style={{ marginBottom: 12 }}>
        <Badge label={ORDER_STATUS_LABEL[o.status]} tone={statusTone(o.status)} />
        <Body muted>{shortDate(o.created_at)}</Body>
      </Row>

      {o.status === 'pending_payment' && (
        <Card style={{ backgroundColor: '#F7EBD3', borderColor: '#F7EBD3' }}>
          <Body style={{ marginBottom: 8 }}>We haven't received payment for this order yet.</Body>
          <ErrorText text={payError} />
          <Button title={`Pay ${rm(o.total_cents)}`} onPress={retryPay} loading={busy} />
          <Button title="I've paid, refresh" variant="secondary" onPress={reload} />
        </Card>
      )}

      {o.status !== 'pending_payment' && o.status !== 'cancelled' && (
        <>
          <Heading>Progress</Heading>
          {steps.map((s, i) => (
            <Row key={s} style={{ marginBottom: 8 }}>
              <View
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 7,
                  backgroundColor: i <= reached ? colors.success : colors.line,
                }}
              />
              <Body style={{ fontWeight: i === reached ? '800' : '400' }}>{ORDER_STATUS_LABEL[s]}</Body>
            </Row>
          ))}
        </>
      )}

      <Heading>Items</Heading>
      <Card>
        {o.order_items?.map((it) => (
          <Row key={it.id} style={{ justifyContent: 'space-between', marginBottom: 6 }}>
            <Body style={{ flex: 1 }}>
              {it.quantity} × {it.product_name}
              {it.variant ? ` (${it.variant})` : ''}
            </Body>
            <Body>{rm(it.unit_price_cents * it.quantity)}</Body>
          </Row>
        ))}
        <Row style={{ justifyContent: 'space-between' }}>
          <Body muted>Delivery</Body>
          <Body muted>{rm(o.delivery_fee_cents)}</Body>
        </Row>
        <Row style={{ justifyContent: 'space-between', marginTop: 6 }}>
          <Body style={{ fontWeight: '800' }}>Total</Body>
          <Body style={{ fontWeight: '800' }}>{rm(o.total_cents)}</Body>
        </Row>
      </Card>

      <Heading>{o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery'}</Heading>
      <Card>
        <Body>{o.contact_name}</Body>
        <Body>{o.contact_phone}</Body>
        {o.address && <Body>{o.address}</Body>}
      </Card>
    </Screen>
  );
}
