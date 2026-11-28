import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { C, NUM_SEMI } from './theme';
import { short } from './engine';
import { Chevron, Stopwatch } from './Icons';
import { Sheet, Wheel, Wheels } from './Sheet';

const ROWS = [
  { k: 'prep', t: '준비', s: () => '시작하기 전 카운트다운', c: C.y, time: true, min: 0 },
  { k: 'work', t: '운동', s: () => '오래 운동하기', c: C.g, time: true, min: 1 },
  { k: 'rest', t: '휴식', s: () => '오래 휴식하기', c: C.r, time: true, min: 0 },
  { k: 'rounds', t: '라운드', s: () => '1라운드는 운동 + 휴식입니다', c: C.b, min: 1, max: 99, unit: '회' },
  { k: 'cycles', t: '사이클', s: (d) => `1사이클은 ${d.rounds} 라운드입니다`, c: C.y, min: 1, max: 99, unit: '번' },
  { k: 'cycleRest', t: '사이클 사이에 휴식', s: () => '회복 간격', c: C.y, time: true, min: 0 },
];

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const p2 = (n) => String(n).padStart(2, '0');
const M60 = range(0, 59);

/** 설정 페이지: 취소 / 이름 / 저장, 인터벌 항목 목록, 새 타이머 추가 */
export default function SetupScreen({ initial, onCancel, onSave, onAdd, toast, version, onCheckUpdate }) {
  const [draft, setDraft] = useState(initial);
  const [edit, setEdit] = useState(null); // ROWS 항목
  const [nameMode, setNameMode] = useState(null); // 'rename' | 'add'
  const [nameText, setNameText] = useState('');
  const [hint, setHint] = useState('');
  const mRef = useRef(0);
  const sRef = useRef(0);
  const nRef = useRef(1);

  const openEdit = (r) => {
    setHint(r.time && r.min ? `최소 ${r.min}초` : '');
    setEdit(r);
  };

  const confirmEdit = () => {
    const r = edit;
    if (r.time) {
      const v = mRef.current * 60 + sRef.current;
      if (v < r.min) {
        setHint(`${r.t} 시간은 최소 ${r.min}초예요`);
        return;
      }
      setDraft((d) => ({ ...d, [r.k]: v }));
    } else {
      setDraft((d) => ({ ...d, [r.k]: nRef.current }));
    }
    setEdit(null);
  };

  const openName = (mode) => {
    setNameMode(mode);
    setNameText(mode === 'rename' ? draft.name : '');
  };

  const confirmName = () => {
    const n = nameText.trim();
    if (!n) return;
    if (nameMode === 'rename') setDraft((d) => ({ ...d, name: n }));
    else {
      const t = { ...draft, name: n };
      onAdd(t);
      setDraft(t);
      toast(`'${n}' 타이머를 추가했어요`);
    }
    setNameMode(null);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={s.head}>
        <Pressable onPress={onCancel} style={s.hbtn} hitSlop={8}>
          <Text style={s.cancel}>취소</Text>
        </Pressable>
        <Pressable onPress={() => openName('rename')} style={s.titleBtn} accessibilityLabel="타이머 이름 바꾸기">
          <Text style={s.title} numberOfLines={1}>{draft.name}</Text>
        </Pressable>
        <Pressable onPress={() => onSave(draft)} style={[s.hbtn, { alignItems: 'flex-end' }]} hitSlop={8}>
          <Text style={s.save}>저장</Text>
        </Pressable>
      </View>
      <View style={s.seg}>
        <Text style={s.segText}>인터벌</Text>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 16 }}>
        {ROWS.map((r, i) => (
          <Pressable
            key={r.k}
            onPress={() => openEdit(r)}
            style={({ pressed }) => [s.row, i < ROWS.length - 1 && s.rowLine, pressed && { backgroundColor: '#ffffff08' }]}
          >
            <View style={{ flex: 1 }}>
              <View style={s.rt}>
                <View style={[s.dot, { backgroundColor: r.c }]} />
                <Text style={s.rtText}>{r.t}</Text>
              </View>
              <Text style={s.rs}>{r.s(draft)}</Text>
            </View>
            <Text style={s.rv}>{r.time ? short(draft[r.k]) : draft[r.k]}</Text>
            <Chevron color="#77777b" />
          </Pressable>
        ))}

        <Pressable onPress={() => openName('add')} style={({ pressed }) => [s.add, pressed && { opacity: 0.8 }]}>
          <Stopwatch size={30} color="#fff" hole={C.btn} />
          <Text style={s.addText}>새 타이머 추가</Text>
        </Pressable>

        <Pressable onPress={onCheckUpdate} style={s.ver} hitSlop={6}>
          <Text style={s.verText}>
            버전 {version} · <Text style={{ color: C.g }}>업데이트 확인</Text>
          </Text>
        </Pressable>
      </ScrollView>

      {/* 값 편집 시트 */}
      <Sheet visible={!!edit} title={edit?.t ?? ''} onCancel={() => setEdit(null)} onOk={confirmEdit}>
        {edit && (
          <>
            {edit.time ? (
              <Wheels>
                <Wheel values={M60} initial={Math.floor(draft[edit.k] / 60)} valueRef={mRef} format={p2} unit="분" />
                <Wheel values={M60} initial={draft[edit.k] % 60} valueRef={sRef} format={p2} unit="초" />
              </Wheels>
            ) : (
              <Wheels>
                <Wheel values={range(edit.min, edit.max)} initial={draft[edit.k]} valueRef={nRef} unit={edit.unit} />
              </Wheels>
            )}
            <Text style={s.hint}>{edit.time ? hint : edit.s(draft)}</Text>
          </>
        )}
      </Sheet>

      {/* 이름 시트 */}
      <Sheet
        visible={!!nameMode}
        title={nameMode === 'add' ? '새 타이머' : '타이머 이름'}
        onCancel={() => setNameMode(null)}
        onOk={confirmName}
      >
        <View style={{ padding: 16 }}>
          <TextInput
            value={nameText}
            onChangeText={setNameText}
            placeholder="예: 아침 타바타"
            placeholderTextColor={C.sub}
            maxLength={20}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={confirmName}
            style={s.input}
          />
        </View>
      </Sheet>
    </View>
  );
}

