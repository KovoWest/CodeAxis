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
          to={`/languages?language=${encodeURIComponent(["Python", "C++", "Java"][i])}`}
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
              <BookOpen size={14} /> {c.lessons}개 수업{" "}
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
