import { Link, useSearchParams } from "react-router-dom";
import { PageHeading } from "../../components/ui";
import LessonPanel from "../../components/LessonPanel";
import {
  developmentTracks,
  type TrackId,
} from "../../services/developmentCurriculum";
import { useCurriculumProgress } from "../../services/useCurriculumProgress";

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
  function select(course: string, nextStep = 1) {
    setParams({ course, step: String(nextStep) });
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
  return (
    <div className="page">
      <PageHeading
        eyebrow="DEVELOPER LEARNING PATH"
        title={content.title}
        description={content.description}
      />
      <section className="panel learning-summary">
        <h2>어디서부터 시작하나요?</h2>
        <p>
          처음이라면 1번 과목의 첫 단원부터 시작하세요. 개념 읽기 → 예시
          살펴보기 → 직접 실습 → 자가 점검 순서로 공부합니다.
        </p>
        <ul>
          {content.preparation.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="learning-links">
          <Link
            className="text-link"
            to={`/languages?language=${track === "backend" ? "Java" : "HTML%2FCSS"}`}
          >
            선수 지식: {track === "backend" ? "Java" : "HTML/CSS"} 기초 학습 →
          </Link>
          <Link
            className="text-link"
            to={track === "backend" ? "/frontend" : "/backend"}
          >
            다른 분야 커리큘럼 살펴보기 →
          </Link>
        </div>
        <p>
          {content.courses.length}개 과목 · {completed}/{total}개 단원 완료
        </p>
        <progress
          aria-label="개발 커리큘럼 학습 진도"
          value={completed}
          max={total}
        />
        <p className="muted small">
          진도와 메모는 현재 계정 범위로 이 브라우저에 저장됩니다. 완료 표시는
          자가 점검이며 평가 점수가 아닙니다.
        </p>
      </section>
      <section className="panel learning-summary">
        <h2>기초부터 따라가는 과목 순서</h2>
        <ol className="development-roadmap">
          {content.courses.map((course, index) => (
            <li key={course.id}>
              <button
                className={`button ${course === selected ? "primary" : "secondary"}`}
                aria-pressed={course === selected}
                onClick={() => select(course.id)}
              >
                {index + 1}. {course.title}
              </button>
              <p>{course.goal}</p>
              <span className="muted small">
                {index === 0
                  ? "선수 과목 없음 · 여기서 시작"
                  : `선수 과목: ${content.courses[index - 1].title}`}{" "}
                ·{" "}
                {
                  course.lessons.filter(
                    (_, i) => entries[lessonId(course.id, i)]?.completed,
                  ).length
                }
                /{course.lessons.length}단원 완료
              </span>
            </li>
          ))}
        </ol>
      </section>
      <h2>
        {courseIndex + 1}. {selected.title}
      </h2>
      <div className="learning-layout">
        <nav className="panel learning-nav" aria-label="개발 커리큘럼 단원">
          {selected.lessons.map((unit, i) => (
            <button
              key={unit.title}
              className={step === i + 1 ? "selected" : ""}
              aria-current={step === i + 1 ? "step" : undefined}
              onClick={() => select(selected.id, i + 1)}
            >
              <small>단원 {i + 1}</small>
              <strong>{unit.title}</strong>
              <span>
                {entries[lessonId(selected.id, i)]?.completed
                  ? "✓ 완료"
                  : "학습하기"}
              </span>
            </button>
          ))}
        </nav>
        <div className="development-lesson">
          <section className="panel learning-summary" aria-label="단원 예시">
            <h2>먼저 예시로 살펴보기</h2>
            <p>
              아래 코드는 핵심 부분을 발췌한 예시입니다. 필요한 프로젝트와
              파일을 준비한 뒤 실습하세요.
            </p>
            <pre className="development-code">
              <code>{lesson.example}</code>
            </pre>
            <h3>기대 결과와 확인할 점</h3>
            <p>{lesson.expected}</p>
          </section>
          <LessonPanel
            key={`${scope}:${id}`}
            title={lesson.title}
            concept={lesson.concept}
            task={lesson.task}
            completed={entry?.completed ?? false}
            note={entry?.note ?? ""}
            onSave={(done, note) => save(id, { completed: done, note })}
          />
        </div>
      </div>
      <div className="learning-actions">
        <button
          className="button secondary"
          disabled={courseIndex === 0 && step === 1}
          onClick={() => move(-1)}
        >
          이전 단원
        </button>
        <button
          className="button primary"
          disabled={
            courseIndex === content.courses.length - 1 &&
            step === selected.lessons.length
          }
          onClick={() => move(1)}
        >
          다음 단원
        </button>
      </div>
      <section className="panel learning-summary">
        <h2>학습을 실습으로 연결하기</h2>
        <p>
          {track === "backend"
            ? "Java 기초 → HTTP 요청과 응답 → Spring API → DB 저장 → 인증과 테스트 순서로 작은 할 일 API를 완성하세요."
            : "HTML 문서 → CSS 배치 → JavaScript 이벤트 → React 상태 → API 연결 순서로 작은 할 일 화면을 완성하세요."}
        </p>
        <div className="learning-links">
          <Link
            className="button secondary"
            to={`/subjects?subject=${encodeURIComponent(track === "backend" ? "데이터베이스" : "웹 프로그래밍")}`}
          >
            관련 교과목 더 공부하기 →
          </Link>
          <Link
            className="button primary"
            to={`/problems?subject=${encodeURIComponent(track === "backend" ? "JSP 웹 개발" : "웹 프로그래밍")}`}
          >
            분야별 연습 문제 풀기 →
          </Link>
        </div>
      </section>
    </div>
  );
}
