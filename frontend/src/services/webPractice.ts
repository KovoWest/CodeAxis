/**
 * 역할: 웹페이지 연습 Worker를 격리하고 화면 미리보기와 이벤트를 연결한다.
 * 수정 위치: CSP·시간 제한·지원 이벤트는 여기와 webPracticeWorker.js에서 맞춘다.
 * 연결 흐름: 편집기 → opaque iframe Worker → 정제된 HTML 미리보기 → 사용자 이벤트.
 */
import workerSource from "./webPracticeWorker.js?raw";
export interface WebUpdate {
  html: string;
  output: string;
}
export interface WebInput {
  id: string;
  event: string;
  value?: string;
  checked?: boolean;
}
export function startWebPractice(
  files: { html: string; css: string; javascript: string },
  update: (value: WebUpdate) => void,
  fail: (message: string) => void,
) {
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.setAttribute("sandbox", "allow-scripts");
  const runtime = new URL("/runtime/", location.origin).href;
  let ended = false;
  let timer: ReturnType<typeof setTimeout>;
  function stop() {
    if (ended) return;
    ended = true;
    clearTimeout(timer);
    window.removeEventListener("message", receive);
    frame.remove();
  }
  function error(message: string) {
    stop();
    fail(message);
  }
  function watchdog(ms: number) {
    clearTimeout(timer);
    timer = setTimeout(
      () =>
        error(
          "웹 코드 실행 시간이 초과되었습니다. 반복문이나 이벤트 코드를 확인하세요.",
        ),
      ms,
    );
  }
  function receive(event: MessageEvent) {
    if (event.source !== frame.contentWindow || !event.data || ended) return;
    const data = event.data;
    if (data.type === "ready") watchdog(5000);
    if (data.type === "idle") clearTimeout(timer);
    if (
      data.type === "render" &&
      typeof data.html === "string" &&
      typeof data.output === "string"
    ) {
      if (data.html.length > 300000 || data.output.length > 30000)
        return error("웹페이지 출력 제한을 넘었습니다.");
      clearTimeout(timer);
      update({ html: data.html, output: data.output });
    }
    if (data.type === "error")
      error(
        typeof data.error === "string"
          ? data.error.slice(0, 10000)
          : "웹페이지 실행 실패",
      );
  }
  const bootstrap = `const worker=new Worker(URL.createObjectURL(new Blob([${JSON.stringify(workerSource)}],{type:'text/javascript'})));
worker.onmessage=e=>parent.postMessage(e.data,'*');
worker.onerror=e=>parent.postMessage({type:'error',error:e.message},'*');
onmessage=e=>{if(e.source===parent && e.data?.type==='event')worker.postMessage(e.data);};
worker.postMessage(${JSON.stringify({ ...files, runtime }).replace(/</g, "\\u003c")});`;
  frame.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob: ${runtime}; worker-src blob:; connect-src ${runtime};"><script>${bootstrap.replace(/<\/script/gi, "<\\/script")}</script>`;
  window.addEventListener("message", receive);
  watchdog(45000);
  document.body.append(frame);
  return {
    stop,
    dispatch(input: WebInput) {
      if (
        ended ||
        !/^\d+$/.test(input.id) ||
        !["click", "input", "change", "submit"].includes(input.event)
      )
        return;
      watchdog(5000);
      frame.contentWindow?.postMessage({ ...input, type: "event" }, "*");
    },
  };
}
export function previewDocument(
  html: string,
  nonce: string = crypto.randomUUID(),
  restore?: { id: string; start: number | null; end: number | null },
) {
  // 사용자 스크립트는 Worker에서만 실행한다. 미리보기에는 신뢰된 이벤트 전달기만 넣는다.
  const document = new DOMParser().parseFromString(html, "text/html");
  document
    .querySelectorAll("script,iframe,object,embed,meta,base,link")
    .forEach((element) => element.remove());
  for (const element of document.querySelectorAll("*")) {
    for (const attribute of [...element.attributes]) {
      if (
        /^on/i.test(attribute.name) ||
        ["srcdoc", "nonce", "action", "formaction"].includes(attribute.name)
      )
        element.removeAttribute(attribute.name);
    }
  }
  const policy = document.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = `default-src 'none'; style-src 'unsafe-inline'; img-src data:; script-src 'nonce-${nonce}'; form-action 'none'; base-uri 'none';`;
  document.head.prepend(policy);
  const bridge = document.createElement("script");
  bridge.setAttribute("nonce", nonce);
  bridge.textContent = `for(const type of ['click','input','change','submit'])document.addEventListener(type,event=>{
if(type==='submit'||(type==='click'&&event.target.closest('a')))event.preventDefault();
const target=event.target.closest('[data-practice-id]');if(!target)return;
parent.postMessage({type:'practice-web-event',token:${JSON.stringify(nonce)},id:target.dataset.practiceId,event:type,value:target.value,checked:target.checked,start:target.selectionStart,end:target.selectionEnd},'*');});
const restore=${JSON.stringify(restore ?? null)};
if(restore){const target=document.querySelector('[data-practice-id="'+restore.id+'"]');if(target){target.focus();try{target.setSelectionRange(restore.start,restore.end);}catch{}}}
parent.postMessage({type:'practice-web-ready',token:${JSON.stringify(nonce)}},'*');`;
  document.body.append(bridge);
  return "<!doctype html>" + document.documentElement.outerHTML;
}
