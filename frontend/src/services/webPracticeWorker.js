/**
 * 역할: 홈페이지 연습의 DOM 변경과 이벤트를 종료 가능한 Worker에서 실행한다.
 * 수정 위치: 지원 이벤트·DOM 직렬화·타이머 처리는 여기에서 수정한다.
 * 연결 흐름: HTML/CSS/JS → LinkeDOM → 화면 스냅샷 → 클릭/입력 전달 → 새 스냅샷.
 */
let documentModel,
  windowModel,
  render,
  nextId = 1;
let output = "";
const send = self.postMessage.bind(self);
function report(error) {
  send({
    type: "error",
    error: error instanceof Error ? error.message : String(error),
  });
}
self.onmessage = async ({ data }) => {
  try {
    if (data.type === "event") {
      const target = documentModel?.querySelector(
        `[data-practice-id="${data.id}"]`,
      );
      if (!target) return send({ type: "idle" });
      // 입력값은 이벤트 전달 전에 모델에 반영한다.
      if (typeof data.value === "string") target.value = data.value;
      if (typeof data.checked === "boolean") target.checked = data.checked;
      target.dispatchEvent(
        new windowModel.Event(data.event, { bubbles: true, cancelable: true }),
      );
      await Promise.resolve();
      render();
      return;
    }
    const { parseHTML } = await import(data.runtime + "dom.mjs");
    const html = /<html[\s>]/i.test(data.html)
      ? data.html
      : `<!doctype html><html><head></head><body>${data.html}</body></html>`;
    windowModel = parseHTML(html);
    documentModel = windowModel.document;
    const scripts = [...documentModel.querySelectorAll("script")];
    if (scripts.some((script) => script.hasAttribute("src")))
      throw new Error(
        "외부 script 파일은 지원하지 않습니다. JavaScript 편집 칸에 코드를 넣으세요.",
      );
    const code =
      scripts.map((script) => script.textContent).join("\n") +
      "\n" +
      data.javascript;
    scripts.forEach((script) => script.remove());
    const style = documentModel.createElement("style");
    style.textContent = data.css;
    documentModel.head.append(style);
    render = () => {
      for (const element of documentModel.querySelectorAll("*")) {
        if (!element.hasAttribute("data-practice-id"))
          element.setAttribute("data-practice-id", String(nextId++));
      }
      const html = documentModel.toString();
      if (html.length > 300000)
        throw new Error(
          "화면 내용이 너무 큽니다. 생성하는 요소 수를 줄이세요.",
        );
      send({ type: "render", html, output });
    };
    const log = (...values) => {
      output +=
        values
          .map((value) =>
            typeof value === "string"
              ? value
              : (JSON.stringify(value) ?? String(value)),
          )
          .join(" ") + "\n";
      if (output.length > 30000)
        throw new Error("콘솔 출력이 30,000자를 넘었습니다.");
    };
    const console = { log, info: log, warn: log, error: log };
    const schedule = (callback, delay = 0) =>
      setTimeout(
        () => {
          try {
            callback();
            render();
          } catch (error) {
            report(error);
          }
        },
        Math.max(0, delay),
      );
    send({ type: "ready" });
    await new Function(
      "document",
      "window",
      "console",
      "Event",
      "CustomEvent",
      "setTimeout",
      '"use strict"; return (async()=>{\n' + code + "\n})();",
    )(
      documentModel,
      windowModel,
      console,
      windowModel.Event,
      windowModel.CustomEvent,
      schedule,
    );
    render();
  } catch (error) {
    report(error);
  }
};