const s = StyleSheet.create({
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    minHeight: 58,
    backgroundColor: C.bar,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  hbtn: { flex: 1, minHeight: 44, justifyContent: 'center' },
  titleBtn: { maxWidth: '50%', minHeight: 44, justifyContent: 'center' },
  cancel: { color: C.mute, fontSize: 22, fontWeight: '900' },
  title: { color: '#fff', fontSize: 22, fontWeight: '900' },
  save: { color: C.g, fontSize: 22, fontWeight: '900' },
  seg: { backgroundColor: C.bar, alignItems: 'center', paddingTop: 10, paddingBottom: 14 },
  segText: { color: '#55555a', fontSize: 24, fontWeight: '900' },
  row: { flexDirection: 'row', alignItems: 'center', marginLeft: 18, paddingVertical: 14, paddingRight: 14, gap: 10 },
  rowLine: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  rt: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dot: { width: 20, height: 20, borderRadius: 10 },
  rtText: { color: '#fff', fontSize: 24, fontWeight: '900' },
  rs: { color: C.sub, fontSize: 16, fontWeight: '700', marginTop: 4 },
  rv: { color: '#fff', fontFamily: NUM_SEMI, fontSize: 44, includeFontPadding: false },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 12,
    minHeight: 62,
    borderRadius: 22,
    backgroundColor: C.btn,
  },
  addText: { color: '#fff', fontSize: 22, fontWeight: '900' },
  ver: { alignSelf: 'center', marginTop: 18, minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 },
  verText: { color: C.sub, fontSize: 14, fontWeight: '700' },
  hint: { color: C.sub, fontSize: 14, textAlign: 'center', paddingHorizontal: 16, minHeight: 20 },
  input: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.btn,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
});
