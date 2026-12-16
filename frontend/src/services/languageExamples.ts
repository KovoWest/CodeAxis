/**
 * 역할: 언어 기초 단원의 추가 응용 예제를 제공한다.
 * 수정 위치: 추가 예제의 설명·코드·예상 결과는 여기에서 수정한다.
 * 연결 흐름: 언어·단원 → 응용 예제 → ExampleReader
 */
export interface LearningExample {
  title: string;
  concept: string;
  code: string;
  result: string;
  task: string;
}
type ExampleRow = [string, string, string, string, string];
const c = (body: string) =>
  `#include <stdio.h>\nint main(void) {\n${body}\n    return 0;\n}`;
const cpp = (body: string) =>
  `#include <iostream>\n#include <string>\nint main() {\n${body}\n}`;
const java = (body: string) =>
  `public class Main {\n    public static void main(String[] args) {\n${body}\n    }\n}`;
const kotlin = (body: string) => `fun main() {\n${body}\n}`;
const board = (body: string) =>
  `void setup() {\n    Serial.begin(9600);\n${body}\n}\nvoid loop() {}`;
// 각 단원의 추가 예제는 단독 실행에 필요한 진입점을 포함한다.
// 결과는 설명용이며 앱 서버에서 사용자 코드를 실행하지 않는다.
const rows: Record<string, ExampleRow[]> = {
  C: [
    [
      "상품 가격 계산",
      "단가 1500에 수량 3을 곱합니다. *는 곱셈 기호이고 %d 자리에 계산 결과가 들어갑니다.",
      c(
        '    int price = 1500;\n    int count = 3;\n    printf("%d", price * count);',
      ),
      "4500",
      "수량을 5로 바꾸면 얼마인지 먼저 계산한 후 코드를 수정하세요.",
    ],
    [
      "합격 여부 판단",
      "if의 조건이 참이면 첫 블록을, 거짓이면 else 블록을 실행합니다. 60점도 합격에 포함됩니다.",
      c(
        '    int score = 60;\n    if (score >= 60) {\n        printf("PASS");\n    } else {\n        printf("RETRY");\n    }',
      ),
      "PASS",
      "59점과 60점을 각각 넣고 경계에서 결과가 바뀌는지 확인하세요.",
    ],
    [
      "배열에서 짝수 세기",
      "%는 나눈 나머지입니다. 2로 나눈 나머지가 0이면 짝수입니다. 배열의 첫 위치는 0입니다.",
      c(
        '    int values[] = {1, 2, 4, 7};\n    int count = 0;\n    for (int i = 0; i < 4; i++) {\n        if (values[i] % 2 == 0) count++;\n    }\n    printf("%d", count);',
      ),
      "2",
      "배열을 모두 홀수로 바꾸고 0이 출력되는지 확인하세요.",
    ],
    [
      "포인터로 배열 읽기",
      "배열 이름은 여기서 첫 원소의 주소로 쓰입니다. *(p + 1)은 한 원소 뒤의 값을 읽습니다.",
      c(
        '    int values[] = {10, 20, 30};\n    int *p = values;\n    printf("%d", *(p + 1));',
      ),
      "20",
      "인덱스 2의 값을 포인터로 읽으세요. 배열 밖 주소에는 접근하지 마세요.",
    ],
  ],
  "C++": [
    [
      "이름으로 인사하기",
      "std::string은 문자열을 담습니다. <<로 문자열과 변수를 차례로 출력할 수 있습니다.",
      cpp(
        '    std::string name = "Mina";\n    std::cout << "Hello, " << name;',
      ),
      "Hello, Mina",
      "name을 자신의 영문 이름으로 바꿔보세요.",
    ],
    [
      "최댓값 찾기",
      "첫 값을 최댓값으로 정한 뒤 더 큰 원소를 만날 때만 갱신합니다. 첫 값으로 시작하면 음수 배열도 처리할 수 있습니다.",
      cpp(
        "    int scores[] = {3, 8, 5};\n    int best = scores[0];\n    for (int score : scores) {\n        if (score > best) best = score;\n    }\n    std::cout << best;",
      ),
      "8",
      "세 값을 모두 음수로 바꾸고 가장 큰 값을 찾으세요.",
    ],
    [
      "참조로 값 바꾸기",
      "참조는 원본 변수의 또 다른 이름입니다. alias에 대입하면 원본 value도 달라집니다.",
      cpp(
        "    int value = 10;\n    int& alias = value;\n    alias = 25;\n    std::cout << value;",
      ),
      "25",
      "int& 대신 int로 선언하면 원본이 달라지는지 비교하세요.",
    ],
    [
      "정렬 후 가운데 값",
      "세 수를 정렬하면 인덱스 1이 중앙값입니다. begin과 end는 정렬할 범위를 지정합니다.",
      "#include <algorithm>\n#include <iostream>\nint main() {\n    int a[] = {9, 2, 5};\n    std::sort(a, a + 3);\n    std::cout << a[1];\n}",
      "5",
      "중복값 {9, 9, 2}에서도 가운데 값을 확인하세요.",
    ],
  ],
  Java: [
    [
      "문자열로 인사하기",
      "String은 글자를 저장하는 타입입니다. 문자열과 +로 연결하면 하나의 문장을 만들 수 있습니다.",
      java(
        '        String name = "Mina";\n        System.out.println("Hello, " + name);',
      ),
      "Hello, Mina",
      "name을 바꾸고 인사 문장도 수정하세요.",
    ],
    [
      "홀짝 나누기",
      "% 2가 0인지 확인하면 짝수와 홀수를 나눌 수 있습니다. ==는 같은지 비교하는 연산자입니다.",
      java(
        '        int number = 7;\n        if (number % 2 == 0) {\n            System.out.println("EVEN");\n        } else {\n            System.out.println("ODD");\n        }',
      ),
      "ODD",
      "0과 8을 넣어 결과를 비교하세요.",
    ],
    [
      "객체마다 다른 상태",
      "두 번 new하면 서로 다른 객체를 만듭니다. 하나의 필드를 바꿔도 다른 객체의 필드는 그대로입니다.",
      "public class Main {\n    static class Counter { int value = 0; }\n    public static void main(String[] args) {\n        Counter a = new Counter();\n        Counter b = new Counter();\n        a.value = 5;\n        System.out.println(b.value);\n    }\n}",
      "0",
      "b.value도 수정하고 두 객체의 값을 각각 출력하세요.",
    ],
    [
      "단어 등장 횟수",
      "Map은 키와 값을 연결합니다. getOrDefault는 키가 없을 때 기본값 0을 읽습니다.",
      'import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Map<String, Integer> counts = new HashMap<>();\n        for (String word : new String[]{"cat", "dog", "cat"}) {\n            counts.put(word, counts.getOrDefault(word, 0) + 1);\n        }\n        System.out.println(counts.get("cat"));\n    }\n}',
      "2",
      "처음 나오지 않은 단어도 기본값 0으로 읽어보세요.",
    ],
  ],
  Python: [
    [
      "이름을 넣어 인사하기",
      "따옴표 안의 글자는 문자열입니다. f-string의 중괄호 안에는 변수의 값이 들어갑니다.",
      'name = "Mina"\nprint(f"Hello, {name}")',
      "Hello, Mina",
      "name을 자신의 이름으로 바꾸고 인사말도 수정하세요.",
    ],
    [
      "나이에 따라 입장 안내",
      "if와 else는 조건에 따라 둘 중 한 경로를 실행합니다. 콜론과 들여쓰기를 함께 확인하세요.",
      'age = 15\nif age >= 18:\n    print("ADULT")\nelse:\n    print("TEEN")',
      "TEEN",
      "age를 18로 바꾸고 어느 경로가 실행되는지 설명하세요.",
    ],
    [
      "장바구니 합계",
      "리스트에는 여러 값을 담습니다. 함수는 반복해서 쓸 계산을 이름으로 묶고 return으로 결과를 돌려줍니다.",
      "def basket_total(prices):\n    return sum(prices)\n\nprint(basket_total([1000, 2500, 500]))",
      "4000",
      "빈 리스트를 전달하면 무엇이 나오는지 예측해보세요.",
    ],
    [
      "중복을 없앤 개수",
      "set은 같은 값을 한 번만 보관합니다. len은 원소 개수를 알려줍니다. set의 출력 순서에 의존하지 마세요.",
      'names = ["Mina", "Jun", "Mina"]\nunique = set(names)\nprint(len(unique))',
      "2",
      "모두 같은 이름으로 바꾸면 개수가 어떻게 달라질까요?",
    ],
  ],
  JavaScript: [
    [
      "문장에 이름 넣기",
      "백틱으로 감싼 템플릿 문자열은 ${...} 안의 값을 문장에 넣습니다. 일반 따옴표와 구분하세요.",
      'const name = "Mina";\nconsole.log(`Hello, ${name}`);',
      "Hello, Mina",
      "이름과 나이를 함께 넣는 문장을 만드세요.",
    ],
    [
      "짝수만 고르기",
      "filter는 조건을 만족하는 원소만 모은 새 배열을 만듭니다. length는 배열의 원소 수입니다.",
      "const values = [1, 2, 3, 4];\nconst even = values.filter(x => x % 2 === 0);\nconsole.log(even.length);",
      "2",
      "짝수 대신 3보다 큰 수를 고르도록 바꾸세요.",
    ],
    [
      "할인 가격 계산",
      "함수의 매개변수는 입력값입니다. return한 값은 함수가 호출된 자리에 전달됩니다.",
      "function discount(price) {\n    return price * 0.9;\n}\nconsole.log(discount(1000));",
      "900",
      "20% 할인으로 바꾸고 할인 전 가격과 비교하세요.",
    ],
    [
      "실패도 처리하기",
      "거부된 Promise를 await하면 catch로 이동합니다. 실패 메시지를 표시하면 사용자가 상황을 이해할 수 있습니다.",
      'async function main() {\n    try {\n        await Promise.reject(new Error("offline"));\n    } catch (error) {\n        console.log("RETRY");\n    }\n}\nmain();',
      "RETRY",
      "Promise.resolve로 바꾸고 성공했을 때 표시할 문장을 추가하세요.",
    ],
  ],
  TypeScript: [
    [
      "가격과 수량",
      "number 타입끼리 곱하면 숫자 결과를 얻습니다. 타입 검사는 잘못된 입력을 일찍 발견하도록 도와줍니다.",
      "const price: number = 1500;\nconst count: number = 3;\nconsole.log(price * count);",
      "4500",
      "count에 문자열을 넣으면 왜 타입 오류인지 설명하세요.",
    ],
    [
      "문자열을 반환하는 함수",
      "반환 타입 string은 함수가 글자를 돌려준다는 계약입니다. 입력값과 출력값의 타입을 구분하세요.",
      'function greet(name: string): string {\n    return `Hello, ${name}`;\n}\nconsole.log(greet("Mina"));',
      "Hello, Mina",
      "이름이 빈 문자열이면 다른 인사말을 반환하세요.",
    ],
    [
      "상품 객체 읽기",
      "interface는 객체가 가져야 할 속성의 이름과 타입을 정합니다. product.price처럼 점으로 속성을 읽습니다.",
      'interface Product { name: string; price: number }\nconst product: Product = { name: "Book", price: 5000 };\nconsole.log(product.price);',
      "5000",
      "수량 속성을 추가하고 총액을 계산하세요.",
    ],
    [
      "유니온 타입 좁히기",
      "서로 다른 타입을 허용한 값은 typeof로 검사한 뒤 각 타입에 맞게 다룰 수 있습니다.",
      'function size(value: string | number): number {\n    if (typeof value === "string") return value.length;\n    return value;\n}\nconsole.log(size("cat"));',
      "3",
      "숫자 7을 넣었을 때 어느 return이 실행되는지 설명하세요.",
    ],
  ],
  Kotlin: [
    [
      "문자열 템플릿",
      "문자열 안의 $name에는 name의 값이 들어갑니다. val은 다시 대입하지 않을 때 사용합니다.",
      kotlin('    val name = "Mina"\n    println("Hello, $name")'),
      "Hello, Mina",
      "이름을 바꾸고 좋아하는 언어도 문장에 넣어보세요.",
    ],
    [
      "조건식으로 홀짝 판단",
      "Kotlin의 if는 값을 만들어 변수에 넣을 수 있습니다. %는 나머지를 계산합니다.",
      kotlin(
        '    val number = 8\n    val label = if (number % 2 == 0) "EVEN" else "ODD"\n    println(label)',
      ),
      "EVEN",
      "홀수와 0을 넣고 결과를 비교하세요.",
    ],
    [
      "목록에서 조건에 맞는 수",
      "filter는 조건이 참인 값만 남깁니다. it은 현재 검사하는 원소를 가리키고 count는 개수를 셉니다.",
      kotlin(
        "    val values = listOf(1, 4, 6, 2)\n    println(values.filter { it > 3 }.count())",
      ),
      "2",
      "조건을 5 이상으로 바꾸어 보세요.",
    ],
    [
      "기본 이름 정하기",
      "엘비스 연산자 ?:는 왼쪽 값이 null일 때 오른쪽 값을 사용합니다. 빈 문자열과 null은 서로 다릅니다.",
      kotlin('    val name: String? = null\n    println(name ?: "Guest")'),
      "Guest",
      "null 대신 빈 문자열을 넣으면 어떤 차이가 있을까요?",
    ],
  ],
  SQL: [
    [
      "문자열 이어 붙이기",
      "MySQL의 CONCAT은 문자열을 이어 붙입니다. AS는 조회 결과 열에 이름을 붙입니다.",
      "SELECT CONCAT('Hello, ', 'Mina') AS greeting;",
      "Hello, Mina",
      "다른 이름을 넣고 결과 열 이름을 message로 바꾸세요.",
    ],
    [
      "조건에 따라 이름 붙이기",
      "CASE는 조건에 따라 다른 값을 고릅니다. WHEN 뒤 조건이 참이면 THEN 뒤의 값을 사용합니다.",
      "SELECT CASE WHEN 80 >= 60 THEN 'PASS' ELSE 'RETRY' END AS result;",
      "PASS",
      "80을 59로 바꾸어 경계 조건을 확인하세요.",
    ],
    [
      "중복을 제외한 개수",
      "DISTINCT는 중복을 제외합니다. COUNT(DISTINCT ...)는 서로 다른 값의 개수를 계산합니다.",
      "SELECT COUNT(DISTINCT n) AS unique_count\nFROM (SELECT 1 AS n UNION ALL SELECT 1 UNION ALL SELECT 2) AS nums;",
      "2",
      "DISTINCT를 빼고 전체 행 수와 비교하세요.",
    ],
    [
      "연결 대상이 없는 경우",
      "LEFT JOIN은 오른쪽에 일치하는 행이 없어도 왼쪽 행을 유지합니다. 오른쪽 값은 NULL이 됩니다.",
      "SELECT COUNT(*) AS row_count\nFROM (SELECT 1 AS id) AS a\nLEFT JOIN (SELECT 2 AS id) AS b ON a.id = b.id;",
      "1",
      "INNER JOIN으로 바꾸면 행 수가 어떻게 달라지는지 확인하세요.",
    ],
  ],
  "HTML/CSS": [
    [
      "자기소개 카드",
      "h1은 큰 제목, p는 문단입니다. HTML 파일로 저장하고 브라우저에서 열면 글자들이 화면에 보입니다.",
      '<!doctype html>\n<html lang="ko">\n<meta charset="utf-8">\n<title>내 소개</title>\n<h1>Mina</h1>\n<p>코딩을 처음 배워요.</p>\n</html>',
      "Mina 제목과 자기소개 문단",
      "이름과 소개 문장을 자신의 이야기로 바꾸세요.",
    ],
    [
      "여백 있는 상자",
      "padding은 상자 안쪽 여백입니다. background는 배경색입니다. 점으로 시작하는 선택자는 클래스를 고릅니다.",
      '<style>\n.card { padding: 20px; background: lightblue; }\n</style>\n<div class="card">첫 카드</div>',
      "하늘색 배경과 안쪽 여백이 있는 첫 카드",
      "padding을 0으로 바꾸고 글자와 상자 경계 사이 거리를 비교하세요.",
    ],
    [
      "두 칸으로 나누기",
      "Grid는 화면을 행과 열로 나눕니다. 1fr 1fr는 남는 공간을 같은 비율로 나누는 두 열입니다.",
      '<style>\n.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }\n</style>\n<div class="grid"><p>왼쪽</p><p>오른쪽</p></div>',
      "왼쪽과 오른쪽이 같은 너비의 두 열로 배치됨",
      "1fr 2fr로 바꾸고 열의 너비가 어떻게 달라지는지 보세요.",
    ],
    [
      "선택할 수 있는 입력",
      "select는 여러 값 중 하나를 고르게 합니다. label을 연결하면 선택 입력의 목적을 알 수 있습니다.",
      '<label for="language">배울 언어</label>\n<select id="language">\n  <option>Python</option>\n  <option>Java</option>\n</select>',
      "Python과 Java를 고를 수 있는 선택 상자",
      "새 option을 추가하고 키보드 방향키로 값을 바꿔보세요.",
    ],
  ],
  JSP: [
    [
      "서버에서 인사 만들기",
      "JSP 표현식은 서버에서 계산된 뒤 응답에 들어갑니다. 아래 예제는 JSP 컨테이너에서 실행해야 합니다.",
      '<%@ page contentType="text/html; charset=UTF-8" %>\n<p>Hello, <%= "Mina" %></p>',
      "Hello, Mina",
      "표현식의 이름을 바꾸고 응답 HTML을 확인하세요.",
    ],
    [
      "속성으로 가격 전달",
      "request 속성에 넣은 숫자를 EL로 읽고 계산합니다. 실제 MVC에서는 컨트롤러가 이 속성을 설정합니다.",
      '<%@ page contentType="text/html; charset=UTF-8" %>\n<% request.setAttribute("price", 1000); %>\n<p>${price * 3}</p>',
      "3000",
      "컨트롤러에서 수량도 전달하도록 구조를 바꿔보세요.",
    ],
    [
      "없는 속성 확인",
      "empty는 값이 없거나 비어 있는지 검사합니다. EL의 조건식으로 기본 안내를 선택할 수 있습니다.",
      '<%@ page contentType="text/html; charset=UTF-8" %>\n<% request.removeAttribute("name"); %>\n<p>${empty requestScope.name ? "Guest" : "Member"}</p>',
      "Guest",
      "name 속성을 설정한 경우와 설정하지 않은 경우를 비교하세요.",
    ],
    [
      "뷰에 상태 표시하기",
      "컨트롤러가 준비한 boolean 속성으로 화면 문구를 정합니다. 권한 판정은 화면이 아니라 서버에서 해야 합니다.",
      '<%@ page contentType="text/html; charset=UTF-8" %>\n<% request.setAttribute("ready", true); %>\n<p>${ready ? "READY" : "WAIT"}</p>',
      "READY",
      "ready를 false로 바꾸고 표시되는 문구를 확인하세요.",
    ],
  ],
  Arduino: [
    [
      "시리얼로 인사하기",
      "Serial.begin으로 통신을 준비하고 println으로 한 줄을 보냅니다. 시리얼 모니터도 9600 baud로 맞추세요.",
      board('    Serial.println("Hello, Mina");'),
      "Hello, Mina",
      "이름을 바꾸고 업로드한 뒤 시리얼 모니터를 열어보세요.",
    ],
    [
      "반복해서 숫자 보내기",
      "setup 안의 for는 정해진 횟수만 실행합니다. loop가 비어 있으므로 이 예제는 1부터 3까지 한 번만 출력합니다.",
      board(
        "    for (int i = 1; i <= 3; i++) {\n        Serial.println(i);\n    }",
      ),
      "1부터 3까지 한 줄씩 출력",
      "조건의 3을 5로 바꾸고 출력 줄 수를 확인하세요.",
    ],
    [
      "센서 임계값 알림",
      "실제 센서 대신 고정된 숫자로 조건부터 연습합니다. 기준값 이상이면 HIGH 문구를 출력합니다.",
      board(
        '    int sensor = 700; // 연습용 값\n    if (sensor >= 600) {\n        Serial.println("HIGH");\n    } else {\n        Serial.println("LOW");\n    }',
      ),
      "HIGH",
      "599와 600을 넣어보고 나중에 analogRead 값으로 교체하세요.",
    ],
    [
      "작업할 시간이 됐는지 확인",
      "경과 시간이 주기 이상이면 작업할 차례입니다. unsigned long끼리 뺀 값을 비교하는 구조를 연습합니다.",
      board(
        '    unsigned long previous = 100;\n    unsigned long now = 900; // 연습용 시간\n    if (now - previous >= 500) {\n        Serial.println("TICK");\n    }',
      ),
      "TICK",
      "now를 400으로 바꾸면 출력이 없는 이유를 설명하세요.",
    ],
  ],
};

export const languageExamples: Record<string, LearningExample[]> =
  Object.fromEntries(
    Object.entries(rows).map(([language, examples]) => [
      language,
      examples.map(([title, concept, code, result, task]) => ({
        title,
        concept,
        code,
        result,
        task,
      })),
    ]),
  );
