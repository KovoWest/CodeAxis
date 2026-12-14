/**
 * 역할: 전공 교과목 카드와 주차별 학습 미리보기를 구성한다.
 * 수정 위치: 교과목 이름은 services/data.ts의 subjects, 주차 선택·내용 배치는 여기에서 수정한다.
 * 연결 흐름: 교과목 선택 → 1~15주 선택 → 관련 문제 탐색
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { ArrowRight, BookOpen } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeading, SectionTitle } from "../../components/ui";
import { subjects } from "../../services/data";
import type { Role } from "../../types";

import { exploreMeta } from "./metadata";
export default function Subjects(_props: { role: Role }) {
  const page = "subjects";
  const [subject, setSubject] = useState(subjects[0]);
  const [week, setWeek] = useState(1);
  const [eyebrow, title, description] = exploreMeta[page];
  return (
    <div className="page">
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <>
        <div className="subject-grid">
          {subjects.map((s, i) => (
            <button
              key={s}
              onClick={() => {
                setSubject(s);
                setWeek(1);
              }}
              className={`panel subject-card ${subject === s ? "selected" : ""}`}
            >
              <BookOpen size={23} />
              <span className="muted small">
                {i < 4 ? "전공 기초" : "전공 심화"} · 15주 과정
              </span>
              <h3>{s}</h3>
              <span className="text-link">
                주차별 과정 보기 <ArrowRight size={14} />
              </span>
            </button>
          ))}
        </div>
        <section className="panel section">
          <SectionTitle title={`${subject} · 주차별 학습`} />
          <div className="tabs wrap">
            {Array.from({ length: 15 }, (_, i) => (
              <button
                className={week === i + 1 ? "selected" : ""}
                onClick={() => setWeek(i + 1)}
                key={i}
              >
                {i + 1}주
              </button>
            ))}
          </div>
          <h3>
            {week}주차 ·{" "}
            {week === 1 ? "교과목 소개와 개발 환경" : "핵심 개념과 실습"}
          </h3>
          <p className="muted">강의 요약과 과제 콘텐츠는 준비 중입니다.</p>
          <Link className="button secondary" to="/problems">
            관련 연습 문제 탐색 <ArrowRight size={15} />
          </Link>
        </section>
      </>
    </div>
  );
}
