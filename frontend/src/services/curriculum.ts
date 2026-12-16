/**
 * 역할: 언어별 학습 단계와 예제·실습·문제 연결을 정의한다.
 * 수정 위치: 개념·코드·예상 결과·지원 환경은 여기에서 수정한다.
 * 연결 흐름: 언어 선택 → 단원 조회 → 예제·확인 질문 → 연습 문제
 */
import { languages, problems } from "./data";
import { languageExamples, type LearningExample } from "./languageExamples";

export interface Lesson {
  title: string;
  concept: string;
  code: string;
  result: string;
  task: string;
  examples: LearningExample[];
}
type Unit = [
  title: string,
  concept: string,
  code: string,
  result: string,
  task: string,
];
// 언어별 예제는 독립적으로 읽을 수 있다. 웹·SQL·보드는 각 실행 환경을 별도로 안내한다.
const units: Record<string, Unit[]> = {
  C: [
    [
      "출력과 자료형",
      "정수는 int에 저장하고 printf의 %d로 출력합니다. main은 프로그램의 시작점입니다.",
      '#include <stdio.h>\nint main(void) {\n    int score = 10; // 정수 저장\n    printf("%d", score + 2);\n    return 0;\n}',
      "12",
      "score를 20으로 바꾸고 출력 결과를 예측하세요.",
    ],
    [
      "조건과 반복",
      "for는 초기화, 계속 조건, 증감 순서로 반복합니다. i <= 3은 3도 포함합니다.",
      '#include <stdio.h>\nint main(void) {\n    int sum = 0;\n    for (int i = 1; i <= 3; i++) sum += i;\n    printf("%d", sum);\n}',
      "6",
      "1부터 10까지 짝수만 더하도록 if를 추가하세요.",
    ],
    [
      "배열과 함수",
      "배열의 인덱스는 0부터 시작합니다. 함수에 배열을 전달할 때 길이도 함께 전달해야 합니다.",
      '#include <stdio.h>\nint total(int a[], int n) {\n    int s = 0;\n    for (int i = 0; i < n; i++) s += a[i];\n    return s;\n}\nint main(void) {\n    int a[] = {2, 4, 6};\n    printf("%d", total(a, 3));\n}',
      "12",
      "배열에서 가장 큰 값을 반환하는 함수를 작성하세요.",
    ],
    [
      "포인터와 메모리",
      "&는 주소를 얻고 *는 그 주소의 값을 읽거나 바꿉니다. 유효하지 않은 주소를 역참조하면 안 됩니다.",
      '#include <stdio.h>\nint main(void) {\n    int value = 3;\n    int *p = &value;\n    *p += 4; // 원본 값 변경\n    printf("%d", value);\n}',
      "7",
      "포인터 매개변수로 두 정수의 값을 교환하는 함수를 만드세요.",
    ],
  ],
  "C++": [
    [
      "변수와 스트림",
      "cout으로 값을 출력합니다. 정수 나눗셈은 소수 부분을 버리므로 자료형을 먼저 결정하세요.",
      "#include <iostream>\nint main() {\n    int a = 7, b = 2;\n    std::cout << a / b;\n}",
      "3",
      "실수 나눗셈으로 3.5가 나오도록 바꾸세요.",
    ],
    [
      "반복과 vector",
      "vector는 크기를 바꿀 수 있는 연속 자료구조입니다. 범위 기반 for로 원소를 순회합니다.",
      "#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> v{1, 2, 3};\n    int sum = 0;\n    for (int x : v) sum += x;\n    std::cout << sum;\n}",
      "6",
      "push_back으로 원소 4를 추가하고 합을 계산하세요.",
    ],
    [
      "함수와 참조",
      "참조 매개변수는 원본에 접근합니다. 복사를 줄이려면 const 참조로 읽기 전용 전달이 가능합니다.",
      "#include <iostream>\nvoid add(int& n) { n += 2; }\nint main() {\n    int n = 5;\n    add(n);\n    std::cout << n;\n}",
      "7",
      "참조 없이 값을 반환하는 함수로 바꿔 비교하세요.",
    ],
    [
      "정렬과 탐색",
      "sort는 보통 O(n log n)입니다. 정렬된 범위에서 binary_search로 존재 여부를 찾을 수 있습니다.",
      "#include <algorithm>\n#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> v{3, 1, 2};\n    std::sort(v.begin(), v.end());\n    std::cout << v.front();\n}",
      "1",
      "정렬 후 binary_search로 2가 있는지 확인하세요.",
    ],
  ],
  Java: [
    [
      "변수와 출력",
      "Java는 변수의 자료형을 선언합니다. 실행 시작점은 public static void main입니다.",
      "public class Main {\n    public static void main(String[] args) {\n        int score = 10;\n        System.out.println(score + 2);\n    }\n}",
      "12",
      "문자열 이름과 정수 점수를 함께 출력하세요.",
    ],
    [
      "배열과 반복",
      "배열의 길이는 length로 읽습니다. 향상된 for문은 각 원소를 순서대로 가져옵니다.",
      "public class Main {\n    public static void main(String[] args) {\n        int[] a = {1, 2, 3};\n        int sum = 0;\n        for (int x : a) sum += x;\n        System.out.println(sum);\n    }\n}",
      "6",
      "홀수 원소만 더하도록 조건을 추가하세요.",
    ],
    [
      "클래스와 객체",
      "클래스는 상태와 동작을 묶습니다. new로 생성한 각 객체는 독립적인 필드를 갖습니다.",
      "public class Main {\n    static class Counter {\n        int value = 0;\n        void add() { value++; }\n    }\n    public static void main(String[] args) {\n        Counter c = new Counter();\n        c.add();\n        System.out.println(c.value);\n    }\n}",
      "1",
      "생성자로 초기값을 받는 Counter를 만드세요.",
    ],
    [
      "컬렉션과 중복 제거",
      "HashSet은 중복 원소를 저장하지 않습니다. 순회 순서는 보장되지 않습니다.",
      "import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Set<Integer> s = new HashSet<>(Arrays.asList(1, 1, 2));\n        System.out.println(s.size());\n    }\n}",
      "2",
      "HashMap으로 각 숫자의 등장 횟수를 세어보세요.",
    ],
  ],
  Python: [
    [
      "변수와 출력",
      "변수에 값을 대입하면 값에 따라 자료형이 정해집니다. print는 계산 결과를 출력합니다.",
      "score = 10\nprint(score + 2)",
      "12",
      "이름과 점수를 변수로 만들고 f-string으로 출력하세요.",
    ],
    [
      "조건과 반복",
      "range의 끝값은 포함되지 않습니다. 들여쓰기는 반복하거나 분기할 코드의 범위를 결정합니다.",
      "total = 0\nfor i in range(1, 4):\n    total += i\nprint(total)",
      "6",
      "1부터 10까지 짝수의 합을 구하세요.",
    ],
    [
      "리스트와 함수",
      "함수는 입력을 받아 return으로 결과를 돌려줍니다. 빈 리스트 등 경계 입력도 생각해야 합니다.",
      "def total(values):\n    return sum(values)\n\nprint(total([2, 4, 6]))",
      "12",
      "빈 리스트에는 0, 나머지에는 최댓값을 반환하는 함수를 작성하세요.",
    ],
    [
      "딕셔너리와 빈도",
      "딕셔너리는 키에 값을 연결합니다. get의 기본값을 이용하면 처음 등장한 키도 처리할 수 있습니다.",
      "counts = {}\nfor x in [1, 1, 2]:\n    counts[x] = counts.get(x, 0) + 1\nprint(counts[1])",
      "2",
      "문자열에서 각 문자의 빈도를 세어보세요.",
    ],
  ],
  JavaScript: [
    [
      "변수와 자료형",
      "const는 재대입을 막고 let은 재대입을 허용합니다. 숫자와 문자열의 덧셈은 결과가 다를 수 있습니다.",
      "const score = 10;\nconsole.log(score + 2);",
      "12",
      "숫자 2를 문자열로 바꾸면 결과가 어떻게 달라지는지 설명하세요.",
    ],
    [
      "배열과 반복",
      "for...of는 배열 원소를 읽습니다. 조건 비교에는 자료형 변환이 없는 ===를 권장합니다.",
      "let total = 0;\nfor (const x of [1, 2, 3]) total += x;\nconsole.log(total);",
      "6",
      "filter로 짝수만 남긴 뒤 합을 구하세요.",
    ],
    [
      "함수와 변환",
      "map은 각 원소를 변환한 새 배열을 반환합니다. 원본 배열을 바꾸지 않는 흐름을 연습하세요.",
      "const double = x => x * 2;\nconst values = [1, 2, 3].map(double);\nconsole.log(values[2]);",
      "6",
      "reduce로 변환된 배열의 합을 계산하세요.",
    ],
    [
      "비동기와 Promise",
      "async 함수는 Promise를 반환합니다. await 다음 코드는 해당 Promise가 처리된 후 이어집니다.",
      "async function main() {\n    const value = await Promise.resolve(7);\n    console.log(value);\n}\nmain();",
      "7",
      "try/catch로 Promise.reject의 실패를 처리하세요.",
    ],
  ],
  TypeScript: [
    [
      "기본 타입",
      "TypeScript는 실행 전 자료형을 검사합니다. 타입 표기는 컴파일 후 JavaScript에서 제거됩니다.",
      "const score: number = 10;\nconsole.log(score + 2);",
      "12",
      "score에 문자열을 넣었을 때 발생할 타입 오류를 설명하세요.",
    ],
    [
      "배열과 함수 타입",
      "매개변수와 반환 타입을 명시하면 함수 계약이 분명해집니다. number[]는 숫자 배열입니다.",
      "function total(a: number[]): number {\n    return a.reduce((sum, x) => sum + x, 0);\n}\nconsole.log(total([1, 2, 3]));",
      "6",
      "빈 배열에도 안전하게 동작하는 최댓값 함수를 만드세요.",
    ],
    [
      "인터페이스",
      "interface로 객체 구조를 정의합니다. 선택 속성은 undefined일 수 있으므로 기본값을 고려하세요.",
      'interface User { name: string; score?: number }\nconst user: User = { name: "Kim" };\nconsole.log(user.score ?? 0);',
      "0",
      "점수가 있는 사용자와 없는 사용자를 각각 처리하세요.",
    ],
    [
      "제네릭",
      "제네릭은 입력과 출력 사이의 타입 관계를 보존합니다. any 없이 여러 타입에 재사용할 수 있습니다.",
      "function first<T>(values: T[]): T | undefined {\n    return values[0];\n}\nconsole.log(first([7, 8]));",
      "7",
      "빈 배열에서 undefined가 반환되는 이유를 설명하세요.",
    ],
  ],
  Kotlin: [
    [
      "val과 var",
      "val은 재대입할 수 없고 var은 재대입할 수 있습니다. 타입 추론으로 Int 등을 생략할 수 있습니다.",
      "fun main() {\n    val score = 10\n    println(score + 2)\n}",
      "12",
      "변하는 점수는 var로 선언하고 5를 더하세요.",
    ],
    [
      "범위와 반복",
      "1..3은 양 끝을 포함합니다. until은 오른쪽 끝을 제외하므로 배열 인덱스 순회에 유용합니다.",
      "fun main() {\n    var total = 0\n    for (i in 1..3) total += i\n    println(total)\n}",
      "6",
      "step을 사용해 1부터 9까지 홀수 합을 구하세요.",
    ],
    [
      "함수와 컬렉션",
      "컬렉션의 map, filter는 데이터를 변환합니다. 읽기 전용 List와 MutableList의 차이를 구분하세요.",
      "fun double(x: Int): Int = x * 2\nfun main() {\n    println(listOf(1, 2, 3).map(::double).last())\n}",
      "6",
      "filter로 짝수만 선택하고 sum으로 합을 구하세요.",
    ],
    [
      "널 안전성",
      "? 타입은 null을 허용합니다. ?.는 안전 호출, ?:는 값이 null일 때 사용할 기본값입니다.",
      "fun main() {\n    val name: String? = null\n    println(name?.length ?: 0)\n}",
      "0",
      "name이 문자열일 때와 null일 때를 모두 확인하세요.",
    ],
  ],
  SQL: [
    [
      "SELECT와 표현식",
      "SELECT는 조회할 열이나 계산식을 지정합니다. AS로 결과 열 이름을 정할 수 있습니다.",
      "SELECT 10 + 2 AS score;",
      "12",
      "두 수의 곱을 total이라는 열로 조회하세요.",
    ],
    [
      "조건과 정렬",
      "WHERE는 행을 필터링합니다. ORDER BY가 없으면 조회 결과 순서는 보장되지 않습니다.",
      "SELECT n FROM (SELECT 1 AS n UNION ALL SELECT 3) AS nums\nWHERE n > 1 ORDER BY n;",
      "3",
      "n이 1 이상인 행을 내림차순으로 조회하세요.",
    ],
    [
      "집계와 그룹",
      "COUNT는 행 수, SUM은 합을 구합니다. WHERE는 집계 전, HAVING은 그룹 집계 후에 적용됩니다.",
      "SELECT SUM(n) AS total\nFROM (SELECT 1 AS n UNION ALL SELECT 2 UNION ALL SELECT 3) AS nums;",
      "6",
      "SUM을 COUNT로 바꾸고 결과 차이를 설명하세요.",
    ],
    [
      "JOIN과 관계",
      "JOIN은 연결 조건을 만족하는 행을 결합합니다. 조건을 빠뜨리면 원하지 않는 조합이 늘어납니다.",
      "SELECT a.id + b.id AS total\nFROM (SELECT 2 AS id) AS a\nJOIN (SELECT 2 AS id) AS b ON a.id = b.id;",
      "4",
      "INNER JOIN과 LEFT JOIN의 결과 차이를 설명하세요.",
    ],
  ],
  "HTML/CSS": [
    [
      "의미 있는 문서",
      "HTML은 문서 구조를 나타냅니다. 제목은 h1, 문단은 p처럼 의미에 맞는 요소를 선택합니다.",
      '<!doctype html>\n<html lang="ko">\n<meta charset="utf-8">\n<title>첫 페이지</title>\n<h1>안녕하세요</h1>\n</html>',
      "안녕하세요",
      "제목 아래에 자기소개 문단을 추가하세요.",
    ],
    [
      "선택자와 스타일",
      "CSS는 선택자로 요소를 고르고 스타일을 적용합니다. 클래스는 여러 요소에 재사용할 수 있습니다.",
      '<style>.message { color: blue; }</style>\n<p class="message">파란 글씨</p>',
      "파란 글씨",
      "배경색과 여백을 추가하고 텍스트 대비를 확인하세요.",
    ],
    [
      "Flex 레이아웃",
      "display:flex는 자식을 한 축으로 배치합니다. gap은 항목 사이 간격이며 기본 방향은 가로입니다.",
      '<div style="display:flex;gap:12px">\n  <span>A</span><span>B</span>\n</div>',
      "A와 B가 가로로 배치됨",
      "flex-direction:column으로 바꾸고 모바일 배치를 비교하세요.",
    ],
    [
      "접근 가능한 폼",
      "label의 for와 input의 id를 연결하면 입력 목적을 전달하고 레이블 클릭으로 초점을 옮깁니다.",
      '<label for="name">이름</label>\n<input id="name" type="text" required>\n<button type="button">확인</button>',
      "이름 입력란과 확인 버튼",
      "form으로 감싸고 제출 버튼 및 키보드 탐색을 확인하세요.",
    ],
  ],
  JSP: [
    [
      "JSP와 응답",
      "JSP는 서버에서 HTML로 변환됩니다. 예제는 JSP 컨테이너에서 실행하며 브라우저에 소스 파일을 직접 열지 않습니다.",
      '<%@ page contentType="text/html; charset=UTF-8" %>\n<p><%= 10 + 2 %></p>',
      "12",
      "JSP 표현식과 정적인 HTML 출력의 차이를 설명하세요.",
    ],
    [
      "EL과 속성",
      "컨트롤러가 request에 저장한 속성을 EL로 읽습니다. 사용자 입력을 출력할 때는 이스케이프 처리가 필요합니다.",
      '<% request.setAttribute("score", 7); %>\n<p>${score}</p>',
      "7",
      "컨트롤러에서 score를 설정하도록 스크립틀릿을 분리하세요.",
    ],
    [
      "요청 범위",
      "request 속성은 현재 요청에서 공유됩니다. 세션에 모든 값을 넣으면 요청 사이에 상태가 불필요하게 남습니다.",
      '<% request.setAttribute("total", 1 + 2 + 3); %>\n<p>${requestScope.total}</p>',
      "6",
      "forward와 redirect에서 요청 속성 유지 여부를 비교하세요.",
    ],
    [
      "MVC와 뷰",
      "모델은 데이터, 뷰는 표현, 컨트롤러는 요청 흐름을 담당합니다. DB 접근은 JSP 밖 서비스 계층에서 처리합니다.",
      '<%-- 컨트롤러가 저장한 값이라고 가정한 최소 예제 --%>\n<% request.setAttribute("count", 3); %>\n<p>${count}</p>',
      "3",
      "Servlet에서 속성을 설정하고 JSP로 forward하는 구조를 설계하세요.",
    ],
  ],
  Arduino: [
    [
      "setup과 시리얼",
      "setup은 시작할 때 한 번, loop는 계속 실행됩니다. 보드와 시리얼 모니터의 전송 속도를 맞추세요.",
      "void setup() {\n    Serial.begin(9600);\n    Serial.println(10 + 2);\n}\nvoid loop() {}",
      "12",
      "시리얼 모니터 9600 baud에서 출력되는 값을 확인하세요.",
    ],
    [
      "디지털 출력",
      "OUTPUT 모드로 지정한 핀에 HIGH 또는 LOW를 씁니다. 핀 번호와 전압은 사용하는 보드 사양을 확인하세요.",
      "void setup() {\n    pinMode(LED_BUILTIN, OUTPUT);\n    digitalWrite(LED_BUILTIN, HIGH);\n}\nvoid loop() {}",
      "내장 LED 핀을 HIGH로 설정",
      "LOW로 변경했을 때 내장 LED 상태를 비교하세요.",
    ],
    [
      "센서 값 변환",
      "아날로그 센서 값은 보드 ADC 해상도에 따라 범위가 다릅니다. map은 정수 범위를 다른 범위로 변환합니다.",
      "void setup() {\n    Serial.begin(9600);\n    Serial.println(map(512, 0, 1024, 0, 100));\n}\nvoid loop() {}",
      "50",
      "센서 원시값의 최소·최댓값을 기록하고 백분율로 바꾸세요.",
    ],
    [
      "논블로킹 제어",
      "delay는 다른 작업도 멈춥니다. millis의 경과 시간을 비교하면 센서 읽기와 LED 제어를 함께 할 수 있습니다.",
      "unsigned long previous = 100;\nvoid setup() {\n    Serial.begin(9600);\n    unsigned long now = 350; // 시간 비교 연습값\n    Serial.println(now - previous);\n}\nvoid loop() {}",
      "250",
      "실제 millis를 사용하여 1초마다 LED를 토글하세요.",
    ],
  ],
};

