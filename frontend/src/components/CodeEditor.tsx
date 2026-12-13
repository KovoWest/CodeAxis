import Editor, { loader } from "@monaco-editor/react";
import "monaco-editor/esm/vs/basic-languages/cpp/cpp.contribution";
import "monaco-editor/esm/vs/basic-languages/java/java.contribution";
import "monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution";
import "monaco-editor/esm/vs/basic-languages/typescript/typescript.contribution";
import "monaco-editor/esm/vs/basic-languages/html/html.contribution";
import "monaco-editor/esm/vs/basic-languages/css/css.contribution";
import "monaco-editor/esm/vs/basic-languages/kotlin/kotlin.contribution";
import "monaco-editor/esm/vs/basic-languages/python/python.contribution";
import "monaco-editor/esm/vs/basic-languages/sql/sql.contribution";
import * as monaco from "monaco-editor/esm/vs/editor/editor.api";
import EditorWorker from "monaco-editor/esm/vs/editor/editor.worker?worker";
import HtmlWorker from "monaco-editor/esm/vs/language/html/html.worker?worker";
import "monaco-editor/esm/vs/language/html/monaco.contribution";
import "monaco-editor/esm/vs/language/typescript/monaco.contribution";
import TypeScriptWorker from "monaco-editor/esm/vs/language/typescript/ts.worker?worker";
(
  globalThis as typeof globalThis & { MonacoEnvironment: unknown }
).MonacoEnvironment = {
  getWorker: (_id: string, label: string) =>
    label === "typescript" || label === "javascript"
      ? new TypeScriptWorker()
      : label === "html"
        ? new HtmlWorker()
        : new EditorWorker(),
};
loader.config({ monaco });
export interface EditorProps {
  value: string;
  language: string;
  theme: string;
  fontSize: number;
  onChange: (value: string) => void;
  onReady: () => void;
}
export default function CodeEditor({
  value,
  language,
  theme,
  fontSize,
  onChange,
  onReady,
}: EditorProps) {
  return (
    <Editor
      height="420px"
      language={language}
      value={value}
      theme={theme}
      onMount={onReady}
      onChange={(v) => onChange(v ?? "")}
      options={{
        fontSize,
        minimap: { enabled: false },
        padding: { top: 22 },
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 4,
        accessibilitySupport: "on",
        ariaLabel: "문제 풀이 코드",
        wordWrap: "on",
      }}
    />
  );
}
