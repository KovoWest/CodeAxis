/**
 * 역할: 자유 연습에서 선택할 11개 언어의 파일명·시작 코드·실행 방식을 정의한다.
 * 수정 위치: 언어를 추가하면 ProgramLanguage와 programs를 함께 변경한다.
 * 연결 흐름: 홈 언어 선택 → 자유 연습 URL → 언어별 초안·실행기.
 */
import type { BrowserLanguage } from "./practiceRunner";
export type ProgramLanguage =
  BrowserLanguage | "C" | "C++" | "Java" | "Kotlin" | "JSP" | "Arduino";
export interface PracticeProgram {
  language: ProgramLanguage;
  file: string;
  source: string;
  runtime: "browser" | "native" | "external";
  help: string;
}
export const programs: PracticeProgram[] = [
  {
    language: "Python",
    file: "main.py",
    runtime: "browser",
    help: "표준 라이브러리와 input()을 사용할 수 있어요.",
    source: '# 화면에 문장을 출력합니다.\nprint("안녕하세요, Python!")\n',
  },
  {
    language: "JavaScript",
    file: "main.js",
    runtime: "browser",
    help: "console.log로 출력하고 stdin 또는 input()으로 입력을 읽어요. DOM 화면은 웹페이지 연습을 사용하세요.",
    source:
      '// 출력할 문장을 자유롭게 바꿔보세요.\nconsole.log("안녕하세요, JavaScript!");\n',
  },
  {
    language: "TypeScript",
    file: "main.ts",
    runtime: "browser",
    help: "JavaScript로 변환해 실행해요. 전체 타입 검사와 JSX는 제공하지 않아요.",
    source:
      '// 값의 타입을 명시하고 콘솔에 출력합니다.\nconst message: string = "안녕하세요, TypeScript!";\nconsole.log(message);\n',
  },
  {
    language: "HTML/CSS",
    file: "index.html",
    runtime: "browser",
    help: "HTML·CSS·JavaScript를 나눠 작성하고 미리보기의 버튼을 눌러보세요.",
    source:
      '<!-- 제목과 버튼을 가진 웹페이지입니다. -->\n<main>\n  <h1>나의 첫 홈페이지</h1>\n  <p id="count">클릭 횟수: 0</p>\n  <button id="increment">눌러보세요</button>\n</main>\n',
  },
  {
    language: "SQL",
    file: "practice.sql",
    runtime: "browser",
    help: "SQLite 문법을 사용해요. 실행할 때마다 새 DB에서 시작하므로 테이블 생성문도 함께 작성하세요.",
    source:
      "-- 테이블 생성과 조회를 한 번에 실행합니다.\nCREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO students VALUES (1, '민수'), (2, '지수');\nSELECT * FROM students ORDER BY id;\n",
  },
  {
    language: "C",
    file: "main.c",
    runtime: "native",
    help: "로그인 및 별도로 연결된 Judge0 컴파일 서버가 필요해요.",
    source:
      '#include <stdio.h>\n\n/* main 함수에서 프로그램이 시작됩니다. */\nint main(void) {\n    printf("Hello, C!\\n");\n    return 0;\n}\n',
  },
  {
    language: "C++",
    file: "main.cpp",
    runtime: "native",
    help: "로그인 및 별도로 연결된 Judge0 컴파일 서버가 필요해요.",
    source:
      '#include <iostream>\n\n// 표준 출력으로 문장을 보냅니다.\nint main() {\n    std::cout << "Hello, C++!" << std::endl;\n    return 0;\n}\n',
  },
  {
    language: "Java",
    file: "Main.java",
    runtime: "native",
    help: "클래스 이름은 Main으로 작성하세요. 로그인 및 Judge0 연결이 필요해요.",
    source:
      '// 클래스 이름과 파일 이름을 Main으로 맞춥니다.\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}\n',
  },
  {
    language: "Kotlin",
    file: "Main.kt",
    runtime: "native",
    help: "로그인 및 별도로 연결된 Judge0 컴파일 서버가 필요해요.",
    source:
      '// main 함수가 프로그램의 시작점입니다.\nfun main() {\n    println("Hello, Kotlin!")\n}\n',
  },
  {
    language: "JSP",
    file: "hello.jsp",
    runtime: "external",
    help: "JSP 실행에는 Servlet 컨테이너가 필요해요. 코드를 작성·저장·다운로드한 뒤 JSP 서버에서 실행하세요.",
    source:
      '<%@ page contentType="text/html; charset=UTF-8" %>\n<%-- JSP 코드는 Servlet 컨테이너가 처리합니다. --%>\n<!doctype html>\n<html lang="ko"><body><h1><%= "Hello, JSP!" %></h1></body></html>\n',
  },
  {
    language: "Arduino",
    file: "practice.ino",
    runtime: "external",
    help: "보드 및 Arduino IDE에서 업로드·실행하세요. 여기서는 스케치를 작성·저장·다운로드할 수 있어요.",
    source:
      '// 초기 설정은 한 번 실행됩니다.\nvoid setup() {\n    Serial.begin(9600);\n}\n\n// loop는 보드에서 반복 실행됩니다.\nvoid loop() {\n    Serial.println("Hello, Arduino!");\n    delay(1000);\n}\n',
  },
];
export function programLink(language: string) {
  return `/practice?mode=free&language=${encodeURIComponent(language)}`;
}
