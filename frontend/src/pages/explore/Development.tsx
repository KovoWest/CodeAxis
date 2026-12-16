/**
 * 역할: 백엔드·프론트엔드의 과목 순서와 초보자 학습 화면을 구성한다.
 * 수정 위치: 준비물·과목 선택·이어하기는 여기, 본문은 developmentCurriculum에서 수정한다.
 * 연결 흐름: 트랙 URL → 과목·단원 선택 → GuidedLesson → 계정별 진도
 */
import { Link, useSearchParams } from "react-router-dom";
import { PageHeading } from "../../components/ui";
import GuidedLesson from "../../components/GuidedLesson";
import { useRef } from "react";
import {
  developmentTracks,
  type TrackId,
} from "../../services/developmentCurriculum";
import { useCurriculumProgress } from "../../services/useCurriculumProgress";
import { developmentPractice, practiceLink } from "../../services/practiceExercises";

export default function Development({ track }: { track: TrackId }) {
  const content = developmentTracks[track];
  const [params, setParams] = useSearchParams();
  const selected =
    content.courses.find((course) => course.id === params.get("course")) ??
    content.courses[0];
  const requested = Number(params.get("step"));
  const step =
    Number.isInteger(requested) &&
    requested >= 1 &&
    requested <= selected.lessons.length
      ? requested
      : 1;
  const lesson = selected.lessons[step - 1];
  const { entries, save, scope } = useCurriculumProgress();
  // 분야·과목·단원을 함께 저장해 두 커리큘럼의 진도와 메모가 섞이지 않게 한다.
  const prefix = `development:${track}:`;
  const lessonId = (course: string, index: number) =>
    `${prefix}${course}:${index + 1}`;
  const id = lessonId(selected.id, step - 1);
  const entry = entries[id];
  const total = content.courses.reduce(
    (count, course) => count + course.lessons.length,
    0,
  );
  const completed = content.courses.reduce(
    (count, course) =>
      count +
      course.lessons.filter(
        (_, i) => entries[lessonId(course.id, i)]?.completed,
      ).length,
    0,
  );
  const courseIndex = content.courses.indexOf(selected);
  const lessonArea = useRef<HTMLDivElement>(null);
  function select(course: string, nextStep = 1) {
    setParams({ course, step: String(nextStep) });
    requestAnimationFrame(() => {
      lessonArea.current?.scrollIntoView({ block: "start" });
      lessonArea.current?.focus({ preventScroll: true });
    });
  }
  function move(direction: -1 | 1) {
    const next = step + direction;
    if (next >= 1 && next <= selected.lessons.length) select(selected.id, next);
    else {
      const adjacent = content.courses[courseIndex + direction];
      if (adjacent)
        select(adjacent.id, direction === 1 ? 1 : adjacent.lessons.length);
    }
  }
  const nextCourse = content.courses.find((course) =>
    course.lessons.some((_, i) => !entries[lessonId(course.id, i)]?.completed),
  );
  const nextStep = nextCourse
    ? nextCourse.lessons.findIndex(
        (_, i) => !entries[lessonId(nextCourse.id, i)]?.completed,
      ) + 1
    : 1;
  return (
    <div className="page development-page">
      <PageHeading
        eyebrow="처음부터, 한 걸음씩"
        title={content.title}
        description={
          track === "backend"
            ? "눈에 보이지 않는 서버의 일을 배워요. 먼저 Java로 간단한 계산부터 해볼까요?"
            : "내가 만든 화면을 브라우저에 띄워봐요. 먼저 제목과 소개 글부터 만들어볼까요?"
        }
      />
      <section className="panel guided-start">
        <div>
          <span className="badge blue">
            {completed ? "나의 다음 한 걸음" : "처음 오셨나요?"}
          </span>
          <h2>
            {nextCourse
              ? completed
                ? "지난 학습에 이어서 해봐요"
                : "오늘은 첫 단원 하나만 해봐요"
              : "모든 단원을 공부했어요!"}
          </h2>
          <p>
            {nextCourse
              ? `${nextCourse.title} · ${nextCourse.lessons[nextStep - 1].title}`
              : "어려웠던 단원을 골라 다시 연습해 보세요."}
          </p>
          {nextCourse && (
            <button
              className="button primary"
              onClick={() => select(nextCourse.id, nextStep)}
            >
              {completed ? "이어서 공부하기 →" : "첫 학습 시작하기 →"}
            </button>
          )}
        </div>
        <div className="guided-progress">
          <strong>
            {completed}/{total}개 단원 완료
          </strong>
          <progress
            aria-label="개발 커리큘럼 학습 진도"
            value={completed}
            max={total}
          />
          <span className="muted small">
            내 속도에 맞춰 천천히 해도 괜찮아요.
          </span>
        </div>
      </section>
      <div className="guided-options">
        <details className="panel guided-details">
          <summary>시작 전에 무엇을 준비하나요?</summary>
          <ul>
            {content.preparation.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Link
            className="text-link"
            to={`/languages?language=${track === "backend" ? "Java" : "HTML%2FCSS"}`}
          >
            더 쉬운 언어 기초부터 보기 →
          </Link>
        </details>
        <details className="panel guided-details">
          <summary>전체 과목 보기 · {content.courses.length}개 과목</summary>
          <p className="muted">
            처음에는 위에서부터 순서대로, 복습할 때는 원하는 과목을 골라보세요.
          </p>
          <ol className="guided-course-list">
            {content.courses.map((course, index) => (
              <li key={course.id}>
                <button
                  aria-pressed={course === selected}
                  onClick={() => select(course.id)}
                >
                  <strong>
                    {index + 1}. {course.title}
                  </strong>
                  <span>{course.goal}</span>
                  <small>
                    {
                      course.lessons.filter(
                        (_, i) => entries[lessonId(course.id, i)]?.completed,
                      ).length
                    }
                    /{course.lessons.length}단원 완료
                  </small>
                </button>
              </li>
            ))}
          </ol>
        </details>
      </div>
      <div ref={lessonArea} tabIndex={-1} className="guided-current">
        <p className="muted small">
          과목 {courseIndex + 1}/{content.courses.length} · {selected.title} ·
          단원 {step}/{selected.lessons.length}
        </p>
        <nav className="guided-unit-nav" aria-label="개발 커리큘럼 단원">
          {selected.lessons.map((unit, i) => (
            <button
              key={unit.title}
              aria-current={step === i + 1 ? "step" : undefined}
              onClick={() => select(selected.id, i + 1)}
            >
              <span>
                {entries[lessonId(selected.id, i)]?.completed ? "✓" : i + 1}
              </span>
              {unit.title}
            </button>
          ))}
        </nav>
        <GuidedLesson
          key={`${scope}:${id}`}
          lesson={lesson}
          completed={entry?.completed ?? false}
          note={entry?.note ?? ""}
          onSave={(done, note) => save(id, { completed: done, note })}
          practiceUrl={practiceLink(developmentPractice(track, selected.id, step).id)}
        />
      </div>
      <div className="learning-actions guided-navigation">
        <button
          className="button secondary"
          disabled={courseIndex === 0 && step === 1}
          onClick={() => move(-1)}
        >
          이전 단원
        </button>
        <span className="muted small">
          {entry?.completed
            ? "완료했어요! 다음 단원으로 이어가세요."
            : "충분히 익힌 뒤 넘어가세요."}
        </span>
        <button
          className={`button ${entry?.completed ? "primary" : "secondary"}`}
          disabled={
            courseIndex === content.courses.length - 1 &&
            step === selected.lessons.length
          }
          onClick={() => move(1)}
        >
          다음 단원
        </button>
      </div>
      <details className="panel guided-details">
        <summary>더 연습하고 싶어요</summary>
        <div className="learning-links">
          <Link
            className="text-link"
            to={`/subjects?subject=${encodeURIComponent(track === "backend" ? "데이터베이스" : "웹 프로그래밍")}`}
          >
            관련 교과목 공부하기 →
          </Link>
          <Link
            className="text-link"
            to={`/problems?subject=${encodeURIComponent(track === "backend" ? "JSP 웹 개발" : "웹 프로그래밍")}`}
          >
            연습 문제 살펴보기 →
          </Link>
        </div>
      </details>
      <p className="muted small guided-storage">
        진도와 메모는 이 브라우저의 현재 계정 범위에 저장돼요. 학습 완료는
        스스로 확인한 기록이에요.
      </p>
    </div>
  );
}
