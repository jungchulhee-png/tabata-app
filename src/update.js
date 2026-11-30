import Constants from 'expo-constants';
import { Platform } from 'react-native';

/** GitHub Actions가 빌드할 때 app.json의 extra.updateRepo 에 "owner/repo" 를 채워 넣는다. */
const REPO = Constants.expoConfig?.extra?.updateRepo || '';
export const APP_VERSION = Constants.expoConfig?.version || '0.0.0';

const parts = (v) => String(v).replace(/^v/, '').split('.').map((n) => parseInt(n, 10) || 0);
export function compareVersion(a, b) {
  const x = parts(a);
  const y = parts(b);
  for (let i = 0; i < 3; i++) {
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0) ? 1 : -1;
  }
  return 0;
}

const VER_RE = /\/releases\/tag\/v?(\d+\.\d+\.\d+)/;
const apkUrl = (v) => `https://github.com/${REPO}/releases/download/v${v}/tabata-timer-v${v}.apk`;

/** 시간 제한이 있는 fetch (네트워크가 멈춰 있어도 10초 뒤에는 끝난다) */
async function get(url, headers = {}) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 10000);
  try {
    return await fetch(url, { headers: { 'Cache-Control': 'no-cache', ...headers }, signal: ctl.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * 방법 1: github.com/<repo>/releases/latest 는 최신 릴리스 페이지(/releases/tag/vX.Y.Z)로 이동한다.
 * API와 달리 시간당 60회 제한이 없어서, 통신사 망처럼 여러 사람이 같은 IP를 쓰는 환경에서도 잘 된다.
 */
async function viaReleasePage() {
  const res = await get(`https://github.com/${REPO}/releases/latest`, { Accept: 'text/html' });
  const m = String(res.url || '').match(VER_RE);
  if (m) return { version: m[1], notes: '' };
  if (res.ok) {
    // 이동한 주소를 알 수 없는 경우, 페이지 안의 링크에서 찾는다
    const html = await res.text();
    const h = html.match(VER_RE);
    if (h) return { version: h[1], notes: '' };
  }
  throw new Error(`page ${res.status}`);
}

/** 방법 2: GitHub API (릴리스 설명까지 가져올 수 있지만 IP당 시간당 60회 제한) */
async function viaApi() {
  const res = await get(`https://api.github.com/repos/${REPO}/releases/latest`, {
    Accept: 'application/vnd.github+json',
  });
  if (!res.ok) throw new Error(`api ${res.status}`);
  const rel = await res.json();
  const version = String(rel.tag_name || '').replace(/^v/, '');
  if (!version) throw new Error('api no tag');
  const apk = (rel.assets || []).find((a) => String(a.name).endsWith('.apk'));
  return { version, notes: String(rel.body || '').slice(0, 600), url: apk?.browser_download_url };
}

/**
 * GitHub 최신 릴리스를 확인한다.
 * 결과: { status: 'new', version, notes, url } | { status: 'latest' } | { status: 'off' }
 *       | { status: 'error', reason }
 */
export async function checkForUpdate() {
  if (!REPO || Platform.OS !== 'android') return { status: 'off' };
  const reasons = [];
  let rel = null;
  for (const way of [viaReleasePage, viaApi]) {
    try {
      rel = await way();
      break;
    } catch (e) {
      reasons.push(e?.name === 'AbortError' ? 'timeout' : String(e?.message || e));
    }
  }
  if (!rel) return { status: 'error', reason: reasons.join(', ') };
  if (compareVersion(rel.version, APP_VERSION) <= 0) return { status: 'latest' };
  return { status: 'new', version: rel.version, notes: rel.notes, url: rel.url || apkUrl(rel.version) };
}
