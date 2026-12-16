/**
 * 역할: 학습·시험·기록 등 공통 메뉴를 담당 페이지로 나누는 연결 파일이다.
 * 수정 위치: 해당 메뉴 본문은 explore 하위 페이지에서 수정하고, 새 URL은 App.tsx에도 추가한다.
 * 연결 흐름: App Routes의 page 값 → 메뉴별 컴포넌트
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import type { Role } from "../types";
import Community from "./explore/Community";
import Exams from "./explore/Exams";
import Languages from "./explore/Languages";
import Ranking from "./explore/Ranking";
import Subjects from "./explore/Subjects";
import Development from "./explore/Development";
import LearningRecords from "./LearningRecords";
import Management from "./ManagementPage";
import Profile from "./Profile";
export default function Explore({ page, role }: { page: string; role: Role }) {
  switch (page) {
    case "backend":
    case "frontend":
      return <Development key={page} track={page} />;
    case "languages":
      return <Languages role={role} />;
    case "subjects":
      return <Subjects role={role} />;
    case "exams":
      return <Exams role={role} />;
    case "ranking":
      return <Ranking role={role} />;
    case "community":
      return <Community role={role} />;
    case "history":
      return <LearningRecords />;
    case "notes":
      return <LearningRecords notes />;
    case "profile":
      return <Profile />;
    default:
      return <Management page={page} role={role} />;
  }
}
