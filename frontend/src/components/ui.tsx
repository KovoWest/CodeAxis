/**
 * 역할: 제목·빈 화면·추천 과정 카드 등 여러 화면이 공유하는 UI다.
 * 수정 위치: 공통 카드 구조는 여기, 카드 데이터는 services/data.ts, 색과 간격은 CSS에서 수정한다.
 * 연결 흐름: 각 페이지 → 공통 UI 컴포넌트 → 공유 스타일
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { ArrowUpRight, BookOpen, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { courses } from "../services/data";
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
export function SectionTitle({
  title,
  to,
  label = "전체 보기",
}: {
  title: string;
  to?: string;
  label?: string;
}) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {to && (
        <Link to={to}>
          {label}
          <ChevronRight size={15} />
        </Link>
      )}
    </div>
  );
}
export function CourseCards() {
  return (
    <div className="course-grid">
      {courses.map((c, i) => (
        <Link
          to={
            i === 1
              ? `/subjects?subject=${encodeURIComponent("자료구조")}&language=${encodeURIComponent("C++")}`
              : `/languages?language=${encodeURIComponent(["Python", "C++", "Java"][i])}`
          }
          className="course-card"
          key={c.title}
        >
          <div className={`course-art ${c.color}`}>
            <span className="course-symbol">{c.lang}</span>
            <span className="art-code">
              {i === 0
                ? 'print("Hello, future")'
                : i === 1
                  ? "learn. build. grow."
                  : "class YourFuture { }"}
            </span>
            <ArrowUpRight size={23} />
          </div>
          <div className="course-body">
            <span className="badge neutral">{c.level}</span>
            <h3>{c.title}</h3>
            <p>{c.desc}</p>
            <div className="muted small">
              <BookOpen size={14} /> {i === 1 ? 3 : c.lessons}개 단원{" "}
              <span className="push">무료</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
export function Empty({
  text = "표시할 데이터가 없습니다.",
}: {
  text?: string;
}) {
  return (
    <div className="empty">
      <BookOpen size={28} />
      <p>{text}</p>
    </div>
  );
}
