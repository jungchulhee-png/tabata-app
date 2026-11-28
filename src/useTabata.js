import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildSequence } from './engine';

/**
 * 타이머 엔진. 실제 경과 시간(Date.now)으로 계산하므로
 * 앱이 잠깐 백그라운드에 있다 돌아와도 시간이 밀리지 않는다.
 * onEvent(type, phase): 'count'(3·2·1초), 'phase'(단계 바뀜), 'done'(끝)
 */
export default function useTabata(timer, onEvent) {
  const seq = useMemo(() => buildSequence(timer), [timer]);
  const first = (seq[0]?.d ?? 0) * 1000;

  const [state, setState] = useState({ idx: 0, left: first, running: false, done: false });
  const ref = useRef(state);
  const last = useRef(0);
  const lastSec = useRef(-1);
  const iv = useRef(null);
  const ev = useRef(onEvent);
  ev.current = onEvent;

  const commit = (s) => {
    ref.current = s;
    setState(s);
  };

  const clear = () => {
    if (iv.current) clearInterval(iv.current);
    iv.current = null;
  };

  const reset = useCallback(() => {
    clear();
    lastSec.current = -1;
    commit({ idx: 0, left: (seq[0]?.d ?? 0) * 1000, running: false, done: false });
  }, [seq]);

  // 설정이 바뀌면 처음으로
  useEffect(() => {
    reset();
    return clear;
  }, [reset]);

  const step = useCallback(() => {
    const now = Date.now();
    let { idx, left } = ref.current;
    left -= now - last.current;
    last.current = now;

    while (left <= 0) {
      idx += 1;
      if (idx >= seq.length) {
        clear();
        commit({ idx: seq.length - 1, left: 0, running: false, done: true });
        ev.current?.('done');
        return;
      }
      left += seq[idx].d * 1000;
      lastSec.current = -1;
      ev.current?.('phase', seq[idx]);
    }

    const sec = Math.ceil(left / 1000);
    if (sec !== lastSec.current) {
      if (sec >= 1 && sec <= 3 && lastSec.current !== -1) ev.current?.('count', seq[idx]);
      lastSec.current = sec;
    }
    commit({ idx, left, running: true, done: false });
  }, [seq]);

  const start = useCallback(() => {
    if (!seq.length) return;
    if (ref.current.done) {
      ref.current = { idx: 0, left: (seq[0]?.d ?? 0) * 1000, running: false, done: false };
    }
    last.current = Date.now();
    lastSec.current = Math.ceil(ref.current.left / 1000);
    commit({ ...ref.current, running: true, done: false });
    clear();
    iv.current = setInterval(step, 100);
  }, [seq, step]);

  const pause = useCallback(() => {
    clear();
    commit({ ...ref.current, running: false });
  }, []);

  const sec = state.done ? 0 : Math.max(0, Math.ceil(state.left / 1000));
  let remaining = sec;
  if (!state.done) for (let i = state.idx + 1; i < seq.length; i++) remaining += seq[i].d;

  const fresh = !state.running && !state.done && state.idx === 0 && state.left === first;

  return {
    seq,
    phase: seq[state.idx],
    next: state.done ? null : seq[state.idx + 1] ?? { k: 'done', d: 0 },
    sec,
    remaining,
    running: state.running,
    done: state.done,
    fresh,
    start,
    pause,
    reset,
  };
}
