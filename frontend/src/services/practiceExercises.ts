/**
 * 역할: 과목별 실행 예제의 소스·입력·예상 출력·DB 초기화를 정의한다.
 * 수정 위치: 예제를 바꿀 때 실제 실행 테스트의 출력도 함께 검증한다.
 * 연결 흐름: 과목·단원 링크 → 실행 예제 → PracticeEditor
 */
import type { BrowserLanguage } from "./practiceRunner";
import type { ProgramLanguage } from "./practicePrograms";
export interface PracticeExercise {
  id: string;
  title: string;
  subject: string;
  language: ProgramLanguage;
  task: string;
  source: string;
  stdin: string;
  expected: string;
  setup?: string;
  note?: string;
}
type Row = [string, string, string, string, string?];
const catalog: PracticeExercise[] = [];
function add(
  subject: string,
  language: BrowserLanguage,
  rows: Row[],
  setup?: string,
  note?: string,
) {
  rows.forEach(([title, task, source, expected, stdin = ""], i) =>
    catalog.push({
      id: `${subject}:${i + 1}`,
      subject,
      language,
      title,
      task,
      source,
      expected,
      stdin,
      setup,
      note,
    }),
  );
}
add(
  "C 프로그래밍",
  "Python",
  [
    [
      "부호와 조건문",
      "입력한 정수가 양수인지, 음수인지, 0인지 출력하세요.",
      'value = int(input())\nprint("양수" if value > 0 else "음수" if value < 0 else "0")',
      "양수",
      "7",
    ],
    [
      "배열 합과 최댓값",
      "입력한 정수들의 합과 최댓값을 출력하세요.",
      "values = list(map(int, input().split()))\nprint(sum(values), max(values))",
      "12 7",
      "2 3 7",
    ],
    [
      "평균 계산",
      "정수 배열의 평균을 소수 둘째 자리까지 출력하세요.",
      'values = list(map(int, input().split()))\nprint(f"{sum(values) / len(values):.2f}")',
      "2.50",
      "1 2 3 4",
    ],
  ],
  undefined,
  "입출력·배열 개념을 Python으로 실행합니다. C의 포인터·메모리 할당은 이 실행기로 검증하지 않습니다.",
);
add("객체지향 프로그래밍", "Python", [
  [
    "잔액을 지키는 객체",
    "잔액보다 큰 출금은 거절하고 잔액을 보존하세요.",
    "class Account:\n    def __init__(self, balance):\n        self.balance = balance\n    def withdraw(self, amount):\n        if amount < 0 or amount > self.balance:\n            return False\n        self.balance -= amount\n        return True\n\naccount = Account(100)\nprint(account.withdraw(120))\nprint(account.balance)",
    "False\n100",
  ],
  [
    "같은 메서드, 다른 도형",
    "서로 다른 객체에 area 메서드를 호출하세요.",
    'class Rectangle:\n    def area(self): return 2 * 3\nclass Circle:\n    def area(self): return 3.14\nprint(f"{sum(shape.area() for shape in [Rectangle(), Circle()]):.2f}")',
    "9.14",
  ],
  [
    "할인 전략 교체",
    "함수를 전달해 할인 정책을 교체하세요.",
    "def checkout(price, discount):\n    return max(0, discount(price))\nprint(checkout(1000, lambda price: price * 80 // 100))",
    "800",
  ],
]);
add("자료구조", "Python", [
  [
    "순서를 지키는 중복 제거",
    "처음 나온 순서대로 중복을 제거하세요.",
    "values = list(map(int, input().split()))\nprint(*dict.fromkeys(values))",
    "3 1 2",
    "3 1 3 2 1",
  ],
  [
    "스택의 push와 pop",
    "스택의 마지막 원소부터 꺼내세요.",
    "stack = []\nstack.append(3)\nstack.append(7)\nprint(stack.pop())\nprint(stack.pop())\nprint(len(stack))",
    "7\n3\n0",
  ],
  [
    "단어 빈도 사전",
    "단어별 등장 횟수를 이름순으로 출력하세요.",
    "words = input().split()\ncounts = {}\nfor word in words:\n    counts[word] = counts.get(word, 0) + 1\nfor word in sorted(counts):\n    print(word, counts[word])",
    "apple 2\nbanana 1",
    "apple banana apple",
  ],
]);
add("알고리즘", "Python", [
  [
    "누적 합 질의",
    "배열 1,2,3,4의 2~4번째 원소 합을 구하세요.",
    "values = [1, 2, 3, 4]\nprefix = [0]\nfor value in values: prefix.append(prefix[-1] + value)\nprint(prefix[4] - prefix[1])",
    "9",
  ],
  [
    "BFS 최단 거리",
    "가중치 없는 그래프에서 1번부터 4번까지 거리를 구하세요.",
    "from collections import deque\ngraph = {1:[2,3], 2:[4], 3:[4], 4:[]}\nqueue = deque([(1,0)])\nseen = {1}\nwhile queue:\n    node, distance = queue.popleft()\n    if node == 4:\n        print(distance)\n        break\n    for neighbor in graph[node]:\n        if neighbor not in seen:\n            seen.add(neighbor)\n            queue.append((neighbor,distance+1))",
    "2",
  ],
  [
    "계단 오르기",
    "한 번에 1칸 또는 2칸 오를 때 5칸을 오르는 경우의 수를 구하세요.",
    "n = int(input())\ndp = [0] * (n + 2)\ndp[0] = 1\nfor i in range(1, n+1):\n    dp[i] = dp[i-1] + (dp[i-2] if i > 1 else 0)\nprint(dp[n])",
    "8",
    "5",
  ],
]);
const schema =
  "CREATE TABLE students(id INTEGER PRIMARY KEY, name TEXT, score INTEGER); INSERT INTO students VALUES(1,'민수',90),(2,'지수',75),(3,'영희',90); CREATE TABLE enrollments(student_id INTEGER, course TEXT); INSERT INTO enrollments VALUES(1,'SQL'),(3,'SQL');";
