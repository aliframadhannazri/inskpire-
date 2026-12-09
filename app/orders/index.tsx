import { router } from 'expo-router';
import { RequireSignIn } from '@/components/RequireSignIn';
import { Badge, Body, Card, Empty, ErrorText, Loading, Row, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { rm, shortDate } from '@/lib/money';
import { supabase } from '@/lib/supabase';
import { ORDER_STATUS_LABEL, statusTone, type Order } from '@/lib/types';
import { must, useQuery } from '@/lib/useQuery';

export default function Orders() {
  const { session } = useAuth();
  const { data, loading, error } = useQuery(async () => {
    if (!session) return [];
    return must<Order[]>(
      await supabase.from('orders').select('*').eq('user_id', session.user.id).order('created_at', { ascending: false }),
    );
  }, [session?.user.id]);

  if (!session) return <Screen><RequireSignIn message="Sign in to see your orders." /></Screen>;
  if (loading) return <Loading />;

  return (
    <Screen>
      <ErrorText text={error} />
      {data?.length === 0 && <Empty text="No orders yet." />}
      {data?.map((o) => (
        <Card key={o.id} onPress={() => router.push(`/orders/${o.id}`)}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Body style={{ fontWeight: '800' }}>Order #{o.order_no}</Body>
            <Badge label={ORDER_STATUS_LABEL[o.status]} tone={statusTone(o.status)} />
          </Row>
          <Body muted>
            {shortDate(o.created_at)} · {o.fulfilment === 'pickup' ? 'Pickup' : 'Delivery'} · {rm(o.total_cents)}
          </Body>
        </Card>
      ))}
    </Screen>
  );
}
