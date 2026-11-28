# 타바타 타이머 (Expo · React Native)

설정 페이지와 동작 페이지로 이루어진 타바타 인터벌 타이머 앱입니다.
GitHub에 올리면 **GitHub Actions가 APK를 자동으로 만들어 Releases에 올리고**, 설치된 앱은 새 버전이 나오면 알려 줍니다.

---

## 1. GitHub에 올리기

1. GitHub에서 새 저장소를 만듭니다. 예: `tabata-timer`
   - 앱이 업데이트를 확인하려면 저장소가 **Public**이어야 합니다.
2. 이 폴더의 파일을 모두 올립니다. **`.github` 폴더도 꼭 포함**해야 합니다.
   - 웹에서 올릴 때 `.github` 폴더가 빠졌다면, **Add file → Create new file**에서 이름을
     `.github/workflows/build-apk.yml`로 적고 이 프로젝트의 같은 파일 내용을 붙여 넣으세요.

## 2. 서명 키 등록 (처음 한 번만)

업데이트 APK가 기존 앱 위에 덮어써지려면 매번 **같은 키로 서명**해야 합니다.

저장소 → **Settings → Secrets and variables → Actions → New repository secret**에서
`keystore-secrets.txt`에 적힌 4개를 등록하세요.

| 이름 | 내용 |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | 키 파일을 base64로 바꾼 긴 한 줄 |
| `KEYSTORE_PASSWORD` | 키 저장소 비밀번호 |
| `KEY_ALIAS` | `tabata` |
| `KEY_PASSWORD` | 키 비밀번호 |

> `tabata-release.keystore`와 `keystore-secrets.txt`는 저장소에 올리지 말고 따로 백업하세요.
> 키를 잃어버리면 지금 설치된 앱 위에 업데이트를 설치할 수 없습니다.

## 3. APK 만들기

저장소 → **Actions → Build APK → Run workflow** → 버전 입력(처음엔 `1.0.0`) → 실행.
10~15분 뒤 **Releases**에 `tabata-timer-v1.0.0.apk`가 올라옵니다. 휴대폰에서 받아 설치하세요.
(처음 설치할 때는 브라우저의 "출처를 알 수 없는 앱 설치"를 허용해야 할 수 있습니다.)

git을 쓴다면 태그로도 됩니다.

```bash
git tag v1.0.0 && git push origin v1.0.0
```

## 4. 업데이트하기

1. 코드를 고쳐서 GitHub에 올립니다.
2. **Run workflow**에서 **이전보다 큰 버전**을 입력합니다. 예: `1.0.1`, `1.1.0`
3. 앱을 켜면 "새 버전이 있어요" 창이 뜹니다. **다운로드** → APK 설치 → 끝.
   저장해 둔 타이머는 그대로 남습니다.
   설정 화면 맨 아래 **업데이트 확인**으로 직접 확인할 수도 있습니다.

규칙:

- 앱 버전과 저장소 주소는 빌드할 때 자동으로 기록됩니다(`scripts/stamp-version.js`). 직접 고칠 필요가 없습니다.
- `app.json`의 `android.package`(`com.mytabata.timer`)는 **처음 설치 후에는 바꾸면 안 됩니다.** 바꾸면 다른 앱으로 인식됩니다.

---

## 내 컴퓨터에서 실행해 보기

```bash
npm install
npx expo start
```

휴대폰에 **Expo Go**를 설치하고 QR 코드를 찍으면 바로 실행됩니다. (Expo Go에서는 업데이트 확인이 꺼져 있습니다.)

## 파일 구성

| 파일 | 역할 |
|---|---|
| `App.js` | 화면 전환, 저장(AsyncStorage), 소리·진동, 화면 꺼짐 방지, 하단 탭(타바타·설정), 타이머 목록, 업데이트 안내 |
| `src/RunScreen.js` | 동작 페이지 |
| `src/SetupScreen.js` | 설정 페이지(휠 피커, 새 타이머 추가, 버전·업데이트 확인) |
| `src/useTabata.js` | 타이머 엔진(실제 경과 시간 기준) |
| `src/engine.js` | 진행 순서 계산, 시간 표시 형식 |
| `src/update.js` | GitHub 최신 릴리스 확인 |
| `src/Sheet.js` | 아래에서 올라오는 시트와 휠 피커 |
| `.github/workflows/build-apk.yml` | APK 빌드 · 서명 · 릴리스 업로드 |
| `scripts/stamp-version.js` | 빌드 때 버전·저장소 기록 |

## 동작 규칙

- 순서: 준비 → (운동 → 휴식) × 라운드 → [사이클 사이 휴식] … × 사이클
- 마지막 라운드 뒤 휴식은 생략 → 기본값 총 19:55
- 단계가 끝나기 3·2·1초 전에 짧은 비프와 진동, 단계가 바뀔 때 긴 비프
