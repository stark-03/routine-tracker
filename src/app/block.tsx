import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { FormSheet, formGap } from '../components/layout';
import { Field, tap } from '../components/ui';
import { CategoryPicker, DayPicker, FieldLabel, TimePicker } from '../components/pickers';
import { useStore } from '../lib/store';
import type { Category, Weekday } from '../lib/types';

export default function BlockScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { state, saveBlock, deleteBlock } = useStore();
  const existing = id ? state.blocks.find((b) => b.id === id) : undefined;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [category, setCategory] = useState<Category>(existing?.category ?? 'octet');
  const [days, setDays] = useState<Weekday[]>(existing?.days ?? [1, 2, 3, 4, 5]);
  const [start, setStart] = useState(existing?.start ?? '09:00');
  const [end, setEnd] = useState(existing?.end ?? '10:00');

  return (
    <FormSheet
      title={existing ? 'Edit routine block' : 'New routine block'}
      saveLabel={existing ? 'Save changes' : 'Add block'}
      canSave={title.trim().length > 0 && days.length > 0}
      onSave={() => {
        tap('success');
        saveBlock({ id: existing?.id, title: title.trim(), note: note.trim() || undefined, category, days, start, end });
        router.back();
      }}
      onDelete={
        existing
          ? () =>
              Alert.alert('Delete this block?', existing.title, [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    deleteBlock(existing.id);
                    router.back();
                  },
                },
              ])
          : undefined
      }
    >
      <Field label="Block" value={title} onChangeText={setTitle} placeholder="e.g. Octet deep work" autoFocus={!existing} />
      <View style={formGap}>
        <FieldLabel>Starts</FieldLabel>
        <TimePicker value={start} onChange={setStart} />
      </View>
      <View style={formGap}>
        <FieldLabel>Ends</FieldLabel>
        <TimePicker value={end} onChange={setEnd} />
      </View>
      <View style={formGap}>
        <FieldLabel>Repeat on</FieldLabel>
        <DayPicker value={days} onChange={setDays} />
      </View>
      <View style={formGap}>
        <FieldLabel>Area</FieldLabel>
        <CategoryPicker value={category} onChange={setCategory} />
      </View>
      <Field label="Note" value={note} onChangeText={setNote} placeholder="Shown when this block is live" multiline />
    </FormSheet>
  );
}
