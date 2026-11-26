import React from 'react';
import {
  Pressable,
  PressableProps,
  ScrollView,
  ScrollViewProps,
  StyleProp,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { colors, fonts, radius, space, type } from '../lib/theme';
import { Icon, IconName } from './Icon';

export function tap(style: 'light' | 'medium' | 'success' = 'light') {
  if (style === 'success') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } else {
    Haptics.impactAsync(style === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

export function Screen({
  children,
  contentStyle,
  ...rest
}: ScrollViewProps & { children: React.ReactNode; contentStyle?: StyleProp<ViewStyle> }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={[{ paddingTop: insets.top + space.lg, paddingHorizontal: space.lg, paddingBottom: 120 }, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      {...rest}
    >
      {children}
    </ScrollView>
  );
}

export function T({ v = 'body', style, children, numberOfLines }: { v?: keyof typeof type; style?: StyleProp<TextStyle>; children: React.ReactNode; numberOfLines?: number }) {
  return (
    <Text style={[type[v], style]} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
}

export function Card({ children, style, padded = true }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; padded?: boolean }) {
  return <View style={[styles.card, padded && { padding: space.lg }, style]}>{children}</View>;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <T v="label">{title}</T>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <T v="small" style={{ color: colors.accent, fontFamily: fonts.semibold }}>
            {action}
          </T>
        </Pressable>
      ) : null}
    </View>
  );
}

type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  label,
  icon,
  variant = 'primary',
  style,
  ...rest
}: PressableProps & { label: string; icon?: IconName; variant?: BtnVariant; style?: StyleProp<ViewStyle> }) {
  const bg = { primary: colors.accent, secondary: colors.surface2, ghost: 'transparent', danger: colors.dangerDim }[variant];
  const fg = { primary: colors.onAccent, secondary: colors.text, ghost: colors.textDim, danger: colors.danger }[variant];
  return (
    <Pressable
      {...rest}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, opacity: rest.disabled ? 0.4 : pressed ? 0.8 : 1 },
        variant === 'secondary' && { borderWidth: 1, borderColor: colors.border },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={18} color={fg} strokeWidth={2.2} /> : null}
      <Text style={[styles.btnLabel, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({ name, onPress, color = colors.text, size = 20, style, label }: { name: IconName; onPress: () => void; color?: string; size?: number; style?: StyleProp<ViewStyle>; label: string }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityLabel={label}
      accessibilityRole="button"
      style={({ pressed }) => [styles.iconBtn, { opacity: pressed ? 0.6 : 1 }, style]}
    >
      <Icon name={name} size={size} color={color} />
    </Pressable>
  );
}

export function Field({ label, style, ...rest }: TextInputProps & { label?: string }) {
  return (
    <View style={{ marginBottom: space.lg }}>
      {label ? <T v="label" style={{ marginBottom: space.sm }}>{label}</T> : null}
      <TextInput
        placeholderTextColor={colors.faint}
        selectionColor={colors.accent}
        style={[styles.input, rest.multiline && { minHeight: 84, textAlignVertical: 'top', paddingTop: 12 }, style]}
        {...rest}
      />
    </View>
  );
}

export function Chip({ label, active, onPress, color = colors.accent, dim = colors.accentDim }: { label: string; active: boolean; onPress: () => void; color?: string; dim?: string }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={[styles.chip, active ? { backgroundColor: dim, borderColor: color } : null]}
    >
      <Text style={[styles.chipLabel, { color: active ? color : colors.textDim }]}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>{children}</View>;
}

export function ToggleRow({ title, subtitle, value, onChange }: { title: string; subtitle?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Row style={{ paddingVertical: space.md, gap: space.md }}>
      <View style={{ flex: 1 }}>
        <T>{title}</T>
        {subtitle ? <T v="small" style={{ marginTop: 2 }}>{subtitle}</T> : null}
      </View>
      <Switch
        value={value}
        onValueChange={(v) => {
          tap();
          onChange(v);
        }}
        trackColor={{ false: colors.surface3, true: colors.accent }}
        thumbColor={value ? colors.onAccent : colors.textDim}
        ios_backgroundColor={colors.surface3}
      />
    </Row>
  );
}

export function Divider({ style }: { style?: StyleProp<ViewStyle> }) {
  return <View style={[{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }, style]} />;
}

export function Empty({ icon, title, body, action, onAction }: { icon: IconName; title: string; body: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={22} color={colors.muted} />
      </View>
      <T v="heading" style={{ textAlign: 'center' }}>{title}</T>
      <T v="small" style={{ textAlign: 'center', marginTop: 4, maxWidth: 260 }}>{body}</T>
      {action && onAction ? <Button label={action} icon="plus" variant="secondary" onPress={onAction} style={{ marginTop: space.lg }} /> : null}
    </View>
  );
}

export function CategoryDot({ color, size = 8 }: { color: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: 1.5, backgroundColor: color }} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: space.xxl,
    marginBottom: space.md,
  },
  btn: {
    height: 48,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  btnLabel: { fontFamily: fonts.bold, fontSize: 15, letterSpacing: -0.1 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: {
    height: 50,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md + 2,
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 16,
  },
  chip: {
    height: 36,
    paddingHorizontal: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipLabel: { fontFamily: fonts.semibold, fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: space.xxl, paddingHorizontal: space.lg },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.md,
  },
});
