/**
 * 역할: 탐색 메뉴별 영문 소제목·한국어 제목·설명을 모아 둔다.
 * 수정 위치: 탐색 화면 상단 문구를 바꾸려면 해당 메뉴 키의 배열을 수정한다. 본문은 각 페이지 파일이다.
 * 연결 흐름: 메뉴 키 → PageHeading에 전달할 세 가지 문구
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
export const exploreMeta: Record<string, [string, string, string]> = {
  languages: [
    "LEARNING PATH",
    "새로운 언어, 새로운 가능성",
    "개념을 이해하고 직접 코드로 옮기며 배워보세요.",
  ],
  subjects: [
    "CAMPUS CURRICULUM",
    "강의실의 배움을, 나의 실력으로",
    "전공 교과목의 핵심을 주차별 학습과 실습으로 복습하세요.",
  ],
  exams: [
    "MOCK INTERVIEW",
    "실전 감각을 깨우는 시간",
    "시간 안에 풀어내는 연습, 자신감으로 이어집니다.",
  ],
  history: [
    "LEARNING HISTORY",
    "지나온 길이 곧 실력입니다",
    "제출 기록과 코드를 확인하세요. 아래 기록은 샘플입니다.",
  ],
  notes: [
    "MY NOTEBOOK",
    "다시 생각하면, 더 깊이 이해돼요",
    "문제별 메모와 북마크를 이 브라우저에서 관리합니다.",
  ],
  ranking: [
    "CAMPUS LEADERBOARD",
    "서로에게 좋은 자극이 되는 도전",
    "함께 배우는 캠퍼스의 성장 기록입니다. 모든 순위는 샘플입니다.",
  ],
  community: [
    "TOGETHER WE GROW",
    "질문 하나가 배움의 시작",
    "궁금한 것을 나누고, 서로의 경험에서 배워요.",
  ],
  profile: [
    "MY CODEAXIS",
    "나만의 학습 공간",
    "프로필과 학습 환경을 관리하세요. 현재 계정은 체험용입니다.",
  ],
  instructor: [
    "TEACHING SPACE",
    "학생의 성장을 함께 설계하세요",
    "교과목과 학습 그룹을 관리하는 교수자 공간의 미리보기입니다.",
  ],
  admin: [
    "ADMINISTRATION",
    "건강한 캠퍼스를 만드는 공간",
    "서비스 운영 현황과 관리 메뉴의 미리보기입니다.",
  ],
};
