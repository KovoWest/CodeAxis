/**
 * 역할: 언어·교과목 단원의 예제와 실습 자가 점검을 표시한다.
 * 수정 위치: 완료 조건·메모 입력·예제 전환은 여기에서 수정한다.
 * 연결 흐름: 단원 데이터 → 예제 또는 실습 → 진도 저장 콜백
 */
import { useState } from "react";
import ExampleReader from "./ExampleReader";
import type { LearningExample } from "../services/languageExamples";
interface Props {
  title: string;
  concept: string;
  task: string;
  code?: string;
  result?: string;
  examples?: LearningExample[];
  completed: boolean;
  note: string;
  onSave: (completed: boolean, note: string) => boolean;
}
export default function LessonPanel(props: Props) {
  const [exampleIndex, setExampleIndex] = useState(0);
  const [solvedExample, setSolvedExample] = useState(false);
  const [checks, setChecks] = useState<boolean[]>([false, false, false]);
  const [note, setNote] = useState(props.note);
  const [message, setMessage] = useState("");
  const examples: LearningExample[] =
    props.code && props.result
      ? [
          {
            title: "기본 예제",
            concept: props.concept,
            code: props.code,
            result: props.result,
            task: props.task,
          },
          ...(props.examples ?? []),
        ]
      : [];
  const ready = examples.length ? solvedExample : checks.every(Boolean);
  // 예제 선택은 메모와 단원 진도를 보존하지만 확인 문제의 답은 ExampleReader의 key로 초기화한다.
  function save(completed: boolean) {
    setMessage(
      props.onSave(completed, note)
        ? "이 브라우저에 저장했습니다."
        : "저장하지 못했습니다. 메모를 별도로 복사해 주세요.",
    );
  }
  return (
    <article id="active-lesson" tabIndex={-1} className="panel lesson-content">
      <div className="section-title">
        <h2>{props.title}</h2>
        <span className="badge blue">
          {props.completed ? "학습 완료" : "학습 중"}
        </span>
      </div>
      <h3>핵심 개념</h3>
      <p>{props.concept}</p>
      {examples.length > 0 ? (
        <>
          <div className="example-picker" role="group" aria-label="예제 선택">
            {examples.map((example, index) => (
              <button
                key={example.title}
                aria-pressed={index === exampleIndex}
                onClick={() => setExampleIndex(index)}
              >
                <small>
                  예제 {index + 1} · {index === 0 ? "기본" : "응용"}
                </small>
                <strong>{example.title}</strong>
              </button>
            ))}
          </div>
          <ExampleReader
            key={exampleIndex}
            example={examples[exampleIndex]}
            onSolved={() => setSolvedExample(true)}
          />
        </>
      ) : (
        <>
          <h3>직접 해보기</h3>
          <p>{props.task}</p>
          <p className="muted small">
            안내된 개발 환경에서 실습하세요. 이 화면은 코드를 실행하거나 자동
            채점하지 않습니다.
          </p>
          <fieldset className="lesson-quiz">
            <legend>실습 자가 점검</legend>
            {[
              "핵심 개념을 내 말로 설명했습니다.",
              "선택한 언어의 환경에서 실습했습니다.",
              "경계값 또는 실패 상황을 확인했습니다.",
            ].map((label, i) => (
              <label key={label}>
                <input
                  type="checkbox"
                  checked={checks[i]}
                  onChange={(e) =>
                    setChecks(
                      checks.map((value, index) =>
                        index === i ? e.target.checked : value,
                      ),
                    )
                  }
                />
                {label}
              </label>
            ))}
          </fieldset>
        </>
      )}
      <details className="beginner-details">
        <summary>헷갈리는 코딩 용어 살펴보기</summary>
        <dl className="coding-glossary">
          <dt>변수</dt>
          <dd>이름을 붙여 값을 저장하는 공간이에요.</dd>
          <dt>조건문</dt>
          <dd>조건에 따라 실행할 코드를 고르는 방법이에요.</dd>
          <dt>반복문</dt>
          <dd>같은 작업을 여러 번 하는 방법이에요.</dd>
          <dt>함수</dt>
          <dd>자주 쓸 작업을 하나의 이름으로 묶은 것이에요.</dd>
          <dt>배열 / 리스트</dt>
          <dd>여러 값을 순서대로 모아두는 자료예요.</dd>
        </dl>
      </details>
      <label className="learning-note">
        복습 메모{" "}
        <span className="muted small">
          선택 사항 · 이해한 점을 한 줄로 남겨보세요
        </span>
        <textarea
          aria-label="학습 메모"
          value={note}
          maxLength={5000}
          onChange={(e) => setNote(e.target.value)}
          placeholder="예: 변수 이름을 바꾸어도 계산 방법은 같아요."
          rows={3}
        />
      </label>
      <p className="completion-help">
        {props.completed
          ? "이 단원은 완료했어요. 다른 예제도 자유롭게 연습하세요."
          : ready
            ? "잘했어요! 아래 버튼으로 단원을 완료하고 다음 단원으로 이동하세요."
            : examples.length
              ? "예제 중 하나의 확인 문제를 맞히면 학습 완료 버튼이 열려요."
              : "위의 실습 자가 점검을 모두 체크하면 완료할 수 있어요."}
      </p>
      <div className="learning-actions">
        <button
          className="button secondary"
          onClick={() => save(props.completed)}
        >
          메모 저장
        </button>
        <button
          className="button primary"
          disabled={!props.completed && !ready}
          onClick={() => save(!props.completed)}
        >
          {props.completed ? "완료 취소" : "학습 완료로 표시"}
        </button>
      </div>
      <p role="status">{message}</p>
    </article>
  );
}
