export const C = {
  bg: '#1c1c1e',
  bar: '#262628',
  line: '#333336',
  sub: '#6e6e72',
  mute: '#8b8b8f',
  btn: '#48484a',
  y: '#fdfc7c', // 준비 · 사이클
  g: '#a2fa72', // 운동
  r: '#e95a4a', // 휴식
  b: '#6ec1ef', // 라운드
  dark: '#1c1c1e',
};

export const NUM = 'Oswald_700Bold';
export const NUM_SEMI = 'Oswald_600SemiBold';

// 진행 단계별 라벨과 색
export const PHASE = {
  prep: { label: '준비', color: C.y },
  work: { label: '운동', color: C.g },
  rest: { label: '휴식', color: C.r },
  crest: { label: '회복', color: C.y },
  done: { label: '완료', color: C.b },
};
