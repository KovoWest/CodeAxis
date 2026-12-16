/**
 * 역할: 설치된 실행 런타임을 개발·배포용 공개 정적 파일로 복사한다.
 * 수정 위치: 런타임 추가 시 파일 목록과 CORS/MIME 설정을 함께 확인한다.
 * 연결 흐름: npm predev/prebuild → public/runtime → dist/runtime
 */
import { mkdir, copyFile } from "node:fs/promises";
// npm에 고정된 런타임을 배포 파일로 복사해 외부 CDN 없이 실행한다.
for (const [directory, files] of [
  [
    "pyodide",
    [
      "pyodide.js",
      "pyodide.asm.mjs",
      "pyodide.asm.wasm",
      "python_stdlib.zip",
      "pyodide-lock.json",
    ],
  ],
  ["sql.js/dist", ["sql-wasm.js", "sql-wasm.wasm"]],
  ["typescript/lib", ["typescript.js"]],
]) {
  await mkdir("public/runtime", { recursive: true });
  for (const file of files)
    await copyFile(
      `node_modules/${directory}/${file}`,
      `public/runtime/${file}`,
    );
}
// Worker에서 import할 수 있는 독립 DOM 구현을 공개 정적 파일로 제공한다.
await copyFile('node_modules/linkedom/worker.js', 'public/runtime/dom.mjs');
