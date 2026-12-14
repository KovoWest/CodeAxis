/**
 * 역할: Monaco의 문법 강조·언어 워커·접근성·편집 옵션을 설정한다.
 * 수정 위치: 지원 문법과 워커는 여기, 언어 선택·코드 저장·제출 버튼은 WorkspacePage.tsx에서 수정한다.
 * 연결 흐름: WorkspacePage가 지연 로딩 → Monaco → 변경 내용을 onChange로 부모에 전달
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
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
  // 언어 작업은 브라우저 Web Worker로 분리한다. 사용자 코드를 실행하는 채점 서버가 아니다.
  globalThis as typeof globalThis & { MonacoEnvironment: unknown }
).MonacoEnvironment = {
  getWorker: (_id: string, label: string) =>
    label === "typescript" || label === "javascript"
      ? new TypeScriptWorker()
      : label === "html"
        ? new HtmlWorker()
        : new EditorWorker(),
};
// CDN 대신 설치된 로컬 Monaco 모듈을 사용한다. 네트워크 차단 환경에서도 외부 스크립트에 의존하지 않는다.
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
