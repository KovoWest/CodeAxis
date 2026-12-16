# 과목별 연습 문제

기존 16문제에 11개 교과목 × 4등급 × 2실습을 추가해 총 104문제를 제공합니다.
각 등급에는 기본 구현과 경계 검증 실습이 있습니다. 과목별 실행 환경에서 직접 검증하는 MANUAL 과제이며 자동 채점 문제로 집계하지 않습니다.

과목 화면의 **등급별 연습 문제** 링크 또는 문제 목록의 **교과목** 필터로 접근합니다. 언어 필터와 함께 사용할 수 있습니다.

문제 원본은 `tools/expand_subjects.py`입니다. `python tools/generate_catalog.py`로 공개 카탈로그와 기존 알고리즘의 비공개 케이스를 함께 재생성합니다. 새 과목 실습은 비공개 채점 케이스를 만들지 않습니다.

서버 실행은 저장소 루트에서 다음 명령을 사용합니다.

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tools/Start-Backend.ps1
```

이 스크립트는 프로젝트 전용 MySQL을 확인한 뒤 Java 17로 API를 실행합니다. API 상태는 `http://localhost:8080/api/v1/health`에서 확인할 수 있습니다. 프론트엔드는 별도 터미널의 frontend 폴더에서 `npm.cmd run dev`로 실행합니다.

네트워크 단절, 프록시 오류, 잘못된 JSON 응답에는 재시도 가능한 안내를 표시합니다. API는 잘못된 입력에 400, 없는 문제에 404, DB 처리 실패에 503과 JSON 메시지를 반환합니다. DB 예외 상세는 서버 로그에만 기록합니다.
