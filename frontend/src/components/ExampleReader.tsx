/**
 * 역할: 코드 예제·예상 결과·확인 질문을 순서대로 제공한다.
 * 수정 위치: 예제 표시와 정답 확인 동작은 여기에서 수정한다.
 * 연결 흐름: 학습 예제 → 읽기·복사·질문 답변 → 단원 완료 조건
 */
import { useState } from "react";
import type { LearningExample } from "../services/languageExamples";

export default function ExampleReader({
  example,
  onSolved,
}: {
  example: LearningExample;
  onSolved: () => void;
}) {
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");
  const options = [
    "아무 결과도 나타나지 않음",
    example.result,
    "문법 오류가 발생함",
  ];
  for (let i = 0; i < example.title.length % 3; i++)
    options.push(options.shift()!);
  async function copy() {
    try {
      await navigator.clipboard.writeText(example.code);
      setCopyMessage("코드를 복사했어요. 안내된 개발 환경에 붙여 넣어보세요.");
    } catch {
      setCopyMessage(
        "복사하지 못했어요. 코드 영역을 선택해 직접 복사해주세요.",
      );
    }
  }
  return (
    <section className="example-reader" aria-label="선택한 예제">
      <h3>{example.title}</h3>
      <p>{example.concept}</p>
      <div className="example-toolbar">
        <span>먼저 읽고, 결과를 상상해 보세요</span>
        <button className="button secondary" onClick={copy}>
          코드 복사
        </button>
      </div>
      <pre className="learning-code" tabIndex={0} aria-label="예제 코드">
        <code>{example.code}</code>
      </pre>
      <p role="status" className="small">
        {copyMessage}
      </p>
      <details className="beginner-details">
        <summary>어렵다면? 코드 읽는 힌트</summary>
        <p>
          위에서 아래로 읽으며 변수에 저장된 값을 적어보세요. 조건문은 참인
          경로를, 반복문은 한 번씩 실행한 값을 따라가세요. HTML/CSS는 요소와
          스타일이 화면에 어떻게 보일지 생각하면 됩니다.
        </p>
        <p>{example.concept}</p>
      </details>
      <fieldset className="lesson-quiz">
        <legend>코드를 읽고 결과를 예측하세요</legend>
        <p className="muted small">
          틀려도 괜찮아요. 다시 선택하거나 아래 예상 결과를 먼저 살펴보세요.
        </p>
        {options.map((option) => (
          <label
            className={answer === option ? "answer-selected" : ""}
            key={option}
          >
            <input
              type="radio"
              name="prediction"
              checked={answer === option}
              onChange={() => {
                setAnswer(option);
                setChecked(false);
              }}
            />
            {option}
          </label>
        ))}
        <button
          className="button primary"
          disabled={!answer}
          onClick={() => {
            setChecked(true);
            if (answer === example.result) onSolved();
          }}
        >
          답 확인
        </button>
        {checked && (
          <p
            className={answer === example.result ? "success" : ""}
            role="status"
          >
            {answer === example.result
              ? "정답입니다. 예제의 흐름을 이해했어요."
              : "다시 생각해 보세요. 힌트와 예상 결과를 보고 다시 도전해도 좋아요."}
          </p>
        )}
      </fieldset>
      <button
        className="text-button"
        aria-expanded={reveal}
        onClick={() => setReveal(!reveal)}
      >
        예상 결과 {reveal ? "접기" : "보기"}
      </button>
      {reveal && (
        <div className="example-explanation">
          <strong>이런 결과가 나와요</strong>
          <pre className="learning-output">{example.result}</pre>
          <p>{example.concept}</p>
        </div>
      )}
      <div className="try-it-card">
        <span className="eyebrow">한 가지만 바꿔보기</span>
        <h3>직접 해보기</h3>
        <p>{example.task}</p>
        <p className="muted small">
          이 페이지는 코드를 실행하지 않아요. 코드 복사 후 안내된 개발 환경에서
          확인하세요.
        </p>
      </div>
    </section>
  );
}