export const languageCourses = Object.fromEntries(
  languages.map((language) => [
    language,
    units[language].map(([title, concept, code, result, task], index) => ({
      title,
      concept,
      code,
      result,
      task,
      examples: [languageExamples[language][index]],
    })),
  ]),
) as Record<string, Lesson[]>;

export function environment(language: string) {
  if (language === "SQL")
    return "MySQL 실습 환경 · 결과는 DB에서 확인 · 자동 채점과 별도";
  if (language === "HTML/CSS")
    return "브라우저에서 HTML 파일 열기 · 화면 결과 직접 확인";
  if (language === "JSP")
    return "JSP 컨테이너(Tomcat 등) 필요 · 서버에서 렌더링";
  if (language === "Arduino")
    return "Arduino IDE와 보드 또는 시뮬레이터 필요 · 배선 확인";
  if (language === "TypeScript")
    return "TypeScript 컴파일 후 Node.js에서 실행 · 예제는 설명용";
  return `${language} 실행 환경 필요 · 아래 예제는 실행되지 않는 학습 자료`;
}

// 문제의 실제 지원 언어로 교집합을 구해 실행할 수 없는 언어의 문제를 추천하지 않는다.
export function practiceProblems(language: string) {
  return problems.filter((problem) => problem.languages.includes(language));
}
export function practiceUrl(id: number, language: string) {
  return `/problems/${id}?language=${encodeURIComponent(language)}`;
}
