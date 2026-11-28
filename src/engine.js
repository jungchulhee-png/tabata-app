export const DEFAULT_TIMER = {
  name: '타바타',
  prep: 5,
  work: 50,
  rest: 10,
  rounds: 5,
  cycles: 4,
  cycleRest: 0,
};

/**
 * 설정값으로 진행 순서를 만든다.
 * 준비 → (운동 → 휴식) × 라운드 → [사이클 사이 휴식] … × 사이클
 * 마지막 라운드 뒤의 휴식은 생략한다. (기본값 총 19:55)
 * r, c 는 그 단계에서 보여줄 "남은 라운드 / 남은 사이클" 값.
 */
export function buildSequence(t) {
  const q = [];
  if (t.prep > 0) q.push({ k: 'prep', d: t.prep, r: t.rounds, c: t.cycles });
  for (let c = 1; c <= t.cycles; c++) {
    for (let r = 1; r <= t.rounds; r++) {
      const rr = t.rounds - r + 1;
      const cc = t.cycles - c + 1;
      q.push({ k: 'work', d: t.work, r: rr, c: cc });
      const last = c === t.cycles && r === t.rounds;
      if (!last && t.rest > 0) q.push({ k: 'rest', d: t.rest, r: rr, c: cc });
    }
    if (c < t.cycles && t.cycleRest > 0) {
      q.push({ k: 'crest', d: t.cycleRest, r: t.rounds, c: t.cycles - c });
    }
  }
  return q;
}

export const totalSeconds = (seq) => seq.reduce((a, p) => a + p.d, 0);

const p2 = (n) => String(n).padStart(2, '0');

/** 00:05 형태 */
export const mmss = (s) => `${p2(Math.floor(s / 60))}:${p2(s % 60)}`;

/** 19:55 또는 1:02:03 형태 */
export const clock = (s) =>
  s >= 3600
    ? `${Math.floor(s / 3600)}:${p2(Math.floor((s % 3600) / 60))}:${p2(s % 60)}`
    : `${Math.floor(s / 60)}:${p2(s % 60)}`;

/** 설정 목록용 :05 / 1:30 형태 */
export const short = (s) => (s < 60 ? `:${p2(s)}` : `${Math.floor(s / 60)}:${p2(s % 60)}`);
