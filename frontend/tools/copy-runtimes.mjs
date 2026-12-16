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
