import React, { useEffect, useRef } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, NUM_SEMI } from './theme';

/** 아래에서 올라오는 시트 (취소 / 제목 / 완료) */
export function Sheet({ visible, title, onCancel, onOk, okLabel = '완료', children }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={s.scrim} onPress={onCancel} accessibilityLabel="닫기" />
        <View style={[s.card, { paddingBottom: 14 + insets.bottom }]}>
          <View style={s.head}>
            <Pressable onPress={onCancel} hitSlop={10} style={s.hbtn}>
              <Text style={s.cancel}>취소</Text>
            </Pressable>
            <Text style={s.title}>{title}</Text>
            <Pressable onPress={onOk || onCancel} hitSlop={10} style={[s.hbtn, { alignItems: 'flex-end' }]}>
              <Text style={s.ok}>{onOk ? okLabel : '닫기'}</Text>
            </Pressable>
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const ITEM = 44;

/** iOS 스타일 휠 피커. valueRef.current 에 현재 선택값이 들어간다. */
export function Wheel({ values, initial, valueRef, format = String, unit }) {
  const sv = useRef(null);
  const startIdx = Math.max(0, values.indexOf(initial));

  useEffect(() => {
    valueRef.current = values[startIdx];
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = (e) => {
    const i = Math.round(e.nativeEvent.contentOffset.y / ITEM);
    valueRef.current = values[Math.max(0, Math.min(values.length - 1, i))];
  };

  return (
    <View style={s.wcol}>
      <ScrollView
        ref={sv}
        style={s.wheel}
        contentContainerStyle={{ paddingVertical: ITEM * 2 }}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM}
        decelerationRate="fast"
        scrollEventThrottle={16}
        onScroll={onScroll}
        onLayout={() => sv.current?.scrollTo({ y: startIdx * ITEM, animated: false })}
      >
        {values.map((v) => (
          <View key={v} style={s.item}>
            <Text style={s.itemText}>{format(v)}</Text>
          </View>
        ))}
      </ScrollView>
      {unit ? <Text style={s.unit}>{unit}</Text> : null}
    </View>
  );
}

export function Wheels({ children }) {
  return (
    <View style={s.wheels}>
      <View pointerEvents="none" style={s.band} />
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  card: { backgroundColor: '#2a2a2d', borderTopLeftRadius: 18, borderTopRightRadius: 18 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  hbtn: { flex: 1, minHeight: 44, justifyContent: 'center' },
  cancel: { color: C.mute, fontSize: 17, fontWeight: '700' },
  ok: { color: C.g, fontSize: 17, fontWeight: '700' },
  title: { color: '#fff', fontSize: 18, fontWeight: '900' },
  wheels: { flexDirection: 'row', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  band: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: 12 + ITEM * 2,
    height: ITEM,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  wcol: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 6 },
  wheel: { height: ITEM * 5, width: 86 },
  item: { height: ITEM, alignItems: 'center', justifyContent: 'center' },
  itemText: { color: '#fff', fontSize: 30, fontFamily: NUM_SEMI, includeFontPadding: false },
  unit: { color: '#aaa', fontWeight: '700', fontSize: 16, width: 22 },
});
