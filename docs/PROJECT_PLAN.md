# 최초 구현 계획

이 문서는 최초 범위 기록이다. 현재 보완 범위는 [보완 계획](IMPROVEMENT_PLAN.md)과 [검증 기록](VERIFICATION.md)을 따른다.

1. 환경 조사 및 요구사항 문서화
2. 분리된 frontend/backend, REST 계약, 공통 디자인 시스템 구성
3. 홈·대시보드·문제 목록·Monaco 풀이 화면 구현
4. 언어·교과목·시험·기록·커뮤니티·역할별 페이지 연결
5. Mock 서비스, 로컬 북마크·메모·설정, 반응형·다크 모드 구현
6. 타입 검사, 프로덕션 빌드, API·배포 설정 검토

최초 범위는 탐색 가능한 데모다. 회원 인증, 영속 DB, 실제 채점, AI는 후속 범위다.

폴더: frontend/{src/{pages,components,services,api,types,utils},public}, backend/src/{main,test}, docs, infra.