add(
  "데이터베이스",
  "SQL",
  [
    [
      "조건과 정렬",
      "80점 이상 학생을 점수 내림차순, ID 오름차순으로 조회하세요.",
      "SELECT name, score FROM students\nWHERE score >= 80 ORDER BY score DESC, id ASC;",
      "name\tscore\n민수\t90\n영희\t90",
    ],
    [
      "미수강 학생",
      "수강 기록이 없는 학생의 이름을 조회하세요.",
      "SELECT s.name FROM students s\nLEFT JOIN enrollments e ON e.student_id = s.id\nWHERE e.student_id IS NULL ORDER BY s.id;",
      "name\n지수",
    ],
    [
      "집계와 트랜잭션",
      "점수를 수정한 후 롤백하고 평균 점수를 조회하세요.",
      "BEGIN;\nUPDATE students SET score = 0;\nROLLBACK;\nSELECT AVG(score) AS average FROM students;",
      "average\n85",
    ],
  ],
  schema,
  "SQLite를 실제 실행합니다. MySQL 전용 문법은 다를 수 있습니다. 실행할 때마다 예제 DB를 새로 만듭니다.",
);
const card =
  '<!doctype html>\n<html lang="ko">\n<meta charset="utf-8">\n<style>body{font-family:sans-serif;padding:24px} .card{padding:24px;border:1px solid #ccd6e5;border-radius:16px;max-width:400px} h1{color:#2563eb}</style>\n<main class="card"><h1>나의 첫 페이지</h1><p>매일 조금씩 코딩을 배워요.</p><button>반가워요</button></main>\n</html>';
