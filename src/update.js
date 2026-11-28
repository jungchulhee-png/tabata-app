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

/**
 * GitHub 최신 릴리스를 확인한다.
 * 결과: { status: 'new', version, notes, url } | { status: 'latest' } | { status: 'off' } | { status: 'error' }
 */
export async function checkForUpdate() {
  if (!REPO || Platform.OS !== 'android') return { status: 'off' };
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return { status: 'error' };
    const rel = await res.json();
    const version = String(rel.tag_name || '').replace(/^v/, '');
    if (!version || compareVersion(version, APP_VERSION) <= 0) return { status: 'latest' };
    const apk = (rel.assets || []).find((a) => String(a.name).endsWith('.apk'));
    return {
      status: 'new',
      version,
      notes: String(rel.body || '').slice(0, 600),
      url: apk ? apk.browser_download_url : rel.html_url,
    };
  } catch (e) {
    return { status: 'error' };
  }
}
