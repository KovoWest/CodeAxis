/**
 * 역할: Python·SQLite·JavaScript·TypeScript 코드를 실제 실행한다.
 * 수정 위치: 런타임 로딩·표준 입력·출력 제한은 이 Worker에서 수정한다.
 * 연결 흐름: 격리 실행 요청 → 로컬 런타임 → 실제 출력·실행 오류
 */
/* 이 코드는 opaque origin iframe의 일회용 Worker 안에서만 실행한다. */
self.onmessage = async ({ data }) => {
  const { language, source, stdin, setup, runtime } = data;
  const send = self.postMessage.bind(self);
  let output = "";
  const append = (value) => {
    output += String(value) + "\n";
    if (output.length > 30000)
      throw new Error(
        "출력이 30,000자를 넘었습니다. 반복문과 출력 횟수를 확인하세요.",
      );
  };
  try {
    if (language === "Python") {
      // 실행마다 새 CPython을 준비하고 input()이 편집기의 표준 입력을 읽도록 연결한다.
      importScripts(runtime + "pyodide.js");
      const python = await self.loadPyodide({ indexURL: runtime });
      send({ type: "ready" });
      python.setStdout({ batched: append });
      python.setStderr({ batched: append });
      python.globals.set("__practice_input", stdin);
      python.runPython(
        "import sys, io\nsys.stdin = io.StringIO(__practice_input)",
      );
      await python.runPythonAsync(source);
    } else if (language === "SQL") {
      // 새 DB에서 초기화 SQL부터 실행해 이전 실습의 변경이 다음 실행에 섞이지 않게 한다.
      importScripts(runtime + "sql-wasm.js");
      const SQL = await self.initSqlJs({
        locateFile: (file) => runtime + file,
      });
      send({ type: "ready" });
      const db = new SQL.Database();
      try {
        if (setup) db.run(setup);
        for (const result of db.exec(source)) {
          append(result.columns.join("\t"));
          for (const row of result.values)
            append(
              row.map((value) => (value === null ? "NULL" : value)).join("\t"),
            );
        }
      } finally {
        db.close();
      }
    } else {
      let code = source;
      if (language === "TypeScript") {
        // 문법을 JavaScript로 변환한다. 전체 의미 타입 검사나 JSX 실행을 대신하지 않는다.
        importScripts(runtime + "typescript.js");
        const compiled = self.ts.transpileModule(source, {
          compilerOptions: {
            target: self.ts.ScriptTarget.ES2020,
            module: self.ts.ModuleKind.None,
          },
          reportDiagnostics: true,
        });
        const errors = (compiled.diagnostics ?? []).filter(
          (d) => d.category === self.ts.DiagnosticCategory.Error,
        );
        if (errors.length)
          throw new Error(
            errors
              .map((d) =>
                self.ts.flattenDiagnosticMessageText(d.messageText, "\n"),
              )
              .join("\n"),
          );
        code = compiled.outputText;
      }
      send({ type: "ready" });
      const lines = stdin.replace(/\r\n/g, "\n").split("\n");
      let cursor = 0;
      const format = (value) =>
        typeof value === "string"
          ? value
          : (JSON.stringify(value) ?? String(value));
      const log = (...values) => append(values.map(format).join(" "));
      const console = { log, info: log, warn: log, error: log, table: log };
      const readLine = () => lines[cursor++];
      await new Function(
        "console",
        "print",
        "input",
        "readline",
        "stdin",
        '"use strict"; return (async () => {\n' + code + "\n})();",
      )(console, log, readLine, readLine, stdin);
    }
    send({ type: "result", output, error: "" });
  } catch (error) {
    send({
      type: "result",
      output,
      error: error instanceof Error ? error.message : String(error),
    });
  }
};
