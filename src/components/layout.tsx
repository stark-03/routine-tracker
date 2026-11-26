import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from '../lib/theme';
import { IconButton, T, Button } from './ui';

/** Full-height sheet used for create / edit forms */
export function FormSheet({
  title,
  children,
  onSave,
  saveLabel = 'Save',
  canSave = true,
  onDelete,
}: {
  title: string;
  children: React.ReactNode;
  onSave: () => void;
  saveLabel?: string;
  canSave?: boolean;
  onDelete?: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.header, { paddingTop: (Platform.OS === 'ios' ? space.lg : insets.top + space.md) }]}>
        <IconButton name="close" label="Close" onPress={() => router.back()} />
        <T v="heading" style={{ flex: 1, textAlign: 'center' }} numberOfLines={1}>{title}</T>
        {onDelete ? <IconButton name="trash" label="Delete" color={colors.danger} onPress={onDelete} /> : <View style={{ width: 40 }} />}
      </View>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        <Button label={saveLabel} onPress={onSave} disabled={!canSave} />
      </View>
    </KeyboardAvoidingView>
  );
}

/** Pushed page with a back button */
export function Page({ title, subtitle, children, right }: { title: string; subtitle?: string; children: React.ReactNode; right?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.header, { paddingTop: insets.top + space.md }]}>
        <IconButton name="chevronLeft" label="Back" onPress={() => router.back()} />
        <View style={{ flex: 1 }} />
        {right ?? <View style={{ width: 40 }} />}
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        <T v="display">{title}</T>
        {subtitle ? <T v="small" style={{ marginTop: 4, marginBottom: space.sm }}>{subtitle}</T> : null}
        {children}
      </ScrollView>
    </View>
  );
}

export const formGap = { marginBottom: space.xl };

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingBottom: space.md },
  footer: { paddingHorizontal: space.lg, paddingTop: space.md, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
});
