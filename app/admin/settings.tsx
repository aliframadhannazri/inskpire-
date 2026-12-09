import { useEffect, useState } from 'react';
import { Switch } from 'react-native';
import { AdminGate } from '@/components/AdminGate';
import { Body, Button, ErrorText, Field, Row, Screen } from '@/components/ui';
import { toCents } from '@/lib/money';
import { errorMessage, supabase } from '@/lib/supabase';

export default function Settings() {
  const [delivery, setDelivery] = useState(true);
  const [fee, setFee] = useState('');
  const [pickup, setPickup] = useState(true);
  const [location, setLocation] = useState('');
  const [minW, setMinW] = useState('');
  const [maxW, setMaxW] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase.from('store_settings').select('*').single().then(({ data: s }) => {
      if (!s) return;
      setDelivery(s.delivery_enabled);
      setFee((s.delivery_fee_cents / 100).toFixed(2));
      setPickup(s.pickup_enabled);
      setLocation(s.pickup_location);
      setMinW(String(s.submission_min_words));
      setMaxW(String(s.submission_max_words));
    });
  }, []);

  async function save() {
    const { error } = await supabase
      .from('store_settings')
      .update({
        delivery_enabled: delivery,
        delivery_fee_cents: toCents(fee),
        pickup_enabled: pickup,
        pickup_location: location.trim(),
        submission_min_words: parseInt(minW, 10) || 0,
        submission_max_words: parseInt(maxW, 10) || 1000,
      })
      .eq('id', 1);
    setMsg(error ? errorMessage(error) : 'Saved.');
  }

  return (
    <AdminGate>
      <Screen>
        <Row style={{ marginBottom: 8 }}>
          <Switch value={delivery} onValueChange={setDelivery} />
          <Body>Offer delivery</Body>
        </Row>
        <Field label="Delivery fee (RM)" value={fee} onChangeText={setFee} keyboardType="decimal-pad" />
        <Row style={{ marginBottom: 8 }}>
          <Switch value={pickup} onValueChange={setPickup} />
          <Body>Offer campus pickup</Body>
        </Row>
        <Field label="Pickup location" value={location} onChangeText={setLocation} />
        <Field label="Story minimum words" value={minW} onChangeText={setMinW} keyboardType="number-pad" />
        <Field label="Story maximum words" value={maxW} onChangeText={setMaxW} keyboardType="number-pad" />
        {msg === 'Saved.' ? <Body muted>Saved.</Body> : <ErrorText text={msg} />}
        <Button title="Save" onPress={save} />
      </Screen>
    </AdminGate>
  );
}
