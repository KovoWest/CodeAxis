/**
 * 역할: 예제 및 자유 코딩의 코드·입력·출력·초안·다운로드를 관리한다.
 * 수정 위치: 편집 상태와 실행 분기는 여기, 실행기는 practiceRunner/nativePractice에서 수정한다.
 * 연결 흐름: 언어별 초안 → 브라우저 또는 격리 컴파일 → 실제 출력·오류
 */
import { useEffect, useRef, useState } from "react";
import type { PracticeExercise } from "../services/practiceExercises";
import {
  runPractice,
  type PracticeResult,
  type RunHandle,
  type BrowserLanguage,
} from "../services/practiceRunner";
import { readLocal, writeLocal } from "../utils/storage";
import { runNativePractice } from "../services/nativePractice";
import { programs } from "../services/practicePrograms";
export default function PracticeEditor({
  exercise,
  scope,
  free = false,
  executionBlocked = "",
}: {
  exercise: PracticeExercise;
  scope: string;
  free?: boolean;
  // 실행 서버가 준비되지 않아도 코드 작성·저장·다운로드는 계속 제공한다.
  executionBlocked?: string;
}) {
  const key = `practice:v1:${scope}:${exercise.id}`;
  const draft = useRef(
    readLocal<{ source: string; stdin: string } | null>(key, null),
  );
  const [source, setSource] = useState(
    typeof draft.current?.source === "string"
      ? draft.current.source
      : exercise.source,
  );
  const [stdin, setStdin] = useState(
    typeof draft.current?.stdin === "string"
      ? draft.current.stdin
      : exercise.stdin,
  );
  const [saved, setSaved] = useState(true);
  const [reset, setReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PracticeResult | null>(null);
  const [preview, setPreview] = useState("");
  const handle = useRef<RunHandle | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      handle.current?.stop();
    };
  }, []);
  function change(code: string, input = stdin) {
    setSource(code);
    setStdin(input);
    setResult(null); // 코드 수정 후 이전 성공 표시를 남기지 않는다.
    setPreview("");
    setSaved(writeLocal(key, { source: code, stdin: input }));
  }
  async function execute() {
    if (executionBlocked) return;
    setResult(null);
    const program = programs.find(
      (item) => item.language === exercise.language,
    );
    if (program?.runtime === "external") {
      setResult({ output: "", error: program.help });
      return;
    }
    if (exercise.language === "HTML/CSS") {
      // 스크립트를 비활성화해 반복문으로 화면이 멈추는 일을 막고 외부 통신도 제한한다.
      setPreview(
        `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; form-action 'none'; base-uri 'none';">${source}`,
      );
      setResult({
        output: "HTML/CSS 변경을 미리보기에 반영했습니다.",
        error: "",
      });
      return;
    }
    setBusy(true);
    const execution =
      program?.runtime === "native"
        ? runNativePractice(exercise.language, source, stdin)
        : runPractice({
            language: exercise.language as BrowserLanguage,
            source,
            stdin,
            setup: exercise.setup,
          });
    handle.current = execution;
    const value = await execution.result;
    if (mounted.current) {
      setResult(value);
      setBusy(false);
      handle.current = null;
    }
  }
  // 외부 개발 도구에서도 같은 코드를 열 수 있도록 현재 편집 내용을 파일로 내보낸다.
  function download() {
    const link = document.createElement("a");
    const url = URL.createObjectURL(
      new Blob([source], { type: "text/plain;charset=utf-8" }),
    );
    link.href = url;
    link.download =
      programs.find((item) => item.language === exercise.language)?.file ??
      "practice.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const normalize = (value: string) =>
    value
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => line.trimEnd())
      .join("\n")
      .trimEnd();
  const matches =
    result &&
    !result.error &&
    normalize(result.output) === normalize(exercise.expected);
  return (
    <>
      <section className="panel practice-task">
        <h2>{exercise.title}</h2>
        <p>{exercise.task}</p>
        {exercise.note && <p className="practice-scope">{exercise.note}</p>}
        <p className="muted small">
          ① 예제 실행 → ② 코드 수정 → ③ 다시 실행하며 결과 비교
        </p>
      </section>
      <div className="practice-layout">
        <section className="panel practice-code-panel">
          <div className="section-title">
            <h2>코드 작성</h2>
            <span className="muted small">
              {saved
                ? "이 브라우저에 초안 저장됨"
                : "저장 실패 · 코드를 복사해 보관하세요"}
            </span>
          </div>
          <label htmlFor="practice-source" className="muted small">
            {exercise.language} · Tab 대신 공백으로 들여쓰기할 수 있어요.
          </label>
          <textarea
            id="practice-source"
            aria-label="연습 코드"
            spellCheck={false}
            value={source}
            maxLength={50000}
            disabled={busy}
            onChange={(event) => change(event.target.value)}
          />
          {exercise.language !== "HTML/CSS" && exercise.language !== "SQL" && (
            <label className="practice-input">
              표준 입력 (input / stdin)
              <textarea
                aria-label="실행 입력"
                value={stdin}
                maxLength={10000}
                disabled={busy}
                onChange={(event) => change(source, event.target.value)}
                rows={3}
              />
            </label>
          )}
          {exercise.setup && (
            <details>
              <summary>실행 전에 준비되는 예제 테이블</summary>
              <pre className="development-code">{exercise.setup}</pre>
            </details>
          )}
          <div className="practice-actions">
            <button className="button secondary" onClick={download}>
              코드 파일 다운로드
            </button>
            <button
              className="button primary"
              disabled={busy || !!executionBlocked}
              title={executionBlocked || undefined}
              onClick={execute}
            >
              {busy ? "실행 환경 준비 또는 실행 중…" : "코드 실행"}
            </button>
            {busy && (
              <button
                className="button secondary"
                onClick={() => handle.current?.stop()}
              >
                실행 중지
              </button>
            )}
            <button
              className="text-button"
              disabled={busy}
              onClick={() => setReset(true)}
            >
              예제로 초기화
            </button>
          </div>
          {reset && (
            <div className="confirm-reset">
              <p>작성한 코드를 지우고 처음 예제로 바꿀까요?</p>
              <button
                className="button secondary"
                onClick={() => setReset(false)}
              >
                취소
              </button>
              <button
                className="button primary"
                onClick={() => {
                  change(exercise.source, exercise.stdin);
                  setPreview("");
                  setReset(false);
                }}
              >
                초기화 확인
              </button>
            </div>
          )}
        </section>
        <section className="panel practice-output-panel" aria-label="실행 결과">
          <h2>실행 결과</h2>
          {busy && (
            <p role="status">
              처음 실행할 때 Python 실행 환경 준비에 시간이 걸릴 수 있어요. 준비
              후 실행은 5초로 제한돼요.
            </p>
          )}
          {!result && !busy && (
            <p className="muted">
              ‘코드 실행’을 누르면 여기에 결과가 표시돼요.
            </p>
          )}
          {result && (
            <>
              <p
                role={result.error ? "alert" : "status"}
                className={result.error ? "error-text" : ""}
              >
                {result.error
                  ? "실행 중 문제가 생겼어요"
                  : exercise.language === "HTML/CSS"
                    ? "미리보기를 확인해 보세요"
                    : free
                      ? "코드 실행이 완료됐어요"
                      : matches
                        ? "✓ 예시 출력과 일치해요"
                        : "출력이 예시와 달라요 · 입력과 코드를 확인해 보세요"}
              </p>
              {result.error && (
                <pre className="practice-error">{result.error}</pre>
              )}
              {exercise.language !== "HTML/CSS" && (
                <>
                  <h3>내 출력</h3>
                  <pre className="practice-output">
                    {result.output || "(출력 없음)"}
                  </pre>
                </>
              )}
            </>
          )}
          {exercise.language === "HTML/CSS" && preview && (
            <iframe
              title="HTML 실행 미리보기"
              sandbox=""
              srcDoc={preview}
              referrerPolicy="no-referrer"
            />
          )}
          {!free && exercise.language !== "HTML/CSS" && (
            <>
              <h3>예상 출력 · 기본 입력 기준</h3>
              <pre className="practice-output">{exercise.expected}</pre>
              <p className="muted small">
                입력을 바꾸면 출력도 달라질 수 있어요. SQL 출력의 열은 탭으로
                구분해요.
              </p>
            </>
          )}
        </section>
      </div>
    </>
  );
}
