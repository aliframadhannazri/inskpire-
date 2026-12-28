import { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, gradients, maxWidth, radius, space } from '@/constants/theme';

/** The website's burgundy gradient (or another from constants/theme). */
export function Gradient({
  children,
  style,
  kind = 'brand',
  horizontal,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  kind?: keyof typeof gradients;
  horizontal?: boolean;
}) {
  const g = gradients[kind];
  return (
    <LinearGradient
      colors={g.colors as unknown as [string, string, ...string[]]}
      locations={g.locations as unknown as [number, number, ...number[]]}
      start={{ x: 0, y: 0 }}
      end={horizontal ? { x: 1, y: 0 } : kind === 'blush' ? { x: 0, y: 1 } : { x: 1, y: 1 }}
      style={style}>
      {children}
    </LinearGradient>
  );
}

/** Faint pink fade at the top of light screens, like the website's light bands. */
function Blush() {
  return <Gradient kind="blush" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 320 }} />;
}

/** Custom fonts carry their own weight, so map a requested fontWeight to the matching Inter file. */
function sans(style?: StyleProp<TextStyle>): TextStyle {
  const s = StyleSheet.flatten(style) ?? {};
  const w = String(s.fontWeight ?? '400');
  if (s.fontFamily) return s;
  const fontFamily =
    w === 'bold' || Number(w) >= 700 ? fonts.sansBold : w === '600' ? fonts.sansSemi : w === '500' ? fonts.sansMedium : fonts.sans;
  const { fontWeight, ...rest } = s;
  return { ...rest, fontFamily };
}

export function Screen({
  children,
  scroll = true,
  style,
  wide,
}: {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  /** Full-bleed content (no side padding); children handle their own padding. */
  wide?: boolean;
}) {
  const inner = [!wide && styles.column, !wide && styles.pad, style];
  if (!scroll)
    return (
      <View style={styles.screen}>
        <Blush />
        <View style={[{ flex: 1 }, ...inner]}>{children}</View>
      </View>
    );
  return (
    <View style={styles.screen}>
      <Blush />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={[...inner, { paddingBottom: 64 }]}>
        {children}
      </ScrollView>
    </View>
  );
}

/** Centred reading column, for full-bleed screens. */
export function Column({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.column, { paddingHorizontal: space.xl }, style]}>{children}</View>;
}

/** Small uppercase, letter-spaced label that sits above headlines. */
export function Kicker({ children, color, style }: { children: ReactNode; color?: string; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.kicker, color ? { color } : null, style]}>{children}</Text>;
}

/** Big editorial serif headline. */
export function Display({ children, style, italic }: { children: ReactNode; style?: StyleProp<TextStyle>; italic?: boolean }) {
  return <Text style={[styles.display, italic && { fontFamily: fonts.displayItalic }, style]}>{children}</Text>;
}

export function Title({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Heading({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.heading, style]}>{children}</Text>;
}

export function Body({
  children,
  muted,
  style,
  numberOfLines,
}: {
  children: ReactNode;
  muted?: boolean;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  return (
    <Text numberOfLines={numberOfLines} style={sans([styles.body, muted && { color: colors.muted }, style])}>
      {children}
    </Text>
  );
}

/** Thin rule, optionally with a gold ✦ ornament in the middle. */
export function Rule({ ornament, style, color = colors.line }: { ornament?: boolean; style?: ViewStyle; color?: string }) {
  if (!ornament) return <View style={[{ height: StyleSheet.hairlineWidth * 2, backgroundColor: color, marginVertical: space.lg }, style]} />;
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: space.md, marginVertical: space.xl }, style]}>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.gold, opacity: 0.6 }} />
      <Text style={{ color: colors.gold, fontSize: 14 }}>✦</Text>
      <View style={{ flex: 1, height: 1, backgroundColor: colors.gold, opacity: 0.6 }} />
    </View>
  );
}

/** Section opener: kicker, serif title, hairline, and an optional "see all" link on the right. */
export function SectionHeader({
  kicker,
  title,
  subtitle,
  action,
  onAction,
  dark,
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  action?: string;
  onAction?: () => void;
  dark?: boolean;
}) {
  return (
    <View style={{ marginTop: space.xxl, marginBottom: space.lg }}>
      {kicker ? <Kicker color={dark ? colors.gold : colors.crimson}>{kicker}</Kicker> : null}
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: space.md }}>
        <Text style={[styles.sectionTitle, dark && { color: colors.parchment }]}>{title}</Text>
        {action && onAction ? <LinkText label={action} onPress={onAction} light={dark} /> : null}
      </View>
      {subtitle ? (
        <Text style={{ fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, color: dark ? 'rgba(246,241,231,0.8)' : colors.muted, marginTop: 4 }}>{subtitle}</Text>
      ) : null}
      <View style={{ height: 1, backgroundColor: dark ? 'rgba(246,241,231,0.25)' : colors.ink, marginTop: space.sm }} />
    </View>
  );
}

