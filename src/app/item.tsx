import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { FormSheet, formGap } from '../components/layout';
import { Field, ToggleRow, Card, tap, Chip } from '../components/ui';
import { CategoryPicker, FieldLabel, Segmented, TimePicker } from '../components/pickers';
import { useStore } from '../lib/store';
import type { Category } from '../lib/types';
import { addDaysKey, dayShort, fromKey, fromMinutes, relativeDayLabel, todayKey, toMinutes } from '../lib/dates';
import { space } from '../lib/theme';

type When = 'anytime' | 'timed';

function chipLabel(k: string, today: string): string {
  const rel = relativeDayLabel(k, today);
  if (rel === 'Today' || rel === 'Tomorrow' || rel === 'Yesterday') return rel;
  const d = fromKey(k);
  return `${dayShort(d.getDay())} ${d.getDate()}`;
}

export default function ItemScreen() {
  const params = useLocalSearchParams<{ id?: string; date?: string }>();
  const { state, saveItem, deleteItem } = useStore();
  const existing = params.id ? state.items.find((i) => i.id === params.id) : undefined;
  const today = todayKey();

  const [title, setTitle] = useState(existing?.title ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [category, setCategory] = useState<Category>(existing?.category ?? 'octet');
  const [date, setDate] = useState(existing?.date ?? params.date ?? today);
  const [when, setWhen] = useState<When>(existing?.start ? 'timed' : existing ? 'anytime' : 'timed');
  const [start, setStart] = useState(existing?.start ?? '10:00');
  const [duration, setDuration] = useState(existing?.start && existing?.end ? (toMinutes(existing.end) - toMinutes(existing.start) + 1440) % 1440 || 60 : 60);
  const [remind, setRemind] = useState(existing?.remind ?? true);

  const dateChoices = Array.from({ length: 14 }, (_, i) => addDaysKey(today, i));
  if (!dateChoices.includes(date)) dateChoices.unshift(date);

  const save = () => {
    tap('success');
    saveItem({
      id: existing?.id,
      title: title.trim(),
      note: note.trim() || undefined,
      category,
      date,
      start: when === 'timed' ? start : undefined,
      end: when === 'timed' ? fromMinutes(toMinutes(start) + duration) : undefined,
      done: existing?.done ?? false,
      remind: when === 'timed' && remind,
    });
    router.back();
  };

  return (
    <FormSheet
      title={existing ? 'Edit plan' : 'Plan something'}
      onSave={save}
      canSave={title.trim().length > 0}
      saveLabel={existing ? 'Save changes' : 'Add to plan'}
      onDelete={
        existing
          ? () =>
              Alert.alert('Delete this item?', existing.title, [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    deleteItem(existing.id);
                    router.back();
                  },
                },
              ])
          : undefined
      }
    >
      <Field label="What" value={title} onChangeText={setTitle} placeholder="Client call, ship landing page, gym..." autoFocus={!existing} returnKeyType="done" />

      <View style={formGap}>
        <FieldLabel>Day</FieldLabel>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {dateChoices.slice(0, 9).map((k) => (
            <Chip key={k} label={chipLabel(k, today)} active={k === date} onPress={() => setDate(k)} />
          ))}
        </View>
      </View>

      <View style={formGap}>
        <FieldLabel>When</FieldLabel>
        <Segmented<When>
          value={when}
          onChange={setWhen}
          options={[
            { value: 'timed', label: 'At a time' },
            { value: 'anytime', label: 'Anytime' },
          ]}
        />
        {when === 'timed' ? (
          <View style={{ marginTop: space.md, gap: space.md }}>
            <TimePicker value={start} onChange={setStart} />
            <View>
              <FieldLabel>Duration</FieldLabel>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {[15, 30, 45, 60, 90, 120, 180, 240].map((d) => (
                  <Chip key={d} label={d < 60 ? `${d}m` : `${d / 60}h`} active={duration === d} onPress={() => setDuration(d)} />
                ))}
              </View>
            </View>
          </View>
        ) : null}
      </View>

      <View style={formGap}>
        <FieldLabel>Area</FieldLabel>
        <CategoryPicker value={category} onChange={setCategory} />
      </View>

      <Field label="Notes" value={note} onChangeText={setNote} placeholder="Optional details" multiline />

      {when === 'timed' ? (
        <Card style={{ paddingVertical: space.xs }}>
          <ToggleRow title="Remind me" subtitle="10 minutes before it starts" value={remind} onChange={setRemind} />
        </Card>
      ) : null}
    </FormSheet>
  );
}
