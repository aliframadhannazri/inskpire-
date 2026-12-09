import { useState } from 'react';
import { AdminGate } from '@/components/AdminGate';
import { Badge, Body, Card, Chip, Empty, ErrorText, Loading, Row, Screen } from '@/components/ui';
import { rm, shortDate } from '@/lib/money';
import { errorMessage, supabase } from '@/lib/supabase';
import { ORDER_STATUS_LABEL, statusTone, type Order, type OrderStatus } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

const FILTERS: { key: OrderStatus | 'open'; label: string }[] = [
  { key: 'open', label: 'To do' },
  { key: 'pending_payment', label: 'Unpaid' },
  { key: 'delivered', label: 'Done' },
  { key: 'cancelled', label: 'Cancelled' },
];

function nextSteps(o: Order): OrderStatus[] {
  switch (o.status) {
    case 'paid':
      return ['packed'];
    case 'packed':
      return [o.fulfilment === 'pickup' ? 'ready_for_pickup' : 'shipped'];
    case 'shipped':
    case 'ready_for_pickup':
      return ['delivered'];
    case 'pending_payment':
      return ['cancelled'];
    default:
      return [];
  }
}

export default function AdminOrders() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]['key']>('open');
  const [msg, setMsg] = useState<string | null>(null);
  const { data, loading, error, reload } = useQuery(async () => {
    let q = supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false });
    q = filter === 'open' ? q.in('status', ['paid', 'packed', 'shipped', 'ready_for_pickup']) : q.eq('status', filter);
    return must<Order[]>(await q);
  }, [filter]);

  async function setStatus(o: Order, status: OrderStatus) {
    const { error } = await supabase.from('orders').update({ status }).eq('id', o.id);
    if (error) setMsg(errorMessage(error));
    reload();
  }

  return (
    <AdminGate>
      <Screen>
        <Row style={{ marginBottom: 12, flexWrap: 'wrap' }}>
          {FILTERS.map((f) => (
            <Chip key={f.key} label={f.label} selected={filter === f.key} onPress={() => setFilter(f.key)} />
          ))}
        </Row>
        <ErrorText text={error ?? msg} />
        {loading ? <Loading /> : data?.length === 0 ? <Empty text="No orders here." /> : null}
        {data?.map((o) => (
          <Card key={o.id}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Body style={{ fontWeight: '800' }}>#{o.order_no} · {rm(o.total_cents)}</Body>
              <Badge label={ORDER_STATUS_LABEL[o.status]} tone={statusTone(o.status)} />
            </Row>
            <Body muted>
              {shortDate(o.created_at)} · {o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery'}
            </Body>
            <Body style={{ marginTop: 6 }}>
              {o.contact_name} · {o.contact_phone}
            </Body>
            {o.address && <Body muted>{o.address}</Body>}
            <Body style={{ marginTop: 6 }}>
              {o.order_items?.map((i) => `${i.quantity}× ${i.product_name}${i.variant ? ` (${i.variant})` : ''}`).join('\n')}
            </Body>
            <Row style={{ marginTop: 10, flexWrap: 'wrap' }}>
              {nextSteps(o).map((s) => (
                <Chip key={s} label={`Mark ${ORDER_STATUS_LABEL[s].toLowerCase()}`} selected onPress={() => setStatus(o, s)} />
              ))}
            </Row>
          </Card>
        ))}
      </Screen>
    </AdminGate>
  );
}
