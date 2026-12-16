/**
 * 역할: 초보자 단원을 개념·예시·실습 단계로 나누어 표시한다.
 * 수정 위치: 단계 이동·자가 점검·복습 메모는 여기에서 수정한다.
 * 연결 흐름: 개념 읽기 → 예제 확인 → 코딩 연습실 → 자가 점검 저장
 */
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import type { DevelopmentLesson } from "../services/developmentCurriculum";

interface Props {
  practiceUrl?: string;
  lesson: DevelopmentLesson;
  completed: boolean;
  note: string;
  onSave: (completed: boolean, note: string) => boolean;
}
export default function GuidedLesson({
  practiceUrl,
  lesson,
  completed,
  note: savedNote,
  onSave,
}: Props) {
  const [stage, setStage] = useState(0);
  const [note, setNote] = useState(savedNote);
  const [checks, setChecks] = useState([false, false, false]);
  const [message, setMessage] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  function changeStage(next: number) {
    setStage(next);
    // 단계 이동 후 읽기 시작점으로 초점을 옮겨 키보드와 보조기기 탐색을 이어간다.
    requestAnimationFrame(() => heading.current?.focus());
  }
  function save(done: boolean) {
    setMessage(
      onSave(done, note)
        ? done
          ? "학습을 완료했어요. 다음 단원으로 넘어가도 좋아요."
          : "이 브라우저에 저장했어요."
        : "저장하지 못했어요. 메모를 복사한 뒤 다시 시도해 주세요.",
    );
  }
  return (
    <article id="active-lesson" className="panel guided-lesson">
      <div className="guided-title">
        <span className="badge blue">
          {completed ? "✓ 완료한 단원" : "차근차근 배워요"}
        </span>
        <h2>{lesson.title}</h2>
      </div>
      <div className="guided-stages" role="group" aria-label="학습 진행 단계">
        {["개념 읽기", "예시 보기", "직접 해보기"].map((label, index) => (
          <button
            key={label}
            aria-pressed={stage === index}
            onClick={() => changeStage(index)}
          >
            <span>{index + 1}</span>
            {label}
          </button>
        ))}
      </div>
      <div className="guided-body">
        <h3 ref={heading} tabIndex={-1}>
          {
            [
              "먼저, 어떤 뜻인지 알아볼까요?",
              "예시와 결과를 함께 살펴봐요",
              "이제 작은 실습을 해볼까요?",
            ][stage]
          }
        </h3>
        {stage === 0 && (
          <>
            <p className="muted">
              한 문장씩 읽어보세요. 모두 외우지 않아도 괜찮아요.
            </p>
            <ul className="guided-concepts">
              {lesson.concept.split(/(?<=[.!?])\s+/).map((sentence, i) => (
                <li key={i}>{sentence}</li>
              ))}
            </ul>
          </>
        )}
        {stage === 1 && (
          <>
            <p className="muted">
              먼저 코드를 읽고, 아래 결과와 비교해 보세요. 일부 코드는 프로젝트
              안에 넣어 사용하는 예시예요.
            </p>
            <pre className="development-code">
              <code>{lesson.example}</code>
            </pre>
            <div className="guided-result">
              <strong>이렇게 되면 성공이에요</strong>
              <p>{lesson.expected}</p>
            </div>
          </>
        )}
        {stage === 2 && (
          <>
            <p className="guided-task">{lesson.task}</p>
            {practiceUrl && <Link className="button primary" to={practiceUrl}>코딩 연습실에서 실행하기 →</Link>}
            <p className="muted small">
              내 컴퓨터의 편집기와 실행 환경에서 연습하세요. 실습 후 아래 항목을
              확인해 주세요.
            </p>
            <fieldset className="lesson-quiz">
              <legend>해봤다면 체크해 주세요</legend>
              {[
                "배운 내용을 내 말로 설명할 수 있어요.",
                "예시를 참고해 직접 실습했어요.",
                "다른 값을 넣거나 실패하는 경우도 확인했어요.",
              ].map((label, i) => (
                <label key={label}>
                  <input
                    type="checkbox"
                    checked={checks[i]}
                    onChange={(event) =>
                      setChecks(
                        checks.map((value, index) =>
                          index === i ? event.target.checked : value,
                        ),
                      )
                    }
                  />
                  {label}
                </label>
              ))}
            </fieldset>
            <p className="muted small">
              {completed
                ? "이미 완료한 단원이에요. 언제든 다시 연습해도 좋아요."
                : "세 항목을 체크하면 학습 완료 버튼을 누를 수 있어요."}
            </p>
            <button
              className="button primary"
              disabled={!completed && !checks.every(Boolean)}
              onClick={() => save(!completed)}
            >
              {completed ? "완료 취소" : "학습 완료로 표시"}
            </button>
          </>
        )}
      </div>
      <div className="guided-stage-actions">
        {stage > 0 && (
          <button
            className="button secondary"
            onClick={() => changeStage(stage - 1)}
          >
            앞 단계 다시 보기
          </button>
        )}
        {stage < 2 && (
          <button
            className="button primary"
            onClick={() => changeStage(stage + 1)}
          >
            {stage === 0
              ? "이해했어요 · 예시 보기 →"
              : "예시를 봤어요 · 실습하기 →"}
          </button>
        )}
      </div>
      <details className="guided-details">
        <summary>메모 남기기 · 선택 사항</summary>
        <label className="learning-note">
          오늘 알게 된 것을 한 줄로 적어보세요.
          <textarea
            aria-label="학습 메모"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={5000}
            rows={3}
          />
        </label>
        <button className="button secondary" onClick={() => save(completed)}>
          메모 저장
        </button>
      </details>
      <p role="status">{message}</p>
    </article>
  );
}
