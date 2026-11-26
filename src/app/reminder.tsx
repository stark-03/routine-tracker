import React, { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { FormSheet, formGap } from '../components/layout';
import { Field, tap } from '../components/ui';
import { DayPicker, FieldLabel, TimePicker } from '../components/pickers';
import { useStore } from '../lib/store';
import type { Weekday } from '../lib/types';
import { uid } from '../lib/defaults';

export default function ReminderScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { state, saveReminder } = useStore();
  const existing = id ? state.reminders.find((r) => r.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [body, setBody] = useState(existing?.body ?? '');
  const [time, setTime] = useState(existing?.time ?? '09:00');
  const [days, setDays] = useState<Weekday[]>(existing?.days ?? [1, 2, 3, 4, 5]);

  return (
    <FormSheet
      title={existing ? 'Edit reminder' : 'New reminder'}
      saveLabel={existing ? 'Save changes' : 'Add reminder'}
      canSave={title.trim().length > 0 && days.length > 0}
      onSave={() => {
        tap('success');
        saveReminder({ id: existing?.id ?? uid('r'), title: title.trim(), body: body.trim(), time, days, enabled: existing?.enabled ?? true });
        router.back();
      }}
    >
      <Field label="Title" value={title} onChangeText={setTitle} placeholder="e.g. Hard stop" autoFocus={!existing} />
      <Field label="Message" value={body} onChangeText={setBody} placeholder="What should it say?" />
      <View style={formGap}>
        <FieldLabel>Time</FieldLabel>
        <TimePicker value={time} onChange={setTime} />
      </View>
      <View style={formGap}>
        <FieldLabel>Repeat on</FieldLabel>
        <DayPicker value={days} onChange={setDays} />
      </View>
    </FormSheet>
  );
}
