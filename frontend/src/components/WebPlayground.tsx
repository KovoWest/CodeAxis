/**
 * 역할: HTML·CSS·JavaScript 세 파일을 편집하고 실제 DOM 변경 결과와 콘솔을 보여준다.
 * 수정 위치: 편집 칸과 초안 저장은 여기, 실행 격리는 services/webPractice에 있다.
 * 연결 흐름: 사용자별 초안 → Worker 실행 → 미리보기 → 클릭/입력 이벤트 재실행.
 */
import { useEffect, useRef, useState } from "react";
import { previewDocument, startWebPractice } from "../services/webPractice";
import { readLocal, writeLocal } from "../utils/storage";
const initialCss =
  "/* 홈페이지의 배치와 색상을 바꿔보세요. */\nbody { font-family: sans-serif; padding: 24px; }\nmain { border: 1px solid #cbd5e1; border-radius: 16px; padding: 24px; }\nh1 { color: #2563eb; }\nbutton { padding: 12px 18px; cursor: pointer; }";
const initialJs =
  '// 버튼을 누를 때 화면의 문장을 갱신합니다.\nlet count = 0;\ndocument.querySelector("#increment").addEventListener("click", () => {\n  count += 1;\n  document.querySelector("#count").textContent = `클릭 횟수: ${count}`;\n  console.log("현재 횟수", count);\n});';
export default function WebPlayground({
  scope,
  html,
}: {
  scope: string;
  html: string;
}) {
  const key = `practice-web:v1:${scope}`;
  const raw = useRef(
    readLocal<{ html: string; css: string; javascript: string } | null>(
      key,
      null,
    ),
  );
  const [files, setFiles] = useState({
    html: typeof raw.current?.html === "string" ? raw.current.html : html,
    css: typeof raw.current?.css === "string" ? raw.current.css : initialCss,
    javascript:
      typeof raw.current?.javascript === "string"
        ? raw.current.javascript
        : initialJs,
  });
  const [preview, setPreview] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [running, setRunning] = useState(false);
  const [saved, setSaved] = useState(true);
  const [reset, setReset] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);
  const session = useRef<ReturnType<typeof startWebPractice> | null>(null);
  const previewToken = useRef("");
  const inputFocus = useRef<
    { id: string; start: number | null; end: number | null } | undefined
  >(undefined);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.source !== frame.current?.contentWindow ||
        event.data?.token !== previewToken.current
      )
        return;
      if (event.data.type === "practice-web-ready") {
        frame.current?.scrollIntoView({ block: "nearest" });
        setPreviewReady(true);
        return;
      }
      if (event.data.type !== "practice-web-event") return;
      const data = event.data;
      inputFocus.current =
        data.event === "input" && /^\d+$/.test(data.id)
          ? {
              id: data.id,
              start: typeof data.start === "number" ? data.start : null,
              end: typeof data.end === "number" ? data.end : null,
            }
          : undefined;
      session.current?.dispatch(event.data);
    };
    window.addEventListener("message", receive);
    return () => {
      window.removeEventListener("message", receive);
      session.current?.stop();
    };
  }, []);
  function stop() {
    session.current?.stop();
    session.current = null;
    setBusy(false);
    setRunning(false);
  }
  function change(next: typeof files) {
    stop();
    setFiles(next);
    setSaved(writeLocal(key, next));
    setError("");
    setPreview("");
    setOutput("");
  }
  function execute() {
    stop();
    setBusy(true);
    setError("");
    setOutput("");
    setPreview("");
    inputFocus.current = undefined;
    session.current = startWebPractice(
      files,
      (value) => {
        setPreviewReady(false);
        previewToken.current = crypto.randomUUID();
        setPreview(
          previewDocument(value.html, previewToken.current, inputFocus.current),
        );
        setOutput(value.output);
        setBusy(false);
        setRunning(true);
      },
      (message) => {
        setError(message);
        setBusy(false);
        setRunning(false);
      },
    );
  }
  return (
    <section className="web-playground">
      <p className="practice-scope">
        미리보기의 버튼·입력·폼 이벤트를 연습할 수 있어요. JavaScript는 별도
        실행 공간의 DOM 모델에서 동작해요. 외부 라이브러리·브라우저 전용
        저장소·레이아웃 측정·실제 서버 요청은 지원하지 않아요.
      </p>
      <div className="web-files">
        {(["html", "css", "javascript"] as const).map((file) => (
          <label key={file}>
            {file === "html"
              ? "index.html"
              : file === "css"
                ? "style.css"
                : "script.js"}
            <textarea
              aria-label={`웹 ${file} 코드`}
              value={files[file]}
              maxLength={50000}
              spellCheck={false}
              onChange={(event) =>
                change({ ...files, [file]: event.target.value })
              }
            />
          </label>
        ))}
      </div>
      <div className="practice-actions">
        <button className="button primary" disabled={busy} onClick={execute}>
          {busy ? "홈페이지 실행 중…" : "홈페이지 실행"}
        </button>
        {(running || busy) && (
          <button className="button secondary" onClick={stop}>
            웹 실행 중지
          </button>
        )}
        <button className="text-button" onClick={() => setReset(true)}>
          웹 예제로 초기화
        </button>
        <span className="muted small">
          {saved
            ? "언어별 초안 자동 저장"
            : "저장 실패 · 코드를 복사해 보관하세요"}
        </span>
      </div>
      {reset && (
        <div className="confirm-reset">
          <p>세 파일을 처음 예제로 되돌릴까요?</p>
          <button className="button secondary" onClick={() => setReset(false)}>
            취소
          </button>
          <button
            className="button primary"
            onClick={() => {
              change({ html, css: initialCss, javascript: initialJs });
              setReset(false);
            }}
          >
            웹 초기화 확인
          </button>
        </div>
      )}
      {error && (
        <pre role="alert" className="practice-error">
          {error}
        </pre>
      )}
      <section className="panel practice-output-panel">
        <h2>내 홈페이지 미리보기</h2>
        <p role="status">
          {busy
            ? "실행 환경을 준비하고 있어요."
            : running
              ? "화면의 버튼을 눌러 동작을 확인해 보세요."
              : preview
                ? "실행이 중지됐어요. 화면을 다시 조작하려면 실행하세요."
                : "세 파일을 작성한 뒤 홈페이지 실행을 누르세요."}
        </p>
        {preview && (
          <iframe
            ref={frame}
            title="내 홈페이지 미리보기"
            sandbox="allow-scripts"
            srcDoc={preview}
            referrerPolicy="no-referrer"
            style={{ pointerEvents: previewReady && running ? "auto" : "none" }}
          />
        )}
        <h3>웹 콘솔 출력</h3>
        <pre className="practice-output">{output || "(출력 없음)"}</pre>
      </section>
    </section>
  );
}
