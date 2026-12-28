import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Gradient, Kicker } from '@/components/ui';
import { colors, fonts, space } from '@/constants/theme';
import { useLang } from '@/lib/i18n';
import { rm } from '@/lib/money';

/**
 * DEMO checkout: looks like a real Malaysian checkout (FPX online banking or a card) but takes
 * no money. It is labelled as a demo on screen.
 *
 * Privacy: whatever is typed here lives only in this component's state. It is never sent
 * anywhere, never logged and never saved, and it is wiped as soon as the sheet closes.
 * Only the outcome ("paid") goes back to the caller.
 */

export const FPX_BANKS = [
  'Maybank2u',
  'CIMB Clicks',
  'Public Bank',
  'RHB Now',
  'Hong Leong Connect',
  'Bank Islam',
  'AmBank',
] as const;

type Method = 'fpx' | 'card';
type Stage = 'form' | 'processing' | 'done';

export type CheckoutLine = { label: string; amount_cents: number };

export function MockCheckout({
  visible,
  kind,
  lines,
  options,
  onClose,
  onPaid,
  onDone,
  doneLabel,
}: {
  visible: boolean;
  /** 'issue' unlocks SIRAT 01; 'order' confirms a merch order. */
  kind: 'issue' | 'order';
  lines: CheckoutLine[];
  /** Choices shown above the payment methods, such as the delivery region. */
  options?: ReactNode;
  onClose: () => void;
  /** Called once the simulated payment goes through. */
  onPaid?: () => void;
  /** The button on the success screen. Defaults to closing. */
  onDone?: () => void;
  doneLabel?: string;
}) {
  const { t } = useLang();
  const total = lines.reduce((s, l) => s + l.amount_cents, 0);

  const [method, setMethod] = useState<Method>('fpx');
  const [stage, setStage] = useState<Stage>('form');
  const [bank, setBank] = useState<string | null>(null);
  const [bankOpen, setBankOpen] = useState(false);
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [tried, setTried] = useState(false);
  const [ref, setRef] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Wipe everything the moment the sheet is closed (and on unmount).
  useEffect(() => {
    if (visible) return;
    if (timer.current) clearTimeout(timer.current);
    setMethod('fpx');
    setStage('form');
    setBank(null);
    setBankOpen(false);
    setNumber('');
    setExpiry('');
    setCvv('');
    setName('');
    setTried(false);
    setRef('');
  }, [visible]);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const digits = number.replace(/\D/g, '');
  const [mm, yy] = expiry.split('/');
  const cardErrors = {
    number: digits.length < 13 || digits.length > 19,
    expiry: !/^\d{2}\/\d{2}$/.test(expiry) || Number(mm) < 1 || Number(mm) > 12 || Number(yy) < 0,
    cvv: !/^\d{3,4}$/.test(cvv),
    name: name.trim().length < 2,
  };
  const valid = method === 'fpx' ? !!bank : !Object.values(cardErrors).some(Boolean);

  const pay = () => {
    setTried(true);
    if (!valid) return;
    setStage('processing');
    // Card details are not needed past this point: clear them straight away.
    setNumber('');
    setExpiry('');
    setCvv('');
    setName('');
    timer.current = setTimeout(() => {
      setRef('INK-' + Math.random().toString(36).slice(2, 8).toUpperCase());
      setStage('done');
      onPaid?.();
    }, 1800);
  };

  const close = () => {
    if (stage === 'processing') return;
    onClose();
  };

  const fmtNumber = (v: string) =>
    v
      .replace(/\D/g, '')
      .slice(0, 19)
      .replace(/(.{4})/g, '$1 ')
      .trim();
  const fmtExpiry = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={close}>
      <Pressable
        onPress={close}
        accessibilityLabel={t('Close checkout', 'Tutup pembayaran')}
        style={{ flex: 1, backgroundColor: 'rgba(20,6,10,0.6)', justifyContent: 'center', padding: space.lg }}>
        <Pressable
          onPress={() => {}}
          style={{ width: '100%', maxWidth: 460, maxHeight: '92%', alignSelf: 'center', borderRadius: 18, overflow: 'hidden', backgroundColor: colors.card }}>
          {/* Demo label: always visible, on every step. */}
          <View style={{ backgroundColor: colors.gold, paddingVertical: 8, paddingHorizontal: space.lg }}>
            <Text style={{ fontFamily: fonts.sansBold, fontSize: 12, letterSpacing: 1.2, color: colors.ink, textAlign: 'center' }}>
              {t('DEMO CHECKOUT · simulated payment', 'PEMBAYARAN DEMO · simulasi sahaja')}
            </Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.ink, textAlign: 'center', marginTop: 2 }}>
              {t(
                "No money is taken, and nothing you type is sent or saved. Please don't enter real card details.",
                'Tiada wang diambil, dan apa yang anda taip tidak dihantar atau disimpan. Jangan masukkan butiran kad sebenar.',
              )}
            </Text>
          </View>

          <Gradient kind="header" style={{ padding: space.lg, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Kicker color={colors.gold}>{t('Secure checkout (demo)', 'Pembayaran selamat (demo)')}</Kicker>
              {lines.map((l) => (
                <Text key={l.label} style={{ fontFamily: fonts.sansMedium, fontSize: 14, color: colors.parchment }}>
                  {l.label}
                </Text>
              ))}
            </View>
            <Text style={{ fontFamily: fonts.display, fontSize: 28, color: colors.gold }}>{rm(total)}</Text>
          </Gradient>

          <ScrollView contentContainerStyle={{ padding: space.lg }} keyboardShouldPersistTaps="handled">
            {stage === 'form' && (
              <>
                {options}
                <View style={{ flexDirection: 'row', gap: space.sm, marginBottom: space.lg }}>
                  {(
                    [
                      ['fpx', t('FPX Online Banking', 'Perbankan Dalam Talian FPX')],
                      ['card', t('Debit / Credit Card', 'Kad Debit / Kredit')],
                    ] as const
                  ).map(([m, label]) => (
                    <Pressable
                      key={m}
                      onPress={() => {
                        setMethod(m);
                        setTried(false);
                      }}
                      accessibilityRole="tab"
                      accessibilityState={{ selected: method === m }}
                      style={{
                        flex: 1,
                        minHeight: 46,
                        borderRadius: 12,
                        borderWidth: 1.5,
                        borderColor: method === m ? colors.rose : colors.line,
                        backgroundColor: method === m ? colors.accentSoft : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                        paddingHorizontal: 6,
                      }}>
                      <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: method === m ? colors.rose : colors.ink, textAlign: 'center' }}>
                        {label}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {method === 'fpx' ? (
                  <View>
                    <Label text={t('Bank', 'Bank')} />
                    <Pressable
                      onPress={() => setBankOpen((o) => !o)}
                      accessibilityRole="combobox"
                      accessibilityState={{ expanded: bankOpen }}
                      style={[inputBox, { flexDirection: 'row', alignItems: 'center' }, tried && !bank && { borderColor: colors.danger }]}>
                      <Text style={{ flex: 1, fontFamily: fonts.sans, fontSize: 15, color: bank ? colors.ink : '#9A9490' }}>
                        {bank ?? t('Choose your bank', 'Pilih bank anda')}
                      </Text>
                      <Text style={{ color: colors.muted }}>{bankOpen ? '▴' : '▾'}</Text>
                    </Pressable>
                    {bankOpen && (
                      <View accessibilityRole="list" style={{ borderWidth: 1, borderColor: colors.line, borderRadius: 10, marginTop: 4, overflow: 'hidden' }}>
                        {FPX_BANKS.map((b) => (
                          <Pressable
                            key={b}
                            onPress={() => {
                              setBank(b);
                              setBankOpen(false);
                            }}
                            style={({ pressed }) => ({
                              paddingVertical: 12,
                              paddingHorizontal: 14,
                              backgroundColor: b === bank ? colors.accentSoft : pressed ? colors.goldSoft : colors.card,
                              borderTopWidth: b === FPX_BANKS[0] ? 0 : 1,
                              borderTopColor: colors.line,
                            })}>
                            <Text style={{ fontFamily: b === bank ? fonts.sansMedium : fonts.sans, fontSize: 15, color: colors.ink }}>{b}</Text>
                          </Pressable>
                        ))}
                      </View>
                    )}
                    <Hint text={t('You would be sent to your bank to approve the payment. In this demo nothing leaves the app.', 'Anda akan dibawa ke bank anda untuk meluluskan bayaran. Dalam demo ini tiada apa yang keluar dari aplikasi.')} />
                  </View>
                ) : (
                  <View>
                    <Label text={t('Card number', 'Nombor kad')} />
                    <TextInput
                      value={number}
                      onChangeText={(v) => setNumber(fmtNumber(v))}
                      placeholder="4111 1111 1111 1111"
                      placeholderTextColor="#9A9490"
                      keyboardType="number-pad"
                      autoComplete="off"
                      autoCorrect={false}
                      importantForAutofill="no"
                      style={[inputBox, inputText, tried && cardErrors.number && { borderColor: colors.danger }]}
                    />
                    <View style={{ flexDirection: 'row', gap: space.md }}>
                      <View style={{ flex: 1 }}>
                        <Label text={t('Expiry (MM/YY)', 'Tamat tempoh (BB/TT)')} />
                        <TextInput
                          value={expiry}
                          onChangeText={(v) => setExpiry(fmtExpiry(v))}
                          placeholder="08/29"
                          placeholderTextColor="#9A9490"
                          keyboardType="number-pad"
                          autoComplete="off"
                          importantForAutofill="no"
                          style={[inputBox, inputText, tried && cardErrors.expiry && { borderColor: colors.danger }]}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Label text="CVV" />
                        <TextInput
                          value={cvv}
                          onChangeText={(v) => setCvv(v.replace(/\D/g, '').slice(0, 4))}
                          placeholder="123"
                          placeholderTextColor="#9A9490"
                          keyboardType="number-pad"
                          secureTextEntry
                          autoComplete="off"
                          importantForAutofill="no"
                          style={[inputBox, inputText, tried && cardErrors.cvv && { borderColor: colors.danger }]}
                        />
                      </View>
                    </View>
                    <Label text={t('Name on card', 'Nama pada kad')} />
                    <TextInput
                      value={name}
                      onChangeText={setName}
                      placeholder={t('As printed on the card', 'Seperti tertera pada kad')}
                      placeholderTextColor="#9A9490"
                      autoCapitalize="characters"
                      autoComplete="off"
                      autoCorrect={false}
                      importantForAutofill="no"
                      style={[inputBox, inputText, tried && cardErrors.name && { borderColor: colors.danger }]}
                    />
                    <Button
                      title={t('Use the demo test card', 'Guna kad ujian demo')}
                      variant="secondary"
                      onPress={() => {
                        setNumber('4242 4242 4242 4242');
                        setExpiry('12/29');
                        setCvv('123');
                        setName('DEMO USER');
                      }}
                      style={{ marginTop: space.md }}
                    />
                  </View>
                )}

                {tried && !valid && (
                  <Text accessibilityLiveRegion="polite" style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.danger, marginTop: space.sm }}>
                    {method === 'fpx'
                      ? t('Choose a bank to continue.', 'Pilih bank untuk teruskan.')
                      : t('Check the fields marked in red.', 'Semak ruangan bertanda merah.')}
                  </Text>
                )}

                <Button
                  title={t(`Pay ${rm(total)} (demo)`, `Bayar ${rm(total)} (demo)`)}
                  variant="primary"
                  onPress={pay}
                  style={{ marginTop: space.lg }}
                />
                <Button title={t('Cancel', 'Batal')} variant="secondary" onPress={close} style={{ marginTop: space.sm }} />
              </>
            )}

            {stage === 'processing' && (
              <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', paddingVertical: space.xxl, gap: space.md }}>
                <ActivityIndicator size="large" color={colors.rose} />
                <Text style={{ fontFamily: fonts.sansMedium, fontSize: 15, color: colors.ink, textAlign: 'center' }}>
                  {method === 'fpx'
                    ? t(`Connecting to ${bank}… (simulated)`, `Menyambung ke ${bank}… (simulasi)`)
                    : t('Authorising your card… (simulated)', 'Mengesahkan kad anda… (simulasi)')}
                </Text>
              </View>
            )}

            {stage === 'done' && (
              <View accessibilityLiveRegion="polite" style={{ alignItems: 'center', paddingVertical: space.lg }}>
                <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#fff', fontSize: 32, lineHeight: 36 }}>✓</Text>
                </View>
                <Text style={{ fontFamily: fonts.display, fontSize: 26, color: colors.ink, textAlign: 'center', marginTop: space.md }}>
                  {kind === 'issue'
                    ? t('SIRAT 01 is unlocked', 'SIRAT 01 telah dibuka')
                    : t('Order confirmed (demo)', 'Tempahan disahkan (demo)')}
                </Text>
                <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: colors.muted, textAlign: 'center', marginTop: space.sm }}>
                  {kind === 'issue'
                    ? t('Every story in the issue is now open to read in full.', 'Setiap kisah dalam isu ini kini boleh dibaca sepenuhnya.')
                    : t('Thank you! Your order reference is below.', 'Terima kasih! Rujukan tempahan anda di bawah.')}
                </Text>
                <Text style={{ fontFamily: fonts.sansBold, fontSize: 15, color: colors.rose, marginTop: space.md }}>
                  {t('Reference', 'Rujukan')}: {ref}
                </Text>
                <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 18, color: colors.muted, textAlign: 'center', marginTop: space.md }}>
                  {kind === 'issue'
                    ? t('Demo: no money was taken.', 'Demo: tiada wang diambil.')
                    : t('Demo: no money was taken and nothing will be shipped.', 'Demo: tiada wang diambil dan tiada barang akan dihantar.')}
                </Text>
                <Button
                  title={doneLabel ?? t('Done', 'Selesai')}
                  variant="primary"
                  onPress={onDone ?? onClose}
                  style={{ marginTop: space.lg, alignSelf: 'stretch' }}
                />
              </View>
            )}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const inputBox = {
  borderWidth: 1.5,
  borderColor: colors.line,
  borderRadius: 10,
  backgroundColor: '#fff',
  paddingHorizontal: 14,
  minHeight: 48,
  justifyContent: 'center' as const,
};
const inputText = { fontFamily: fonts.sans, fontSize: 15, color: colors.ink };

function Label({ text }: { text: string }) {
  return <Text style={{ fontFamily: fonts.sansMedium, fontSize: 13, color: colors.ink, marginBottom: 6, marginTop: space.md }}>{text}</Text>;
}
function Hint({ text }: { text: string }) {
  return <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 18, color: colors.muted, marginTop: space.sm }}>{text}</Text>;
}
