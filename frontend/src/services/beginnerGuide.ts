/**
 * 역할: 언어별 사용 목적·파일 이름·로컬 실행 준비를 정의한다.
 * 수정 위치: 언어의 설치와 실행 안내 문구는 이 데이터에서 수정한다.
 * 연결 흐름: 언어 선택 → BeginnerGuide → 준비·실행 단계 안내
 */
interface Guide {
  purpose: string;
  file: string;
  steps: string[];
}
export const beginnerGuides: Record<string, Guide> = {
  Python: {
    purpose: "처음 코딩하기 · 자동화와 데이터",
    file: "hello.py",
    steps: [
      "Python 실행 환경과 코드 편집기를 준비하세요.",
      "hello.py 파일을 만들고 예제를 붙여 넣으세요.",
      "편집기의 실행 기능 또는 터미널에서 python hello.py로 확인하세요.",
    ],
  },
  C: {
    purpose: "컴퓨터의 기초 · 메모리 이해",
    file: "main.c",
    steps: [
      "C 컴파일러가 있는 개발 환경을 준비하세요.",
      "main.c에 예제를 저장하세요.",
      "GCC 환경이라면 gcc main.c -o hello로 컴파일하고 생성된 프로그램을 실행하세요.",
    ],
  },
  "C++": {
    purpose: "알고리즘 · 빠른 프로그램",
    file: "main.cpp",
    steps: [
      "C++ 컴파일러가 있는 개발 환경을 준비하세요.",
      "main.cpp에 예제를 저장하세요.",
      "GCC 환경이라면 g++ main.cpp -o hello로 컴파일하고 생성된 프로그램을 실행하세요.",
    ],
  },
  Java: {
    purpose: "객체지향 · 서버 프로그램",
    file: "Main.java",
    steps: [
      "JDK와 코드 편집기를 준비하세요.",
      "클래스 이름과 같은 Main.java에 예제를 저장하세요.",
      "터미널에서 javac Main.java로 컴파일한 뒤 java Main으로 실행하세요.",
    ],
  },
  JavaScript: {
    purpose: "웹 동작 · 인터랙션",
    file: "hello.js",
    steps: [
      "Node.js 실행 환경과 코드 편집기를 준비하세요.",
      "hello.js에 예제를 저장하세요.",
      "터미널에서 node hello.js로 실행하세요. 브라우저 콘솔에서도 기본 문법을 연습할 수 있어요.",
    ],
  },
  TypeScript: {
    purpose: "타입을 확인하는 JavaScript",
    file: "hello.ts",
    steps: [
      "JavaScript 기초를 먼저 익히고 Node.js 및 TypeScript 컴파일러를 준비하세요.",
      "hello.ts에 예제를 저장하세요.",
      "tsc hello.ts로 JavaScript로 변환한 뒤 node hello.js로 실행하세요.",
    ],
  },
  Kotlin: {
    purpose: "안드로이드 · 간결한 문법",
    file: "Main.kt",
    steps: [
      "Kotlin을 실행할 수 있는 IDE 또는 컴파일러를 준비하세요.",
      "Main.kt에 예제를 저장하세요.",
      "IDE의 main 실행 기능을 사용하고 아래 출력 창을 확인하세요.",
    ],
  },
  SQL: {
    purpose: "데이터 조회 · 데이터베이스",
    file: "쿼리 편집 창",
    steps: [
      "연습용 MySQL 데이터베이스와 쿼리 편집기를 준비하세요.",
      "예제를 쿼리 편집 창에 붙여 넣으세요. 학습 예제는 별도 테이블 없이 조회할 수 있어요.",
      "쿼리를 실행하고 결과 표의 값과 열 이름을 확인하세요.",
    ],
  },
  "HTML/CSS": {
    purpose: "웹페이지의 구조 · 화면 디자인",
    file: "index.html",
    steps: [
      "텍스트 편집기와 웹 브라우저를 준비하세요.",
      "index.html에 예제를 저장하세요.",
      "파일을 브라우저로 열어보세요. 수정 후 저장하고 새로고침하면 변화가 보여요.",
    ],
  },
  JSP: {
    purpose: "Java로 만드는 서버 웹페이지",
    file: "hello.jsp",
    steps: [
      "Java와 HTML 기초를 먼저 익히고 JSP를 지원하는 서버 환경을 준비하세요.",
      "프로젝트의 웹 리소스 폴더에 hello.jsp를 만드세요.",
      "서버를 시작하고 프로젝트에 설정된 주소로 접속하세요. 파일을 직접 열면 JSP가 실행되지 않아요.",
    ],
  },
  Arduino: {
    purpose: "센서 · LED와 하드웨어",
    file: "스케치",
    steps: [
      "Arduino IDE와 지원 보드 또는 시뮬레이터를 준비하세요.",
      "예제를 스케치에 붙여 넣고 보드와 포트를 선택하세요.",
      "업로드 후 시리얼 모니터를 9600 baud로 열어보세요. 배선이 필요한 실습은 보드 사양을 먼저 확인하세요.",
    ],
  },
};
