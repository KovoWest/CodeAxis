import type { Role } from "../types";
import Community from "./explore/Community";
import Exams from "./explore/Exams";
import Languages from "./explore/Languages";
import Ranking from "./explore/Ranking";
import Subjects from "./explore/Subjects";
import LearningRecords from "./LearningRecords";
import Management from "./ManagementPage";
import Profile from "./Profile";
export default function Explore({ page, role }: { page: string; role: Role }) {
  switch (page) {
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
