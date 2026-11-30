import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFonts } from 'expo-font';
import { Oswald_600SemiBold } from '@expo-google-fonts/oswald/600SemiBold';
import { Oswald_700Bold } from '@expo-google-fonts/oswald/700Bold';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';

import { C } from './src/theme';
import { DEFAULT_TIMER, short } from './src/engine';
import useTabata from './src/useTabata';
import RunScreen from './src/RunScreen';
import SetupScreen from './src/SetupScreen';
import { Sheet } from './src/Sheet';
import { Gear, Stopwatch } from './src/Icons';
import { APP_VERSION, checkForUpdate } from './src/update';

const KEY = 'tabata.v1';

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const [fontsLoaded] = useFonts({ Oswald_600SemiBold, Oswald_700Bold });
  const [store, setStore] = useState({ timers: [DEFAULT_TIMER], cur: 0 });
  const [view, setView] = useState('run'); // 'run' | 'setup'
  const [listOpen, setListOpen] = useState(false);
  const timer = store.timers[store.cur] ?? store.timers[0];

  // ---- 저장소 ----
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        const d = v && JSON.parse(v);
        if (d?.timers?.length) setStore(d);
      })
      .catch(() => {});
  }, []);
  const persist = (next) => {
    setStore(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };

  // ---- 소리 · 진동 ----
  const sCount = useAudioPlayer(require('./assets/sounds/count.wav'));
  const sWork = useAudioPlayer(require('./assets/sounds/work.wav'));
  const sRest = useAudioPlayer(require('./assets/sounds/rest.wav'));
  const sDone = useAudioPlayer(require('./assets/sounds/done.wav'));
  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});
  }, []);
  const play = (p) => {
    try {
      p.seekTo(0);
      p.play();
    } catch (e) {}
  };

  const onEvent = useCallback(
    (type, phase) => {
      if (type === 'count') {
        play(sCount);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      } else if (type === 'phase') {
        play(phase.k === 'work' ? sWork : sRest);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      } else if (type === 'done') {
        play(sDone);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    },
    [sCount, sWork, sRest, sDone]
  );

  const engine = useTabata(timer, onEvent);

  // 운동 중에는 화면이 꺼지지 않게
  useEffect(() => {
    if (engine.running) activateKeepAwakeAsync('tabata').catch(() => {});
    else Promise.resolve(deactivateKeepAwake('tabata')).catch(() => {});
  }, [engine.running]);

  // ---- 토스트 ----
  const [msg, setMsg] = useState('');
  const fade = useRef(new Animated.Value(0)).current;
  const tt = useRef(null);
  const toast = (m) => {
    setMsg(m);
    clearTimeout(tt.current);
    Animated.timing(fade, { toValue: 1, duration: 150, useNativeDriver: true }).start();
    tt.current = setTimeout(
      () => Animated.timing(fade, { toValue: 0, duration: 200, useNativeDriver: true }).start(),
      1600
    );
  };

  // ---- 업데이트 확인 ----
  const [update, setUpdate] = useState(null);
  useEffect(() => {
    const t = setTimeout(() => {
      checkForUpdate().then((r) => r.status === 'new' && setUpdate(r));
    }, 1500);
    return () => clearTimeout(t);
  }, []);
  const manualCheck = async () => {
    toast('업데이트 확인 중…');
    const r = await checkForUpdate();
    if (r.status === 'new') setUpdate(r);
    else if (r.status === 'latest') toast(`최신 버전이에요 (v${APP_VERSION})`);
    else if (r.status === 'off') toast('업데이트 확인은 GitHub에서 빌드한 앱에서 돼요');
    else toast(`확인하지 못했어요 (${r.reason || '알 수 없음'})`);
  };

  const goSetup = () => {
    engine.pause();
    setView('setup');
  };

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: C.bg }} />;

  return (
    <SafeAreaView style={s.app} edges={['top', 'bottom']}>
      <StatusBar style="light" />

      {view === 'run' ? (
        <RunScreen
          name={timer.name}
          engine={engine}
          onList={() => setListOpen(true)}
        />
      ) : (
        <SetupScreen
          key={store.cur + ':' + timer.name}
          initial={timer}
          toast={toast}
          version={APP_VERSION}
          onCheckUpdate={manualCheck}
          onCancel={() => setView('run')}
          onSave={(t) => {
            const timers = store.timers.slice();
            timers[store.cur] = t;
            persist({ ...store, timers });
            setView('run');
            toast('저장했어요');
          }}
          onAdd={(t) => {
            const timers = [...store.timers, t];
            persist({ timers, cur: timers.length - 1 });
          }}
        />
      )}

      {/* 하단 탭 바 */}
      <View style={s.tabs}>
        <Tab label="타바타" on={view === 'run'} onPress={() => setView('run')} Icon={Stopwatch} />
        <Tab label="설정" on={view === 'setup'} onPress={() => view !== 'setup' && goSetup()} Icon={Gear} />
      </View>

      {/* 저장된 타이머 목록 */}
      <Sheet visible={listOpen} title="저장된 타이머" onCancel={() => setListOpen(false)}>
        <ScrollView style={{ maxHeight: 420 }}>
          {store.timers.map((t, i) => (
            <View key={i} style={s.li}>
              <Pressable
                style={{ flex: 1, paddingVertical: 12 }}
                onPress={() => {
                  persist({ ...store, cur: i });
                  setListOpen(false);
                  toast(`'${t.name}' 타이머`);
                }}
              >
                <Text style={[s.liName, i === store.cur && { color: C.y }]}>{t.name}</Text>
                <Text style={s.liSub}>
                  {short(t.work)} 운동 · {short(t.rest)} 휴식 · {t.rounds}라운드 × {t.cycles}사이클
                </Text>
              </Pressable>
              {store.timers.length > 1 && (
                <Pressable
                  style={s.del}
                  onPress={() => {
                    const timers = store.timers.filter((_, j) => j !== i);
                    const cur = store.cur >= i && store.cur > 0 ? store.cur - 1 : store.cur;
                    persist({ timers, cur: Math.min(cur, timers.length - 1) });
                  }}
                >
                  <Text style={s.delText}>삭제</Text>
                </Pressable>
              )}
            </View>
          ))}
        </ScrollView>
      </Sheet>

      {/* 새 버전 안내 */}
      <Sheet
        visible={!!update}
        title="새 버전이 있어요"
        okLabel="다운로드"
        onCancel={() => setUpdate(null)}
        onOk={() => {
          Linking.openURL(update.url).catch(() => toast('링크를 열지 못했어요'));
          setUpdate(null);
        }}
      >
        {update && (
          <View style={{ padding: 18, gap: 8 }}>
            <Text style={s.updVer}>
              v{APP_VERSION} → v{update.version}
            </Text>
            {update.notes ? <Text style={s.updNotes} numberOfLines={8}>{update.notes}</Text> : null}
            <Text style={s.updHelp}>
              다운로드한 APK를 열어 설치하면 저장된 타이머는 그대로 두고 업데이트돼요.
            </Text>
          </View>
        )}
      </Sheet>

      <Animated.View pointerEvents="none" style={[s.toast, { opacity: fade }]}>
        <Text style={s.toastText}>{msg}</Text>
      </Animated.View>
    </SafeAreaView>
  );
}

function Tab({ label, on, onPress, Icon }) {
  const color = on ? '#fff' : C.mute;
  return (
    <Pressable onPress={onPress} style={s.tab} accessibilityRole="tab" accessibilityState={{ selected: !!on }}>
      <Icon size={28} color={color} hole={C.bg} />
      <Text style={[s.tabText, { color }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  app: { flex: 1, backgroundColor: C.bg },
  tabs: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.line,
    backgroundColor: C.bg,
    paddingTop: 6,
    paddingBottom: 4,
  },
  tab: { flex: 1, alignItems: 'center', minHeight: 48, gap: 2 },
  tabText: { fontSize: 12, fontWeight: '700' },
  li: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  liName: { color: '#fff', fontSize: 19, fontWeight: '900' },
  liSub: { color: C.sub, fontSize: 14, fontWeight: '700', marginTop: 2 },
  del: { paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' },
  delText: { color: C.r, fontWeight: '700', fontSize: 16 },
  toast: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    backgroundColor: '#3a3a3c',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  updVer: { color: C.y, fontSize: 24, fontWeight: '900' },
  updNotes: { color: '#ddd', fontSize: 15, lineHeight: 21 },
  updHelp: { color: C.sub, fontSize: 14, fontWeight: '700' },
  toastText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
