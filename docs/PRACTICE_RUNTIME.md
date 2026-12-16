# 코딩 연습실

`/practice`에서 11개 교과목 및 JavaScript·TypeScript·HTTP 기초의 총 42개 실행 예제를 제공합니다. 과목 화면, 개발 커리큘럼의 실습 단계, 문제 화면과 모의시험 화면에서 연결됩니다.

`/practice?mode=free&language=Python`은 언어별 자유 코딩입니다. 11개 언어의 코드·입력·초안을 각각 분리하고 파일 다운로드도 제공합니다. 홈의 **홈에서 바로 코드 작성·실행하기**에서도 동일한 언어별 초안을 공유합니다.

## 실행 방식

- Python: Pyodide의 실제 CPython WebAssembly 실행. 표준 라이브러리만 제공하며 추가 패키지 자동 설치는 하지 않습니다.
- JavaScript: 별도 Worker에서 실행. `console.log`, `print`, `stdin`, `input()`, `readline()`을 제공합니다. Node.js의 `require`나 DOM은 제공하지 않습니다.
- TypeScript: 로컬 TypeScript 변환기를 거친 뒤 같은 Worker에서 실행합니다. 전체 타입 검사를 수행하는 IDE나 JSX 실행 환경은 아닙니다.
- SQL: sql.js의 SQLite 엔진에서 실행. 매번 새 DB에 예제 테이블을 준비합니다. MySQL 전용 SQL과 다를 수 있습니다.
- HTML/CSS: script·외부 통신·폼 전송을 제한한 iframe에서 미리 봅니다. JavaScript DOM 실행은 지원하지 않습니다.

C·C++·Java·Kotlin 자유 실행은 `POST /api/v1/practice/run`에서 별도 격리된 Judge0로 전달합니다. 로그인·CSRF·입력 길이·동시 실행 수·분당 요청 제한을 검사합니다. `JUDGE0_URL`, `JUDGE0_TOKEN`, `JUDGE0_LANGUAGES`는 서버 환경변수로 지정합니다. `GET /api/v1/practice/capabilities`는 주소·비밀을 노출하지 않고 설정 여부와 언어 이름만 반환합니다. 주소 설정만으로 실제 서버 동작을 보장하지 않으며 실행 시 연결 실패·컴파일 오류를 명시적으로 표시합니다. 현재 로컬 환경에는 Judge0가 연결되지 않아 네이티브 실행은 미검증이며 어댑터·API는 가짜 응답으로 검증합니다.

Spring/JSP 서버와 Android·Arduino 장치는 포함하지 않습니다. JSP·Arduino 코드는 편집·저장·다운로드 후 외부 개발 도구에서 실행합니다. 해당 과목의 기존 실행 예제는 Python으로 핵심 개념을 연습하는 방식이며 과목별 안내에 이를 표시합니다. 기존 문제 제출/채점 환경과 별도이며 연습 결과는 채점 점수에 포함하지 않습니다.

## 홈페이지 연습

HTML/CSS 자유 코딩에서는 `index.html`, `style.css`, `script.js`를 나눠 편집합니다. LinkeDOM의 Worker용 DOM 모델에서 JavaScript를 실행하고 DOM을 화면으로 직렬화합니다. 클릭·입력·변경·폼 제출을 같은 모델로 전달해 이벤트 결과와 콘솔을 갱신합니다. `script`·인라인 이벤트 속성·외부 리소스는 미리보기에서 실행하지 않고, 신뢰된 이벤트 전달 스크립트에만 nonce를 부여합니다. 전체 브라우저 DOM을 구현한 환경이 아니므로 레이아웃 측정·외부 프레임워크·파일 및 기기 API는 지원하지 않습니다. 이벤트 실행에도 5초 제한을 적용하고 중지·코드 변경·페이지 이동 시 Worker를 폐기합니다.

## 실행 수명과 격리

일회용 opaque origin iframe 안의 Worker에서 실행하므로 앱의 쿠키·DOM·localStorage를 공유하지 않습니다. 런타임 파일 경로만 CSP/CORS로 허용하고 API에는 CORS를 추가하지 않습니다. 준비 시간은 최대 45초, 준비 후 실행은 최대 5초입니다. 시간 초과·사용자 중지·과목 변경·페이지 이탈 때 iframe을 제거해 실행 공간을 폐기합니다. 다시 실행하면 Python 전역 변수와 SQL 변경도 초기화됩니다. 출력은 30,000자로 제한합니다.

예상 출력 비교는 기본 입력에 대한 간단한 비교이며 숨겨진 테스트를 포함하는 자동 채점이 아닙니다. 사용자 입력·코드 변경 시 이전 성공 표시를 지웁니다. 초안은 사용자 범위와 문제 ID별 브라우저 저장소에 저장하고 저장 실패는 화면에 알립니다.

## 실행과 배포

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

`predev`, `prebuild`의 `tools/copy-runtimes.mjs`가 설치된 런타임을 `public/runtime`으로 복사합니다. 생성 파일은 Git에서 제외하고 `dist/runtime`에 빌드·배포합니다. 배포 Nginx는 `/runtime/`의 공개 정적 파일에만 CORS를 허용합니다. 런타임은 처음 실행할 때만 브라우저로 내려받으며 CDN에는 의존하지 않습니다.

## 검증

`npm.cmd run test:e2e -- practice.spec.ts`로 실제 Python·JavaScript·TypeScript·SQLite 실행, HTML 미리보기, 시간 제한·중지·오류·초안 복원을 검사하고 42개 기본 예제의 출력도 실제로 비교합니다.
