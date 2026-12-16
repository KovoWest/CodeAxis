/**
 * 역할: 선택 언어의 기초 학습·예제·복습 진도를 표시한다.
 * 수정 위치: 언어 선택과 단원 이동은 여기, 본문은 curriculum에서 수정한다.
 * 연결 흐름: 언어 URL → 단원 → LessonPanel → 진도·메모
 */
import { Link, useSearchParams } from "react-router-dom";
import { PageHeading } from "../../components/ui";
import LessonPanel from "../../components/LessonPanel";
import BeginnerGuide from "../../components/BeginnerGuide";
import { beginnerGuides } from "../../services/beginnerGuide";
import { languages } from "../../services/data";
import {
  environment,
  languageCourses,
  practiceProblems,
  practiceUrl,
} from "../../services/curriculum";
import { useCurriculumProgress } from "../../services/useCurriculumProgress";
import { subjectCourses } from "../../services/subjectCurriculum";
import type { Role } from "../../types";

export default function Languages(_props: { role: Role }) {
  const [params, setParams] = useSearchParams();
  const language = languages.includes(params.get("language") ?? "")
    ? params.get("language")!
    : "Python";
  const lessons = languageCourses[language];
  const requested = Number(params.get("step"));
  const step =
    Number.isInteger(requested) && requested >= 1 && requested <= lessons.length
      ? requested
      : 1;
  const { entries, save, scope } = useCurriculumProgress();
  const id = `language:${language}:${step}`;
  const entry = entries[id];
  const lesson = lessons[step - 1];
  const count = lessons.filter(
    (_, i) => entries[`language:${language}:${i + 1}`]?.completed,
  ).length;
  function select(nextLanguage: string, nextStep: number) {
    setParams({ language: nextLanguage, step: String(nextStep) });
  }
  function start() {
    const next = lessons.findIndex(
      (_, index) => !entries[`language:${language}:${index + 1}`]?.completed,
    );
    select(language, next < 0 ? 1 : next + 1);
    // 선택한 단원으로 이동한 뒤 초점도 옮겨 키보드 사용자에게 같은 시작점을 제공한다.
    requestAnimationFrame(() => {
      const lesson = document.getElementById("active-lesson");
      lesson?.focus({ preventScroll: true });
      lesson?.scrollIntoView({ block: "start" });
    });
  }
  return (
    <div className="page">
      <PageHeading
        eyebrow="LEARNING PATH"
        title="새로운 언어, 새로운 가능성"
        description="짧은 예제로 하나씩 배워요. 틀려도 괜찮으니 나만의 속도로 시작해 보세요."
      />
      <BeginnerGuide
        language={language}
        onStart={start}
        hasProgress={count > 0 && count < lessons.length}
      />
      <div className="beginner-language-heading">
        <div>
          <h2>1. 배울 언어를 골라주세요</h2>
          <p className="muted">
            아직 모르겠다면 Python부터, 웹 화면을 만들고 싶다면 HTML/CSS부터
            시작해 보세요.
          </p>
        </div>
        <button
          className="button secondary"
          onClick={() => select("Python", 1)}
        >
          Python으로 시작하기
        </button>
      </div>
      <div className="tabs wrap beginner-language-tabs" aria-label="학습 언어">
        {languages.map((l) => (
          <button
            key={l}
            aria-pressed={language === l}
            className={language === l ? "selected" : ""}
            onClick={() => select(l, 1)}
          >
            <strong>{l}</strong>
            <small>{beginnerGuides[l].purpose}</small>
          </button>
        ))}
      </div>
      <section className="panel learning-summary">
        <h2>{language} 학습 로드맵</h2>
        <p>
          {lessons.length}개 단원 ·{" "}
          {lessons.reduce((total, unit) => total + 1 + unit.examples.length, 0)}
          개 예제 · {count}/{lessons.length}개 단원 완료
        </p>
        <progress
          aria-label="언어 학습 진도"
          value={count}
          max={lessons.length}
        />
        <p className="muted small">
          진도와 메모는 현재 계정 범위로 이 브라우저에만 저장됩니다. 기기 간
          동기화는 지원하지 않습니다.
        </p>
        <p>{environment(language)}</p>
        <p className="muted small">
          왼쪽의 단원을 고른 뒤 기본 예제와 응용 예제를 번갈아 살펴보세요. 어느
          단원부터든 다시 볼 수 있어요.
        </p>
      </section>
      <div className="learning-layout">
        <nav className="panel learning-nav" aria-label="학습 단계">
          {lessons.map((unit, i) => (
            <button
              key={unit.title}
              aria-current={step === i + 1 ? "step" : undefined}
              className={step === i + 1 ? "selected" : ""}
              onClick={() => select(language, i + 1)}
            >
              <small>
                {i < 1 ? "입문" : i < 3 ? "기초" : "활용"} · STEP {i + 1}
              </small>
              <strong>{unit.title}</strong>
              <span>
                {entries[`language:${language}:${i + 1}`]?.completed
                  ? "✓ 완료"
                  : "학습하기"}
              </span>
            </button>
          ))}
        </nav>
        <LessonPanel
          key={`${scope}:${id}`}
          {...lesson}
          note={entry?.note ?? ""}
          completed={entry?.completed ?? false}
          onSave={(completed, note) => save(id, { completed, note })}
        />
      </div>
      <div className="learning-actions">
        <button
          className="button secondary"
          disabled={step === 1}
          onClick={() => select(language, step - 1)}
        >
          이전 단원
        </button>
        <button
          className="button primary"
          disabled={step === lessons.length}
          onClick={() => select(language, step + 1)}
        >
          다음 단원
        </button>
      </div>
      <section className="panel learning-summary">
        <h2>배운 언어로 문제 풀기</h2>
        <p>
          문제별 지원 언어를 확인한 추천입니다. SQL·웹·임베디드는 수동 실습이며,
          모의 제출은 정답으로 집계하지 않습니다.
        </p>
        <div className="learning-links">
          {practiceProblems(language)
            .slice(0, 4)
            .map((p) => (
              <Link
                key={p.id}
                className="button secondary"
                to={practiceUrl(p.id, language)}
              >
                {p.difficulty} · {p.title}
              </Link>
            ))}
          <Link
            className="text-link"
            to={`/problems?language=${encodeURIComponent(language)}`}
          >
            이 언어의 전체 문제 →
          </Link>
        </div>
      </section>
      <section className="panel learning-summary">
        <h2>연결되는 교과목</h2>
        <div className="learning-links">
          {Object.entries(subjectCourses)
            .filter(([, course]) => course.languages.includes(language))
            .map(([name]) => (
              <Link
                key={name}
                className="button secondary"
                to={`/subjects?subject=${encodeURIComponent(name)}&language=${encodeURIComponent(language)}`}
              >
                {name} →
              </Link>
            ))}
        </div>
      </section>
    </div>
  );
}
