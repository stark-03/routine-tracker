import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Page } from '../components/layout';
import { IconButton, Button } from '../components/ui';
import { Segmented } from '../components/pickers';
import { AgendaRow } from '../components/rows';
import { useStore } from '../lib/store';
import { space } from '../lib/theme';
import { toMinutes } from '../lib/dates';
import type { Weekday } from '../lib/types';

type Group = 'weekdays' | 'sat' | 'sun';
const GROUP_DAY: Record<Group, Weekday> = { weekdays: 1, sat: 6, sun: 0 };

export default function RoutineScreen() {
  const { state } = useStore();
  const [group, setGroup] = useState<Group>('weekdays');
  const day = GROUP_DAY[group];
  const blocks = state.blocks.filter((b) => b.days.includes(day)).sort((a, b) => toMinutes(a.start) - toMinutes(b.start));

  return (
    <Page title="Daily schedule" subtitle="Your repeating routine. Shows on Today and in Plan." right={<IconButton name="plus" label="Add block" onPress={() => router.push('/block')} />}>
      <View style={{ marginTop: space.lg, marginBottom: space.md }}>
        <Segmented<Group>
          value={group}
          onChange={setGroup}
          options={[
            { value: 'weekdays', label: 'Mon–Fri' },
            { value: 'sat', label: 'Saturday' },
            { value: 'sun', label: 'Sunday' },
          ]}
        />
      </View>
      <View style={{ marginHorizontal: -space.md }}>
        {blocks.map((b) => (
          <AgendaRow
            key={b.id}
            state="upcoming"
            entry={{ key: b.id, source: 'routine', id: b.id, title: b.title, note: b.note, category: b.category, start: b.start, end: b.end }}
            onPress={() => router.push({ pathname: '/block', params: { id: b.id } })}
          />
        ))}
      </View>
      <Button label="Add block" icon="plus" variant="secondary" style={{ marginTop: space.lg }} onPress={() => router.push('/block')} />
    </Page>
  );
}