export function LinkText({ label, onPress, light }: { label: string; onPress: () => void; light?: boolean }) {
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      {({ pressed }) => (
        <Text style={[styles.link, light && { color: colors.gold }, pressed && { opacity: 0.6 }]}>{label} →</Text>
      )}
    </Pressable>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress)
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, style, pressed && { opacity: 0.85 }]}>
        {children}
      </Pressable>
    );
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'gold' | 'light';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const map = {
    primary: [colors.crimson, colors.crimson, '#fff'],
    secondary: ['transparent', colors.ink, colors.ink],
    danger: [colors.danger, colors.danger, '#fff'],
    gold: [colors.crimson, colors.crimson, '#fff'],
    light: [colors.parchment, colors.parchment, colors.burgundy],
  } as const;
  const [bg, border, fg] = map[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: border },
        (disabled || loading) && { opacity: 0.45 },
        pressed && { opacity: 0.8 },
        style,
      ]}>
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ marginBottom: space.lg }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor="#9A9490"
        {...props}
        style={[styles.input, props.multiline && { minHeight: 120, textAlignVertical: 'top' }, props.style]}
      />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && { borderColor: colors.rose, overflow: 'hidden' }]}>
      {selected && <Gradient kind="header" style={StyleSheet.absoluteFill} />}
      <Text style={[styles.chipText, { color: selected ? colors.parchment : colors.ink }]}>{label}</Text>
    </Pressable>
  );
}

/** Category tag, e.g. "Malay Chronicles". Outline style, like a magazine section marker. */
export function Tag({ label, color = colors.plum, solid }: { label: string; color?: string; solid?: boolean }) {
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: color,
        backgroundColor: solid ? color : 'transparent',
        paddingHorizontal: 8,
        paddingVertical: 3,
      }}>
      <Text style={[styles.tagText, { color: solid ? colors.parchment : color }]}>{label}</Text>
    </View>
  );
}

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'good' | 'warn' | 'bad' }) {
  const map = {
    neutral: [colors.line, colors.ink],
    good: ['#E1ECE3', colors.success],
    warn: [colors.goldSoft, '#7F1D1D'],
    bad: ['#F4DEDB', colors.danger],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.tagText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: space.sm }, style]}>{children}</View>;
}

export function Loading() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: colors.bg }}>
      <ActivityIndicator color={colors.plum} />
    </View>
  );
}

export function Empty({ text }: { text: string }) {
  return <Text style={[styles.body, { fontFamily: fonts.displayItalic, color: colors.muted, textAlign: 'center', marginVertical: 24 }]}>{text}</Text>;
}

export function ErrorText({ text }: { text: string | null }) {
  if (!text) return null;
  return <Text style={{ color: colors.danger, marginVertical: space.sm, fontFamily: fonts.sans }}>{text}</Text>;
}

/** Marks content that Alif still needs to replace. */
export function PlaceholderNote({ text }: { text: string }) {
  return (
    <View style={{ borderLeftWidth: 2, borderLeftColor: colors.gold, paddingLeft: 10, paddingVertical: 4, marginVertical: space.sm }}>
      <Text style={{ fontFamily: fonts.sansMedium, fontSize: 12, color: colors.burgundy }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  column: { width: '100%', maxWidth, alignSelf: 'center' },
  pad: { paddingHorizontal: space.xl, paddingTop: space.xl },
  kicker: {
    fontFamily: fonts.sansSemi,
    fontSize: 11,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    color: colors.rose,
    marginBottom: space.sm,
  },
  display: { fontFamily: fonts.display, fontSize: 40, lineHeight: 46, color: colors.ink },
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, color: colors.ink, marginBottom: space.sm },
  heading: { fontFamily: fonts.displaySemi, fontSize: 20, lineHeight: 26, color: colors.ink, marginTop: space.xl, marginBottom: space.sm },
  sectionTitle: { fontFamily: fonts.display, fontSize: 24, lineHeight: 30, color: colors.ink, flexShrink: 1 },
  body: { fontSize: 15, lineHeight: 24, color: colors.ink },
  link: { fontFamily: fonts.sansSemi, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.rose },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius,
    padding: space.lg,
    marginBottom: space.md,
    borderWidth: 1,
    borderColor: colors.line,
  },
  button: {
    minHeight: 46,
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 999,
    borderWidth: 1.5,
    alignItems: 'center',
    marginVertical: space.xs,
  },
  buttonText: { fontFamily: fonts.sansSemi, fontSize: 15 },
  label: { fontFamily: fonts.sansSemi, fontSize: 11, letterSpacing: 1.8, color: colors.muted, marginBottom: 6, textTransform: 'uppercase' },
  hint: { fontFamily: fonts.sans, fontSize: 12, color: colors.muted, marginTop: space.xs },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 2,
    padding: space.md,
    fontSize: 16,
    fontFamily: fonts.sans,
    color: colors.ink,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.ink,
  },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 13 },
  tagText: { fontFamily: fonts.sansSemi, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
});
