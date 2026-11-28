import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { C, NUM, PHASE } from './theme';
import { clock, mmss, totalSeconds } from './engine';
import { Dial, Pause, Play } from './Icons';

/** 동작 페이지: 현재 단계(큰 색 블록) · 다음 단계 · 남은 라운드/사이클 · 시작 버튼 */
export default function RunScreen({ name, engine, onList }) {
  const { width, height } = useWindowDimensions();
  const { phase, next, sec, remaining, running, done, fresh, seq } = engine;

  const curKey = done ? 'done' : phase?.k ?? 'prep';
  const cur = PHASE[curKey];
  const nx = next ? PHASE[next.k] : null;

  const big = Math.min(width * 0.37, height * 0.22);
  const label = Math.min(width * 0.17, height * 0.09);
  const nextNum = Math.min(width * 0.17, height * 0.08);
  const ring = Math.min(width * 0.26, 116);

  const playLabel = running ? '일시정지' : done ? '다시' : fresh ? '시작' : '계속';

  return (
    <View style={{ flex: 1 }}>
      {/* 상단 바 */}
      <View style={s.head}>
        <View style={s.icon} />
        <View style={s.titleBox}>
          <Text style={s.name} numberOfLines={1}>{name}</Text>
          <Text style={s.total}>{clock(remaining)}</Text>
        </View>
        <Pressable onPress={onList} style={s.icon} accessibilityLabel="저장된 타이머" hitSlop={6}>
          <Dial color={C.y} />
        </Pressable>
      </View>

      {/* 현재 단계 */}
      <View style={[s.cur, { backgroundColor: cur.color }]} accessibilityLiveRegion="polite">
        <Text style={[s.curLabel, { fontSize: label, lineHeight: label * 1.15 }]}>{cur.label}</Text>
        <Text style={[s.curTime, { fontSize: big, lineHeight: big * 1.12 }]} adjustsFontSizeToFit numberOfLines={1}>
          {mmss(sec)}
        </Text>
      </View>

      {/* 다음 단계 */}
      <View style={[s.next, { backgroundColor: nx ? nx.color : C.b }]}>
        <Text style={s.nextLabel}>{nx ? (next.k === 'done' ? '끝' : nx.label) : '수고했어요!'}</Text>
        <Text style={[s.nextTime, { fontSize: nextNum, lineHeight: nextNum * 1.15 }]}>
          {mmss(nx ? next.d : totalSeconds(seq))}
        </Text>
      </View>

      {/* 컨트롤 */}
      <View style={s.ctrl}>
        <View style={s.stat}>
          <Text style={[s.statNum, { color: C.b }]}>{done ? 0 : phase?.r ?? 0}</Text>
          <Text style={s.statLabel}>남은 라운드</Text>
        </View>
        <Pressable
          onPress={running ? engine.pause : engine.start}
          style={({ pressed }) => [s.play, pressed && { opacity: 0.8 }]}
          accessibilityRole="button"
          accessibilityLabel={playLabel}
        >
          <View style={[s.ring, { width: ring, height: ring, borderRadius: ring / 2 }]}>
            <View style={[s.ringInner, { borderRadius: ring / 2 }]}>
              {running ? <Pause size={ring * 0.38} color={C.dark} /> : <Play size={ring * 0.38} color={C.dark} />}
            </View>
          </View>
          <Text style={s.playLabel}>{playLabel}</Text>
        </Pressable>
        <View style={s.stat}>
          <Text style={[s.statNum, { color: C.y }]}>{done ? 0 : phase?.c ?? 0}</Text>
          <Text style={s.statLabel}>남은 사이클</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.bar,
    paddingHorizontal: 10,
    paddingTop: 6,
    paddingBottom: 10,
    zIndex: 2,
  },
  icon: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  titleBox: { flex: 1, alignItems: 'center' },
  name: { color: C.y, fontSize: 22, fontWeight: '900' },
  total: { color: C.y, fontSize: 40, fontFamily: NUM, includeFontPadding: false, lineHeight: 46 },
  cur: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  curLabel: { color: C.dark, fontWeight: '900' },
  curTime: { color: C.dark, fontFamily: NUM, includeFontPadding: false, fontVariant: ['tabular-nums'] },
  next: { alignItems: 'center', paddingVertical: 10 },
  nextLabel: { color: C.dark, fontWeight: '900', fontSize: 26 },
  nextTime: { color: C.dark, fontFamily: NUM, includeFontPadding: false },
  ctrl: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingTop: 14, paddingBottom: 10 },
  stat: { flex: 1, alignItems: 'center' },
  statNum: { fontFamily: NUM, fontSize: 64, lineHeight: 74, includeFontPadding: false },
  statLabel: { color: '#fff', fontWeight: '900', fontSize: 20, marginTop: 4 },
  play: { alignItems: 'center', paddingHorizontal: 6 },
  ring: { backgroundColor: C.y, padding: 7 },
  ringInner: { flex: 1, borderWidth: 3, borderColor: C.dark, alignItems: 'center', justifyContent: 'center' },
  playLabel: { color: C.y, fontWeight: '900', fontSize: 28, marginTop: 4 },
});
