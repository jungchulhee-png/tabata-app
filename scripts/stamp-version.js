// GitHub Actions에서 빌드 직전에 app.json의 버전 정보를 채운다.
// 사용법: node scripts/stamp-version.js <버전> <versionCode> <owner/repo>
const fs = require('fs');
const path = require('path');

const [version, code, repo] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version || '')) {
  console.error(`버전 형식이 올바르지 않아요: "${version}" (예: 1.0.1)`);
  process.exit(1);
}

const file = path.join(__dirname, '..', 'app.json');
const cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
cfg.expo.version = version;
cfg.expo.android.versionCode = Number(code) || 1;
cfg.expo.extra = { ...(cfg.expo.extra || {}), updateRepo: repo || '' };
fs.writeFileSync(file, JSON.stringify(cfg, null, 2) + '\n');
console.log(`version=${version} versionCode=${cfg.expo.android.versionCode} updateRepo=${repo}`);
