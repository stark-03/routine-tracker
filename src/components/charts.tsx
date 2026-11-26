import React, { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { colors, fonts, radius, space } from '../lib/theme';
import type { DayScore, HabitWeekStat } from '../lib/stats';
import { dayShort, formatShortDate, fromKey, todayKey } from '../lib/dates';
import { T } from './ui';

function useWidth(initial = 300) {
  const [w, setW] = useState(initial);
  return [w, (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)] as const;
}

export function ProgressRing({ pct, size = 120, stroke = 10, label, sub }: { pct: number; size?: number; stroke?: number; label?: string; sub?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, pct));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surface3} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.accent}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - clamped)}
          strokeLinecap="butt"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={{ fontFamily: fonts.extrabold, fontSize: size * 0.24, color: colors.text, letterSpacing: -1 }}>
        {label ?? `${Math.round(clamped * 100)}%`}
      </Text>
      {sub ? <Text style={{ fontFamily: fonts.medium, fontSize: 11, color: colors.muted, marginTop: -2 }}>{sub}</Text> : null}
    </View>
  );
}

/** Seven vertical bars, Mon..Sun */
export function DayBars({ days, height = 160 }: { days: DayScore[]; height?: number }) {
  const [width, onLayout] = useWidth();
  const today = todayKey();
  const top = 22;
  const bottom = 26;
  const chartH = height - top - bottom;
  const slot = width / days.length;
  const barW = Math.min(28, slot * 0.56);

  return (
    <View onLayout={onLayout}>
      <Svg width={width} height={height}>
        {[0, 0.5, 1].map((g) => (
          <Line
            key={g}
            x1={0}
            x2={width}
            y1={top + chartH * (1 - g)}
            y2={top + chartH * (1 - g)}
            stroke={colors.border}
            strokeWidth={1}
            strokeDasharray={g === 0 ? undefined : '3 5'}
          />
        ))}
        {days.map((d, i) => {
          const x = slot * i + (slot - barW) / 2;
          const h = d.future ? 0 : Math.max(d.pct > 0 ? 4 : 0, chartH * d.pct);
          const isToday = d.date === today;
          const full = !d.future && d.total > 0 && d.done === d.total;
          const fill = d.future ? colors.surface2 : full ? colors.accent : isToday ? '#E8F79F' : '#A9C24A';
          return (
            <React.Fragment key={d.date}>
              <Rect x={x} y={top} width={barW} height={chartH} rx={2} fill={colors.surface2} />
              {h > 0 ? <Rect x={x} y={top + chartH - h} width={barW} height={h} rx={2} fill={fill} /> : null}
              {!d.future && d.total > 0 ? (
                <SvgText x={x + barW / 2} y={top + chartH - h - 6} fontSize={10} fontFamily={fonts.bold} fill={colors.textDim} textAnchor="middle">
                  {Math.round(d.pct * 100)}
                </SvgText>
              ) : null}
              <SvgText
                x={x + barW / 2}
                y={height - 8}
                fontSize={11}
                fontFamily={isToday ? fonts.extrabold : fonts.semibold}
                fill={isToday ? colors.accent : colors.muted}
                textAnchor="middle"
              >
                {dayShort(fromKey(d.date).getDay()).slice(0, 1)}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

/** Week-over-week completion line */
export function TrendLine({ points, height = 140 }: { points: { weekStart: string; pct: number }[]; height?: number }) {
  const [width, onLayout] = useWidth();
  const padX = 14;
  const top = 18;
  const bottom = 24;
  const chartH = height - top - bottom;
  const step = points.length > 1 ? (width - padX * 2) / (points.length - 1) : 0;
  const xy = points.map((p, i) => [padX + step * i, top + chartH * (1 - p.pct)] as const);
  const line = xy.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L${xy[xy.length - 1][0]} ${top + chartH} L${xy[0][0]} ${top + chartH} Z`;

  return (
    <View onLayout={onLayout}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.accent} stopOpacity={0.28} />
            <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        {[0, 0.5, 1].map((g) => (
          <Line key={g} x1={0} x2={width} y1={top + chartH * (1 - g)} y2={top + chartH * (1 - g)} stroke={colors.border} strokeDasharray={g === 0 ? undefined : '3 5'} />
        ))}
        <Path d={area} fill="url(#trendFill)" />
        <Path d={line} stroke={colors.accent} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
        {xy.map(([x, y], i) => {
          const last = i === xy.length - 1;
          return (
            <React.Fragment key={points[i].weekStart}>
              <Rect x={x - (last ? 5 : 3.5)} y={y - (last ? 5 : 3.5)} width={last ? 10 : 7} height={last ? 10 : 7} rx={1.5} fill={last ? colors.accent : colors.bg} stroke={colors.accent} strokeWidth={2} />
              {last ? (
                <SvgText x={x} y={y - 11} fontSize={11} fontFamily={fonts.extrabold} fill={colors.text} textAnchor="end">
                  {`${Math.round(points[i].pct * 100)}%`}
                </SvgText>
              ) : null}
              <SvgText x={x} y={height - 6} fontSize={10} fontFamily={fonts.semibold} fill={last ? colors.accent : colors.muted} textAnchor={i === 0 ? 'start' : last ? 'end' : 'middle'}>
                {last ? 'This wk' : formatShortDate(points[i].weekStart)}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

/** Habit x day grid for the week */
export function HabitHeatmap({ stats }: { stats: HabitWeekStat[] }) {
  const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return (
    <View>
      <View style={[hm.row, { marginBottom: 6 }]}>
        <View style={{ flex: 1 }} />
        {labels.map((l, i) => (
          <Text key={i} style={[hm.cellLabel]}>{l}</Text>
        ))}
      </View>
      {stats.map((s) => (
        <View key={s.habit.id} style={hm.row}>
          <Text style={hm.name} numberOfLines={1}>{s.habit.name}</Text>
          {s.marks.map((m, i) => (
            <View
              key={i}
              style={[
                hm.cell,
                m === null && { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.surface2 },
                m === false && { backgroundColor: colors.surface3 },
                m === true && { backgroundColor: colors.accent },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

/** Horizontal completion bars per habit, sorted */
export function HabitBars({ stats }: { stats: HabitWeekStat[] }) {
  const sorted = [...stats].filter((s) => s.possible > 0).sort((a, b) => b.pct - a.pct);
  if (!sorted.length) return <T v="small">Nothing scheduled yet this week.</T>;
  return (
    <View style={{ gap: space.md }}>
      {sorted.map((s) => {
        const low = s.pct < 0.5;
        return (
          <View key={s.habit.id}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={hb.name} numberOfLines={1}>{s.habit.name}</Text>
              <Text style={[hb.value, low && { color: colors.danger }]}>
                {s.done}/{s.possible}
              </Text>
            </View>
            <View style={hb.track}>
              <View style={[hb.fill, { width: `${Math.max(s.pct * 100, s.pct > 0 ? 3 : 0)}%`, backgroundColor: low ? colors.danger : colors.accent }]} />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const CELL = 20;
const hm = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 5 },
  name: { flex: 1, fontFamily: fonts.medium, fontSize: 12.5, color: colors.textDim, paddingRight: 6 },
  cellLabel: { width: CELL, textAlign: 'center', fontFamily: fonts.bold, fontSize: 10, color: colors.muted },
  cell: { width: CELL, height: CELL, borderRadius: 2.5 },
});

const hb = StyleSheet.create({
  name: { flex: 1, fontFamily: fonts.medium, fontSize: 13.5, color: colors.text, paddingRight: 8 },
  value: { fontFamily: fonts.bold, fontSize: 13, color: colors.textDim },
  track: { height: 6, backgroundColor: colors.surface2, borderRadius: radius.sm, overflow: 'hidden' },
  fill: { height: 6, borderRadius: radius.sm },
});
