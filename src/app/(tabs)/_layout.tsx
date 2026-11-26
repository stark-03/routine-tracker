import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, IconName } from '../../components/Icon';
import { tap } from '../../components/ui';
import { colors, fonts, space } from '../../lib/theme';

const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Today', icon: 'today' },
  plan: { label: 'Plan', icon: 'calendar' },
  review: { label: 'Review', icon: 'chart' },
  settings: { label: 'Settings', icon: 'settings' },
};

function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route, i) => {
        const meta = TABS[route.name];
        if (!meta) return null;
        const focused = state.index === i;
        const color = focused ? colors.accent : colors.muted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={meta.label}
            onPress={() => {
              if (!focused) {
                tap();
                navigateToTab(route.key);
              }
            }}
            style={styles.tab}
          >
            <View style={[styles.indicator, focused && { backgroundColor: colors.accent }]} />
            <Icon name={meta.icon} size={22} color={color} strokeWidth={focused ? 2.2 : 1.9} />
            <Text style={[styles.label, { color }]}>{meta.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="plan" />
      <Tabs.Screen name="review" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: '#0F1014',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 2,
  },
  tab: { flex: 1, alignItems: 'center', paddingTop: space.sm, gap: 4 },
  indicator: { position: 'absolute', top: -3, width: 28, height: 2, borderRadius: 1, backgroundColor: 'transparent' },
  label: { fontFamily: fonts.semibold, fontSize: 11 },
});
