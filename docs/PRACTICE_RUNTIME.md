# 코딩 연습실

`/practice`에서 11개 교과목 및 JavaScript·TypeScript·HTTP 기초의 총 42개 실행 예제를 제공합니다. 과목 화면, 개발 커리큘럼의 실습 단계, 문제 화면과 모의시험 화면에서 연결됩니다.

## 실행 방식

- Python: Pyodide의 실제 CPython WebAssembly 실행. 표준 라이브러리만 제공하며 추가 패키지 자동 설치는 하지 않습니다.
- JavaScript: 별도 Worker에서 실행. `console.log`, `print`, `stdin`, `input()`, `readline()`을 제공합니다. Node.js의 `require`나 DOM은 제공하지 않습니다.
- TypeScript: 로컬 TypeScript 변환기를 거친 뒤 같은 Worker에서 실행합니다. 전체 타입 검사를 수행하는 IDE나 JSX 실행 환경은 아닙니다.
- SQL: sql.js의 SQLite 엔진에서 실행. 매번 새 DB에 예제 테이블을 준비합니다. MySQL 전용 SQL과 다를 수 있습니다.
- HTML/CSS: script·외부 통신·폼 전송을 제한한 iframe에서 미리 봅니다. JavaScript DOM 실행은 지원하지 않습니다.

C·C++·Java·Kotlin 네이티브 컴파일러, Spring/JSP 서버, Android·Arduino 장치는 포함하지 않습니다. 해당 과목의 실행 예제는 Python으로 핵심 개념을 연습하는 방식이며 과목별 안내에 이를 표시합니다. 기존 문제 제출/채점 환경과 별도이며 연습 결과는 채점 점수에 포함하지 않습니다.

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