add(
  "웹 프로그래밍",
  "HTML/CSS",
  [
    [
      "나의 소개 카드",
      "제목과 소개 글, 카드의 색상을 바꿔 실행해 보세요.",
      card,
      "",
    ],
    [
      "반응형 목록",
      "창 너비에 따라 카드 열 수가 바뀌는지 확인하세요.",
      '<style>.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}article{background:#e8efff;padding:24px;border-radius:12px}</style>\n<main class="cards"><article>HTML</article><article>CSS</article><article>JavaScript</article></main>',
      "",
    ],
    [
      "레이블이 있는 폼",
      "빈 값으로 제출해 브라우저의 기본 입력 검증을 확인하세요.",
      '<form><label for="email">이메일</label><input id="email" type="email" required><button type="submit">가입</button></form>',
      "",
    ],
  ],
  undefined,
  "HTML/CSS를 격리된 화면에 표시합니다. 이 미리보기에서는 script, 외부 통신과 폼 전송을 허용하지 않습니다. JavaScript 동작은 JavaScript 연습을 선택하세요.",
);
add(
  "JSP 웹 개발",
  "Python",
  [
    [
      "안전한 사용자 텍스트",
      "사용자 문자열을 HTML에 넣기 전에 이스케이프하세요.",
      'from html import escape\nprint(escape("<script>alert(1)</script>"))',
      "&lt;script&gt;alert(1)&lt;/script&gt;",
    ],
    [
      "페이지 번호 검증",
      "1 미만의 페이지를 거부하세요.",
      'page = int(input())\nprint("400 잘못된 페이지" if page < 1 else f"페이지 {page}")',
      "400 잘못된 페이지",
      "0",
    ],
    [
      "소유권 검사 규칙",
      "현재 사용자와 작성자가 다르면 수정을 거부하세요.",
      'current_user = 1\nowner = 2\nprint("200 수정 허용" if current_user == owner else "403 수정 거부")',
      "403 수정 거부",
    ],
  ],
  undefined,
  "JSP의 출력·요청 검증 개념을 Python으로 연습합니다. Servlet 컨테이너와 JSP 자체는 실행하지 않습니다.",
);
add(
  "네트워크 프로그래밍",
  "Python",
  [
    [
      "HTTP 상태 분류",
      "상태 코드의 백의 자리로 결과를 분류하세요.",
      'status = int(input())\nprint({2:"성공",3:"리다이렉트",4:"클라이언트 오류",5:"서버 오류"}.get(status // 100,"기타"))',
      "서버 오류",
      "503",
    ],
    [
      "분할 메시지 복원",
      "분할된 입력을 누적하고 줄바꿈으로 메시지를 나누세요.",
      'buffer = ""\nfor chunk in ["he", "llo\\nwor", "ld\\n"]:\n    buffer += chunk\n    while "\\n" in buffer:\n        line, buffer = buffer.split("\\n",1)\n        print(line)',
      "hello\nworld",
    ],
    [
      "멱등성 키",
      "같은 요청 ID는 한 번만 처리하세요.",
      'seen = set()\nfor request_id in ["A","A","B"]:\n    if request_id not in seen:\n        seen.add(request_id)\n        print("처리",request_id)',
      "처리 A\n처리 B",
    ],
  ],
  undefined,
  "메시지 파싱과 요청 처리 규칙을 연습합니다. 실제 소켓과 외부 네트워크는 사용하지 않습니다.",
);
add(
  "안드로이드 프로그래밍",
  "Python",
  [
    [
      "카운터 상태",
      "클릭 이벤트를 상태에 반영하세요.",
      'state = {"count": 0}\nfor event in ["click", "click", "rotate"]:\n    if event == "click": state["count"] += 1\nprint(state["count"])',
      "2",
    ],
    [
      "목록 상태 필터",
      "완료하지 않은 항목의 제목만 출력하세요.",
      'tasks = [{"title":"A","done":True},{"title":"B","done":False}]\nfor task in tasks:\n    if not task["done"]: print(task["title"])',
      "B",
    ],
    [
      "동기화 중복 방지",
      "동일한 ID를 가진 작업을 한 번만 반영하세요.",
      'stored = {}\nfor job in [{"id":1,"text":"메모"},{"id":1,"text":"메모"}]:\n    stored[job["id"]] = job["text"]\nprint(len(stored))',
      "1",
    ],
  ],
  undefined,
  "상태 관리 개념을 Python으로 연습합니다. Android 앱·ViewModel·Room 실행은 Android Studio가 필요합니다.",
);
add("파이썬 데이터 분석", "Python", [
  [
    "CSV 결측값 집계",
    "빈 문자열인 셀의 개수를 열별로 집계하세요.",
    'import csv, io\nrows = list(csv.DictReader(io.StringIO("a,b\\n1,\\n,2\\n")))\nfor column in ["a","b"]:\n    print(column, sum(row[column] == "" for row in rows))',
    "a 1\nb 1",
  ],
  [
    "평균과 중앙값",
    "성적의 평균과 중앙값을 구하세요.",
    "from statistics import mean, median\nscores = [60,80,100]\nprint(mean(scores), median(scores))",
    "80 80",
  ],
  [
    "시간대 변환",
    "UTC 시간을 한국 시간으로 바꾸세요.",
    'from datetime import datetime, timezone, timedelta\nutc = datetime(2026,1,1,15,tzinfo=timezone.utc)\nprint(utc.astimezone(timezone(timedelta(hours=9))).strftime("%Y-%m-%d %H:%M"))',
    "2026-01-02 00:00",
  ],
]);
add(
  "센서활용 프로그래밍",
  "Python",
  [
    [
      "조도 임계값",
      "센서값이 300 미만일 때 ON을 출력하세요.",
      'for value in [299,300]:\n    print("ON" if value < 300 else "OFF")',
      "ON\nOFF",
    ],
    [
      "이동 평균",
      "최근 최대 5개 값의 평균을 출력하세요.",
      'recent = []\nfor value in [10,20,30]:\n    recent.append(value)\n    recent = recent[-5:]\n    print(f"{sum(recent)/len(recent):.1f}")',
      "10.0\n15.0\n20.0",
    ],
    [
      "히스테리시스 제어",
      "30도 이상에서 켜고 27도 이하에서 끄세요.",
      'on = False\nfor value in [29,31,28,27]:\n    if value >= 30: on = True\n    elif value <= 27: on = False\n    print("ON" if on else "OFF")',
      "OFF\nON\nON\nOFF",
    ],
  ],
  undefined,
  "가상의 센서 입력으로 제어 로직을 실제 계산합니다. Arduino 하드웨어·analogRead 자체를 실행하는 환경은 아닙니다.",
);
add("JavaScript 기초", "JavaScript", [
  [
    "입력과 합계",
    "stdin으로 입력한 수의 합을 출력하세요.",
    "const values = stdin.trim().split(/\\s+/).map(Number);\nconsole.log(values.reduce((sum, value) => sum + value, 0));",
    "12",
    "2 3 7",
  ],
  [
    "배열 필터",
    "완료하지 않은 할 일 제목을 출력하세요.",
    'const tasks = [{title:"복습",done:false},{title:"읽기",done:true}];\nconsole.log(tasks.filter(task => !task.done).map(task => task.title).join(" "));',
    "복습",
  ],
  [
    "비동기 결과",
    "Promise 결과를 기다린 뒤 출력하세요.",
    'const result = await Promise.resolve({status:200, title:"첫 요청"});\nconsole.log(result.status, result.title);',
    "200 첫 요청",
  ],
]);
add(
  "TypeScript 기초",
  "TypeScript",
  [
    [
      "타입이 있는 데이터",
      "Task 타입으로 객체를 정의하고 제목을 출력하세요.",
      'type Task = { id: number; title: string; completed: boolean };\nconst task: Task = {id:1, title:"복습", completed:false};\nconsole.log(task.title);',
      "복습",
    ],
    [
      "함수와 타입",
      "숫자를 받아 합계를 반환하는 함수를 작성하세요.",
      "function total(price: number, quantity: number): number {\n  return price * quantity;\n}\nconsole.log(total(1000, 3));",
      "3000",
    ],
    [
      "상태 갱신",
      "이전 상태를 복사해 카운터를 갱신하세요.",
      "type State = { count: number };\nconst previous: State = {count: 0};\nconst next: State = {...previous, count: previous.count + 1};\nconsole.log(previous.count, next.count);",
      "0 1",
    ],
  ],
  undefined,
  "TypeScript를 JavaScript로 변환해 실행합니다. 타입 의미 검사는 실행과 별개이며 React JSX는 이 실행기에서 지원하지 않습니다.",
);
add(
  "HTTP와 서버 기초",
  "Python",
  [
    [
      "요청 경로와 응답",
      "정해진 경로이면 200, 다른 경로이면 404를 출력하세요.",
      'path = input()\nprint("200 안녕하세요" if path == "/hello" else "404 경로 없음")',
      "200 안녕하세요",
      "/hello",
    ],
    [
      "입력 검증",
      "공백 제목과 100자 초과 제목을 거부하세요.",
      'title = input().strip()\nprint("201 생성" if 1 <= len(title) <= 100 else "400 제목 오류")',
      "400 제목 오류",
      "   ",
    ],
    [
      "업무 규칙 분리",
      "Service 함수에서 제목을 검사해 생성 결과를 반환하세요.",
      'def create_task(title):\n    if not title.strip(): raise ValueError("제목 필수")\n    return {"id":1,"title":title.strip()}\nprint(create_task("복습")["title"])',
      "복습",
    ],
  ],
  undefined,
  "HTTP·입력 검증 규칙을 계산하는 기초 연습입니다. 실제 Spring 서버나 HTTP 요청을 실행하지 않습니다.",
);
export const practiceExercises = catalog;
export const practiceSubjects = [
  ...new Set(catalog.map((item) => item.subject)),
];
export function developmentPractice(
  track: "backend" | "frontend",
  course: string,
  step: number,
) {
  const subject =
    track === "backend"
      ? (
          {
            java: "객체지향 프로그래밍",
            http: "HTTP와 서버 기초",
            spring: "HTTP와 서버 기초",
            database: "데이터베이스",
            operations: "JSP 웹 개발",
          } as Record<string, string>
        )[course]
      : (
          {
            html: "웹 프로그래밍",
            css: "웹 프로그래밍",
            javascript: "JavaScript 기초",
            react: "TypeScript 기초",
            integration: "JavaScript 기초",
          } as Record<string, string>
        )[course];
  return (
    catalog.find(
      (item) => item.subject === subject && item.id.endsWith(`:${step}`),
    ) ?? catalog[0]
  );
}
export function practiceLink(id: string) {
  return `/practice?exercise=${encodeURIComponent(id)}`;
}
