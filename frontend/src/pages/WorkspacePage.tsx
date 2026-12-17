/**
 * 역할: 문제 상세·코드 초안·메모·언어 설정·너비 조절·실행/제출 화면이다.
 * 수정 위치: 문제 콘텐츠는 카탈로그, Monaco 내부 옵션은 CodeEditor, 제출 저장은 AppState, 백엔드 평가는 submission 패키지를 수정한다.
 * 연결 흐름: 문제 조회 → 사용자/문제별 WorkspaceContent → 초안 저장 및 제출 → 결과 폴링
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { ArrowLeft, Play, RotateCcw, Send } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { getJson } from "../api/client";
import EditorBoundary from "../components/EditorBoundary";
import { useAppState } from "../services/AppState";
import { problems, simulate } from "../services/data";
import { practiceExercises, practiceLink } from "../services/practiceExercises";
import type { Problem, Submission } from "../types";
import { readLocal, removeLocal, writeLocal } from "../utils/storage";
import { useJudgeCapabilities, judgeStatus } from "../services/judge";
// Monaco 코드는 문제 화면에 진입한 뒤 추가 로딩한다. 기본 홈페이지 번들에 넣지 않는다.
const CodeEditor = lazy(() => import("../components/CodeEditor"));
// 사용자에게 보이는 언어 이름을 Monaco 내부 언어 ID로 바꾼다. 새 언어는 문법 모듈/카탈로그도 추가한다.
const editorLanguages: Record<string, string> = {
  Python: "python",
  Java: "java",
  JavaScript: "javascript",
  TypeScript: "typescript",
  SQL: "sql",
  "HTML/CSS": "html",
  Kotlin: "kotlin",
  C: "c",
  "C++": "cpp",
  Arduino: "cpp",
  JSP: "html",
};
export default function WorkspacePage({ dark }: { dark: boolean }) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { scope, serverMode } = useAppState();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    // URL의 문제 ID가 바뀌면 이전 상세 요청을 취소하고 새 문제를 읽는다.
    const abort = new AbortController();
    setProblem(null);
    setError("");
    (serverMode
      ? getJson<Problem>(`/problems/${id}`, abort.signal)
      : Promise.resolve(problems.find((p) => p.id === Number(id)) ?? null)
    )
      .then((p) => {
        if (!abort.signal.aborted) {
          if (!p) setError("문제를 찾을 수 없습니다.");
          else setProblem(p);
        }
      })
      .catch((e) => {
        if (!abort.signal.aborted)
          setError(e instanceof Error ? e.message : "불러오기 실패");
      });
    return () => abort.abort();
  }, [id, retry, serverMode]);
  if (error)
    return (
      <div className="empty" role="alert">
        <p>{error}</p>
        <button
          className="button secondary"
          onClick={() => setRetry((n) => n + 1)}
        >
          다시 시도
        </button>
        <Link to="/problems">목록으로</Link>
      </div>
    );
  if (!problem)
    return (
      <div className="empty" role="status">
        문제를 불러오는 중…
      </div>
    );
  return (
    // key가 사용자/문제 변경 시 편집 상태를 다시 만들어 다른 계정의 코드가 남지 않게 한다.
    <WorkspaceContent
      key={`${scope}:${id}:${params.get("language") ?? ""}`}
      problem={problem}
      dark={dark}
    />
  );
}
function WorkspaceContent({
  problem,
  dark,
}: {
  problem: Problem;
  dark: boolean;
}) {
  const app = useAppState();
  const judge = useJudgeCapabilities();
  const accountSubmission = app.serverMode && !!app.user;
  const actualSubmission = accountSubmission && judge.data?.mode === "judge0";
  const id = problem.id;
  const [params] = useSearchParams();
  // URL 언어도 문제의 지원 목록으로 검증하고, 지원하지 않으면 기본 언어로 복구한다.
  const requestedLanguage = params.get("language") ?? "";
  const [language, setLanguage] = useState(
    problem.languages.includes(requestedLanguage)
      ? requestedLanguage
      : problem.languages[0],
  );
  const eligible =
    !!judge.data?.languages.includes(language) &&
    !!judge.data?.problemIds.includes(problem.id);
  const [code, setCode] = useState("");
  const [font, setFont] = useState(16);
  const [theme, setTheme] = useState(dark ? "vs-dark" : "light");
  const [split, setSplit] = useState(43);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [tab, setTab] = useState("테스트케이스");
  const [note, setNote] = useState(app.state.notes[id] ?? "");
  const [noteDirty, setNoteDirty] = useState(false);
  const [restored, setRestored] = useState(false);
  const [saved, setSaved] = useState(true);
  const [reset, setReset] = useState(false);
  const [result, setResult] = useState<Submission | null>(null);
  const [plain, setPlain] = useState(false);
  const [ready, setReady] = useState(false);
  const [editorKey, setEditorKey] = useState(0);
  const container = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  // 초안 저장 키는 사용자·문제·언어별로 분리한다. 서비스명 변경만으로 이 키를 바꾸면 기존 초안을 못 찾는다.
  const draftKey = `draft:${app.scope}:${id}:${language}`;
  useEffect(() => {
    // 저장된 미제출 초안이 있으면 복원하고 없을 때만 해당 문제/언어의 시작 코드를 표시한다.
    const draft = readLocal<{ source: string; updatedAt: string } | null>(
      draftKey,
      null,
    );
    setCode(draft?.source ?? problem.starters[language] ?? "");
    setRestored(Boolean(draft));
    setReset(false);
  }, [draftKey, language, problem]);
  useEffect(() => {
    // 서버 요약을 다시 받아도 사용자가 아직 저장하지 않은 메모 입력은 유지한다.
    if (!noteDirty) setNote(app.state.notes[id] ?? "");
  }, [app.state.notes, id, noteDirty]);
  useEffect(() => {
    // 에디터 준비가 오래 걸리면 기본 textarea로 전환해 코드 입력 자체는 계속 가능하게 한다.
    if (ready || plain) return;
    const timeout = window.setTimeout(() => setPlain(true), 15000);
    return () => clearTimeout(timeout);
  }, [ready, plain, editorKey]);
  useEffect(() => {
    // PC 문제/에디터 분할선을 드래그하는 처리다. 키보드 방향키 조절은 아래 separator JSX에 있다.
    const move = (e: PointerEvent) => {
      if (dragging.current && container.current) {
        const r = container.current.getBoundingClientRect();
        setSplit(
          Math.min(65, Math.max(28, ((e.clientX - r.left) / r.width) * 100)),
        );
      }
    };
    const stop = () => {
      dragging.current = false;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
    };
  }, []);
  // 코드 편집 내용은 먼저 화면에 반영하고 사용자별 초안으로 저장한다. 실패 시 복사 보관 안내를 띄운다.
  function change(value: string) {
    setCode(value);
    setSaved(
      writeLocal(draftKey, {
        source: value,
        updatedAt: new Date().toISOString(),
      }),
    );
  }
  // 실행 버튼은 항상 모의 실행이다. 제출 버튼은 AppState를 거쳐 서버 모드 또는 모의 기록으로 분기한다.
  async function run(submit: boolean) {
    setBusy(true);
    setMessage("");
    setTab("실행 결과");
    try {
      if (submit) setResult(await app.submit(id, language, code));
      else {
        const response = await simulate(code, false);
        setResult({
          id: "preview",
          problemId: id,
          source: code,
          language,
          status: "SIMULATED",
          message: response.message,
          simulated: true,
          runtimeMs: 0,
          memoryKb: 0,
          createdAt: new Date().toISOString(),
        });
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "처리 실패");
    } finally {
      setBusy(false);
    }
  }
  // 실제 채점은 비동기이므로 처음 받은 결과보다 폴링으로 갱신된 공유 상태를 우선 표시한다.
  const current =
    app.state.submissions.find((s) => s.id === result?.id) ?? result;
  // Monaco 로딩 실패 시에도 동일한 code 상태를 편집하는 기본 입력기다. 별도 복사본을 만들지 않는다.
  const fallback = (
    <div className="editor-fallback">
      <p className="muted small">
        기본 코드 입력기 · 고급 에디터를 불러오지 못해도 작성할 수 있습니다.
      </p>
      <textarea
        aria-label="기본 코드 입력기"
        spellCheck={false}
        value={code}
        onChange={(e) => change(e.target.value)}
      />
      <button
        className="text-button"
        onClick={() => {
          setPlain(false);
          setReady(false);
          setEditorKey((n) => n + 1);
        }}
      >
        고급 에디터 다시 시도
      </button>
    </div>
  );
  return (
    <div className="workspace-page">
      <div className="workspace-title">
        <Link to="/problems" className="icon-btn" aria-label="문제 목록으로">
          <ArrowLeft size={19} />
        </Link>
        <span className={`badge difficulty-${problem.difficulty}`}>
          {problem.difficulty}
        </span>
        <h1>{problem.title}</h1>
        <span className="muted">#{id}</span>
      </div>
      <div className="simulation-banner">
        {actualSubmission
          ? eligible
            ? judge.data?.message
              : `현재 실제 채점 지원: ${judge.data?.problemIds.join(", ")}번 · ${judge.data?.languages.join(", ")}`
          : "모의 제출은 정확성을 평가하지 않습니다. 실제 채점은 로그인 후 활성화된 문제와 언어에서 사용할 수 있습니다."}{" "}
        실행 버튼은 항상 모의 실행입니다.{" "}
        {problem.execution === "MANUAL" ? "이 문제는 수동 실습입니다." : ""}
        {accountSubmission &&
          (!judge.data || (actualSubmission && !judge.data.ready)) && (
            <button className="text-button" onClick={judge.retry}>
              채점 상태 다시 확인
            </button>
          )}
      </div>
      {judge.error && (
        <p role="alert" className="error-text">
          {judge.error}
        </p>
      )}
      <div className="global-notice">
        <Link
          className="text-link"
          to={practiceLink(
            (
              practiceExercises.find(
                (item) => item.subject === problem.subject,
              ) ??
              practiceExercises.find(
                (item) =>
                  item.subject ===
                  (problem.type === "데이터베이스"
                    ? "데이터베이스"
                    : problem.type === "웹 개발"
                      ? "웹 프로그래밍"
                      : problem.type === "임베디드"
                        ? "센서활용 프로그래밍"
                        : "알고리즘"),
              )!
            ).id,
          )}
        >
          과목별 코딩 연습실에서 실제 코드 실행하기 →
        </Link>
      </div>
      {message && (
        <p
          className={`global-notice ${message === "메모를 저장했습니다." ? "success" : "error-text"}`}
          role={message === "메모를 저장했습니다." ? "status" : "alert"}
        >
          {message}
        </p>
      )}
      <div className="workspace-split" ref={container}>
        <article className="statement" style={{ flexBasis: `${split}%` }}>
          <div className="eyebrow">PROBLEM DESCRIPTION</div>
          <h2>문제 설명</h2>
          <p>{problem.statement}</p>
          <h3>제한사항</h3>
          <ul>
            {problem.constraints.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <h3>입력 형식</h3>
          <p>{problem.inputFormat}</p>
          <h3>출력 형식</h3>
          <p>{problem.outputFormat}</p>
          <h3>작성 규칙</h3>
          <p>{problem.contract}</p>
          <h3>입출력 예제</h3>
          {problem.examples.map((example, i) => (
            <div key={i}>
              <strong>예제 {i + 1}</strong>
              <div className="example-pair">
                <div>
                  <span className="muted small">입력</span>
                  <pre>{example.input}</pre>
                </div>
                <div>
                  <span className="muted small">출력</span>
                  <pre>{example.output}</pre>
                </div>
              </div>
            </div>
          ))}
          <h3>나의 풀이 메모</h3>
          <textarea
            aria-label="문제별 메모"
            maxLength={10000}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setNoteDirty(true);
            }}
          />
          <button
            className="button secondary"
            disabled={busy}
            onClick={async () => {
              try {
                await app.note(id, note);
                setNoteDirty(false);
                setMessage("메모를 저장했습니다.");
              } catch (e) {
                setMessage(e instanceof Error ? e.message : "저장 실패");
              }
            }}
          >
            메모 저장
          </button>
          <p className="muted small">
            {noteDirty
              ? "저장하지 않은 변경이 있습니다."
              : app.serverMode && app.user
                ? "계정에 메모 저장"
                : "이 브라우저의 체험 기록에 저장"}
          </p>
        </article>
        <div
          className="resize-handle"
          role="separator"
          aria-label="문제와 에디터 너비 조절"
          aria-orientation="vertical"
          aria-valuenow={Math.round(split)}
          aria-valuemin={28}
          aria-valuemax={65}
          tabIndex={0}
          onPointerDown={(e) => {
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onKeyDown={(e) => {
            if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              setSplit((s) =>
                Math.min(
                  65,
                  Math.max(28, s + (e.key === "ArrowLeft" ? -2 : 2)),
                ),
              );
            }
          }}
        >
          <span />
        </div>
        <section className="editor-pane">
          <div className="editor-toolbar">
            <select
              aria-label="프로그래밍 언어"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {problem.languages.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <select
              aria-label="에디터 테마"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              <option value="light">라이트</option>
              <option value="vs-dark">다크</option>
            </select>
            <select
              aria-label="글자 크기"
              value={font}
              onChange={(e) => setFont(Number(e.target.value))}
            >
              {[14, 16, 18, 20].map((n) => (
                <option key={n} value={n}>
                  {n}px
                </option>
              ))}
            </select>
            <button
              className="icon-btn push"
              aria-label="코드 초기화"
              onClick={() => setReset(true)}
            >
              <RotateCcw size={16} />
            </button>
          </div>
          {restored && (
            <div className="draft-status" role="status">
              미제출 초안을 복원했습니다.
              <button
                className="text-button"
                onClick={() => setRestored(false)}
              >
                확인
              </button>
            </div>
          )}
          {reset && (
            <div className="confirm-reset" role="alert">
              <p>현재 초안을 지우고 시작 코드로 초기화할까요?</p>
              <button
                className="button secondary"
                onClick={() => setReset(false)}
              >
                취소
              </button>
              <button
                className="button primary"
                onClick={() => {
                  removeLocal(draftKey);
                  setCode(problem.starters[language] ?? "");
                  setRestored(false);
                  setReset(false);
                }}
              >
                초기화 확인
              </button>
            </div>
          )}
          {plain ? (
            fallback
          ) : (
            <EditorBoundary key={editorKey} fallback={fallback}>
              <Suspense
                fallback={
                  <div className="empty">
                    에디터를 불러오는 중…
                    <button
                      className="text-button"
                      onClick={() => setPlain(true)}
                    >
                      기본 입력기 사용
                    </button>
                  </div>
                }
              >
                <CodeEditor
                  value={code}
                  language={editorLanguages[language]}
                  theme={theme}
                  fontSize={font}
                  onChange={change}
                  onReady={() => setReady(true)}
                />
              </Suspense>
            </EditorBoundary>
          )}
          <div className="draft-status" role="status">
            {saved
              ? "현재 사용자 초안 자동 저장"
              : "초안 저장 실패 · 코드를 복사해 보관하세요."}
            <button className="text-button" onClick={() => setPlain((v) => !v)}>
              {plain ? "Monaco 사용" : "기본 입력기 사용"}
            </button>
          </div>
          <div className="run-toolbar">
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => run(false)}
            >
              <Play size={15} />
              모의 실행
            </button>
            <button
              className="button primary"
              disabled={
                busy ||
                (accountSubmission && !judge.data) ||
                (actualSubmission && (!judge.data?.ready || !eligible))
              }
              onClick={() => run(true)}
            >
              <Send size={15} />
              {busy ? "처리 중…" : actualSubmission ? "정답 제출" : "모의 제출"}
            </button>
          </div>
          <div className="result-tabs" role="tablist">
            {["테스트케이스", "실행 결과", "컴파일 오류"].map((t) => (
              <button
                key={t}
                role="tab"
                id={`tab-${t}`}
                aria-controls="result-panel"
                aria-selected={tab === t}
                className={tab === t ? "selected" : ""}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div
            className="result-body"
            id="result-panel"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
            aria-live="polite"
          >
            {tab === "테스트케이스" ? (
              <pre>
                {problem.examples
                  .map(
                    (ex, i) =>
                      `예제 ${i + 1}\n${ex.input}\n예상 출력: ${ex.output}`,
                  )
                  .join("\n\n")}
              </pre>
            ) : tab === "컴파일 오류" ? (
              <p>
                {current?.status === "COMPILE_ERROR"
                  ? current.message
                  : "실제 평가가 수행된 경우에만 컴파일 오류 상태가 표시됩니다."}
              </p>
            ) : busy ? (
              <p>처리 중…</p>
            ) : current ? (
              <>
                <span className="badge blue">
                  {current.simulated ? "시뮬레이션" : "격리 채점"}
                </span>
                <h3>{judgeStatus(current.status)}</h3>
                <p>{current.message}</p>
                {!current.simulated && (current.totalCases ?? 0) > 0 && (
                  <div className="judge-progress">
                    <label>
                      테스트 통과 {current.passedCases ?? 0} /{" "}
                      {current.totalCases}
                      <progress
                        aria-label="채점 진행률"
                        value={current.passedCases ?? 0}
                        max={current.totalCases}
                      />
                    </label>
                  </div>
                )}
                {!current.simulated &&
                  !["QUEUED", "RUNNING", "FAILED"].includes(current.status) && (
                    <p className="muted small">
                      실행 시간 {current.runtimeMs}ms · 메모리{" "}
                      {current.memoryKb}
                      KB
                    </p>
                  )}
              </>
            ) : (
              <p>실행 또는 제출 결과가 여기에 표시됩니다.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
