/**
 * 역할: 교과목과 실습 언어를 선택해 개념·실습을 연결한다.
 * 수정 위치: 과목 선택·진도·연습실 링크는 여기에서 수정한다.
 * 연결 흐름: 과목·언어·단원 URL → 학습 본문 → 실행 가능한 기초 연습
 */
import { Link, useSearchParams } from "react-router-dom";
import { PageHeading } from "../../components/ui";
import LessonPanel from "../../components/LessonPanel";
import { subjects } from "../../services/data";
import {
  environment,
  practiceProblems,
  practiceUrl,
} from "../../services/curriculum";
import { subjectCourses } from "../../services/subjectCurriculum";
import { useCurriculumProgress } from "../../services/useCurriculumProgress";
import type { Role } from "../../types";
import { practiceExercises, practiceLink } from "../../services/practiceExercises";

export default function Subjects(_props: { role: Role }) {
  const [params, setParams] = useSearchParams();
  const subject = subjects.includes(params.get("subject") ?? "")
    ? params.get("subject")!
    : subjects[0];
  const course = subjectCourses[subject];
  const language = course.languages.includes(params.get("language") ?? "")
    ? params.get("language")!
    : course.languages[0];
  const requested = Number(params.get("step"));
  const step =
    Number.isInteger(requested) &&
    requested >= 1 &&
    requested <= course.units.length
      ? requested
      : 1;
  const { entries, save, scope } = useCurriculumProgress();
  // 같은 교과목도 언어별 실습 진도를 구분한다. 언어를 바꿔도 기존 진도는 보존한다.
  const prefix = `subject:${subject}:${language}:`;
  const id = `${prefix}${step}`;
  const entry = entries[id];
  const count = course.units.filter(
    (_, i) => entries[`${prefix}${i + 1}`]?.completed,
  ).length;
  function select(s: string, l: string, n: number) {
    setParams({ subject: s, language: l, step: String(n) });
  }
  return (
    <div className="page">
      <PageHeading
        eyebrow="CAMPUS CURRICULUM"
        title="강의실의 배움을, 나의 실력으로"
        description="교과목의 핵심 개념을 배우고, 지원 언어를 선택해 실습과 복습을 이어가세요."
      />
      <div className="tabs wrap" aria-label="교과목 선택">
        {subjects.map((s) => (
          <button
            key={s}
            aria-pressed={s === subject}
            className={s === subject ? "selected" : ""}
            onClick={() =>
              select(
                s,
                subjectCourses[s].languages.includes(language)
                  ? language
                  : subjectCourses[s].languages[0],
                1,
              )
            }
          >
            {s}
          </button>
        ))}
      </div>
      <section className="panel learning-summary">
        <h2>{subject}</h2>
        <label>
          실습 언어{" "}
          <select
            aria-label="교과목 실습 언어"
            value={language}
            onChange={(e) => select(subject, e.target.value, 1)}
          >
            {course.languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
        <p>
          이 교과목에 적합한 언어만 선택할 수 있습니다. 플랫폼의 전체 언어는
          언어별 학습에서 배울 수 있습니다.
        </p>
        <p>{environment(language)}</p>
        <p>
          {language} 실습 · {count}/{course.units.length}개 단원 완료
        </p>
        <progress
          aria-label="교과목 학습 진도"
          value={count}
          max={course.units.length}
        />
        <p className="muted small">
          진도는 자가 점검 기록이며 실제 평가 점수가 아닙니다. 현재 계정 범위로
          이 브라우저에만 저장됩니다.
        </p>
      </section>
      <div className="learning-layout">
        <nav className="panel learning-nav" aria-label="교과목 학습 단계">
          {course.units.map((unit, i) => (
            <button
              key={unit.title}
              className={step === i + 1 ? "selected" : ""}
              aria-current={step === i + 1 ? "step" : undefined}
              onClick={() => select(subject, language, i + 1)}
            >
              <small>단원 {i + 1}</small>
              <strong>{unit.title}</strong>
              <span>
                {entries[`${prefix}${i + 1}`]?.completed
                  ? "✓ 완료"
                  : "학습하기"}
              </span>
            </button>
          ))}
        </nav>
        <LessonPanel
          key={`${scope}:${id}`}
          {...course.units[step - 1]}
          note={entry?.note ?? ""}
          completed={entry?.completed ?? false}
          onSave={(completed, note) => save(id, { completed, note })}
        />
      </div>
      <div className="learning-actions">
        <Link className="button primary" to={practiceLink(practiceExercises.find(item => item.subject === subject && item.id.endsWith(`:${step}`))!.id)}>이 단원 코드로 연습하기 →</Link>
        <button
          className="button secondary"
          disabled={step === 1}
          onClick={() => select(subject, language, step - 1)}
        >
          이전 단원
        </button>
        <button
          className="button primary"
          disabled={step === course.units.length}
          onClick={() => select(subject, language, step + 1)}
        >
          다음 단원
        </button>
      </div>
      <section className="panel learning-summary">
        <h2>실습을 이어가기</h2>
        <div className="learning-links">
          <Link
            className="button primary"
            to={`/languages?language=${encodeURIComponent(language)}`}
          >
            {language} 문법·예제 학습 →
          </Link>
          <Link
            className="button secondary"
            to={`/problems?subject=${encodeURIComponent(subject)}&language=${encodeURIComponent(language)}`}
          >
            {subject} 등급별 연습 문제 →
          </Link>
        </div>
        <h3>언어 연습 문제</h3>
        <p className="muted">
          아래 문제는 언어 기초 연습용입니다. 교과목 과제는 위의 직접 해보기를
          이용하세요.
        </p>
        <div className="learning-links">
          {practiceProblems(language)
            .slice(0, 3)
            .map((p) => (
              <Link
                key={p.id}
                className="text-link"
                to={practiceUrl(p.id, language)}
              >
                {p.title} →
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
