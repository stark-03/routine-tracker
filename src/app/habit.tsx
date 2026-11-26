import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { FormSheet, formGap } from '../components/layout';
import { Field, tap } from '../components/ui';
import { CategoryPicker, DayPicker, FieldLabel } from '../components/pickers';
import { useStore } from '../lib/store';
import type { Category, Weekday } from '../lib/types';
import { todayKey } from '../lib/dates';

export default function HabitScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { state, saveHabit, archiveHabit } = useStore();
  const existing = id ? state.habits.find((h) => h.id === id) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [category, setCategory] = useState<Category>(existing?.category ?? 'health');
  const [days, setDays] = useState<Weekday[]>(existing?.days ?? [0, 1, 2, 3, 4, 5, 6]);

  return (
    <FormSheet
      title={existing ? 'Edit habit' : 'New habit'}
      saveLabel={existing ? 'Save changes' : 'Add habit'}
      canSave={name.trim().length > 0 && days.length > 0}
      onSave={() => {
        tap('success');
        saveHabit({ id: existing?.id, name: name.trim(), category, days, createdAt: existing?.createdAt ?? todayKey() });
        router.back();
      }}
      onDelete={
        existing
          ? () =>
              Alert.alert('Remove this habit?', 'Past check-ins stay in your history, but it stops showing up from today.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Remove',
                  style: 'destructive',
                  onPress: () => {
                    archiveHabit(existing.id);
                    router.back();
                  },
                },
              ])
          : undefined
      }
    >
      <Field label="Habit" value={name} onChangeText={setName} placeholder="e.g. 20 push-ups" autoFocus={!existing} />
      <View style={formGap}>
        <FieldLabel>Repeat on</FieldLabel>
        <DayPicker value={days} onChange={setDays} />
      </View>
      <View style={formGap}>
        <FieldLabel>Area</FieldLabel>
        <CategoryPicker value={category} onChange={setCategory} />
      </View>
    </FormSheet>
  );
}
