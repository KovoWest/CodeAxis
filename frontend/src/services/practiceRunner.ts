/**
 * 역할: 브라우저 코드 실행을 opaque iframe과 Worker로 격리한다.
 * 수정 위치: 시간 제한·메시지 검증·실행 취소는 여기에서 수정한다.
 * 연결 흐름: 코드·입력 → 일회용 Worker → 출력·오류 → 실행 공간 폐기
 */
import workerSource from "./practiceWorker.js?raw";
export type BrowserLanguage =
  "Python" | "JavaScript" | "TypeScript" | "SQL" | "HTML/CSS";
export interface PracticeResult {
  output: string;
  error: string;
}
export interface RunHandle {
  result: Promise<PracticeResult>;
  stop: () => void;
}
export function runPractice(options: {
  language: BrowserLanguage;
  source: string;
  stdin: string;
  setup?: string;
}): RunHandle {
  // allow-same-origin을 부여하지 않아 실행 코드가 계정 쿠키·저장소·DOM을 읽지 못하게 한다.
  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-scripts");
  frame.hidden = true;
  frame.setAttribute("aria-hidden", "true");
  const runtime = new URL("/runtime/", location.origin).href;
  let finish: (result: PracticeResult) => void = () => {};
  let timeout: ReturnType<typeof setTimeout>;
  let settled = false;
  const result = new Promise<PracticeResult>((resolve) => {
    finish = resolve;
  });
  function done(value: PracticeResult) {
    if (settled) return;
    settled = true;
    clearTimeout(timeout);
    window.removeEventListener("message", receive);
    frame.remove();
    finish(value);
  }
  function receive(event: MessageEvent) {
    if (event.source !== frame.contentWindow) return;
    const value = event.data;
    if (!value || typeof value !== "object") return;
    if (value.type === "ready") {
      clearTimeout(timeout);
      timeout = setTimeout(
        () =>
          done({
            output: "",
            error:
              "실행 시간이 5초를 넘었습니다. 반복문을 확인한 뒤 다시 실행하세요.",
          }),
        5000,
      );
    } else if (
      value.type === "result" &&
      typeof value.output === "string" &&
      typeof value.error === "string"
    ) {
      done({
        output: value.output.slice(0, 30000),
        error: value.error.slice(0, 10000),
      });
    }
  }
  window.addEventListener("message", receive);
  // 고정 부트스트랩만 iframe에서 실행하고 사용자 코드는 종료 가능한 Worker로 보낸다.
  const bootstrap = `const worker = new Worker(URL.createObjectURL(new Blob([${JSON.stringify(workerSource)}], {type:'text/javascript'})));
worker.onmessage = event => parent.postMessage(event.data, '*');
worker.onerror = event => parent.postMessage({type:'result',output:'',error:event.message || '실행 환경을 불러오지 못했습니다.'}, '*');
worker.postMessage(${JSON.stringify({ ...options, runtime }).replace(/</g, "\\u003c")});`;
  const policy = `default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: ${runtime}; worker-src blob:; connect-src ${runtime};`;
  frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="${policy}"><script>${bootstrap.replace(/<\/script/gi, "<\\/script")}</script>`;
  timeout = setTimeout(
    () =>
      done({
        output: "",
        error:
          "실행 환경을 준비하지 못했습니다. 연결 상태를 확인하고 다시 시도하세요.",
      }),
    45000,
  );
  document.body.append(frame);
  return {
    result,
    stop: () => done({ output: "", error: "실행을 중지했습니다." }),
  };
}
