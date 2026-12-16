/**
 * 역할: 백엔드·프론트엔드의 다섯 과목과 각 세 단원을 정의한다.
 * 수정 위치: 과목·개념·예제·실습은 여기, 화면은 Development에서 수정한다.
 * 연결 흐름: 트랙 ID → 과목·단원 → 초보자 단계별 학습
 */
export type TrackId = "backend" | "frontend";
export interface DevelopmentLesson {
  title: string;
  concept: string;
  task: string;
  example: string;
  expected: string;
}
interface DevelopmentCourse {
  id: string;
  title: string;
  goal: string;
  lessons: DevelopmentLesson[];
}
interface DevelopmentTrack {
  title: string;
  description: string;
  preparation: string[];
  courses: DevelopmentCourse[];
}
type LessonRow = [string, string, string, string, string];
// 과목과 단원 ID는 학습 기록의 키이므로 기존 내용을 바꿀 때도 유지한다.
function course(
  id: string,
  title: string,
  goal: string,
  rows: LessonRow[],
): DevelopmentCourse {
  return {
    id,
    title,
    goal,
    lessons: rows.map(([title, concept, task, example, expected]) => ({
      title,
      concept,
      task,
      example,
      expected,
    })),
  };
}
export const developmentTracks: Record<TrackId, DevelopmentTrack> = {
  backend: {
    title: "백엔드 커리큘럼",
    description:
      "요청이 서버에 도착하고 데이터가 저장되어 응답하기까지, Java와 Spring으로 순서대로 배웁니다.",
    preparation: [
      "변수·조건문·반복문을 먼저 익히세요. 처음이라면 언어별 학습의 Java 입문부터 시작하세요.",
      "JDK 17 이상과 코드 편집기를 준비하고 java -version으로 실행 환경을 확인하세요.",
      "처음에는 로컬 환경에서 실습하고, 각 단원의 정상 입력과 실패 입력을 함께 확인하세요.",
    ],
    courses: [
      course(
        "java",
        "Java와 프로그래밍 기초",
        "값을 계산하고 기능을 함수와 객체로 나눌 수 있어요.",
        [
          [
            "변수·타입·조건문",
            "변수는 이름이 붙은 값입니다. int는 정수, boolean은 참과 거짓을 표현합니다. 조건문은 조건이 참일 때만 실행합니다. 문자열은 equals로 내용을 비교하세요.",
            "점수가 60 이상이면 PASS, 아니면 RETRY를 출력하세요. 59, 60, 100을 각각 확인하세요.",
            'int score = 60;\nSystem.out.println(score >= 60 ? "PASS" : "RETRY");',
            "PASS",
          ],
          [
            "반복문·배열·메서드",
            "배열은 같은 타입의 값을 순서대로 저장합니다. 인덱스는 0부터 시작하고 길이보다 작아야 합니다. 메서드는 입력을 받아 결과를 돌려주는 작업 단위입니다.",
            "정수 배열의 합을 반환하는 메서드를 만드세요. 빈 배열의 합은 0으로 정하고 음수도 확인하세요.",
            "int sum = 0;\nfor (int value : new int[]{2, 3, 5}) {\n    sum += value;\n}\nSystem.out.println(sum);",
            "10",
          ],
          [
            "객체·컬렉션·예외",
            "클래스는 상태와 동작을 묶고 객체는 그 실제 인스턴스입니다. List는 순서 있는 목록, Map은 키와 값의 대응입니다. 예외는 실패를 호출자에게 알리며 무시하지 말고 처리하거나 전달합니다.",
            "잔액을 보호하는 Account 클래스를 만드세요. 음수 입금과 잔액 초과 출금은 거부하고 기존 잔액을 유지하세요.",
            'var names = new java.util.ArrayList<String>();\nnames.add("민수");\nSystem.out.println(names.get(0));',
            "민수",
          ],
        ],
      ),
      course(
        "http",
        "인터넷과 HTTP 기초",
        "요청·응답·상태 코드를 읽고 API의 약속을 정할 수 있어요.",
        [
          [
            "클라이언트와 서버",
            "클라이언트는 요청하고 서버는 처리 결과를 응답합니다. URL의 호스트는 대상 서버, 경로는 자원 위치입니다. localhost는 현재 컴퓨터를 뜻하고 포트는 같은 컴퓨터의 서비스를 구분합니다.",
            "브라우저 개발자 도구의 Network에서 페이지를 새로고침해 요청 URL, 메서드, 상태 코드를 기록하세요.",
            "http://localhost:8080/api/v1/problems\n호스트: localhost\n포트: 8080\n경로: /api/v1/problems",
            "호스트·포트·경로를 각각 설명할 수 있습니다.",
          ],
          [
            "메서드·상태 코드·JSON",
            "GET은 조회, POST는 생성, PUT은 전체 교체, PATCH는 부분 수정, DELETE는 삭제에 사용합니다. 2xx는 성공, 4xx는 요청 문제, 5xx는 서버 문제입니다. JSON은 키와 값으로 데이터를 표현하는 형식입니다.",
            "할 일 조회·생성·수정·삭제 API의 메서드와 경로를 작성하세요. 없는 항목은 404, 잘못된 입력은 400으로 정하세요.",
            'GET /tasks/1\n200 OK\nContent-Type: application/json\n\n{"id":1,"title":"HTTP 복습","completed":false}',
            "1번 할 일의 JSON 표현을 반환합니다.",
          ],
          [
            "입력 검증과 오류 계약",
            "클라이언트의 검증만으로 서버 입력이 보장되지 않습니다. 서버에서 타입·길이·범위를 확인하고 실패도 일정한 JSON 형식으로 반환해야 화면이 안내할 수 있습니다. 내부 예외나 비밀값을 응답에 넣지 마세요.",
            "제목이 공백이거나 100자를 넘으면 400과 message를 반환하는 규칙을 설계하세요. 정상·공백·길이 초과 사례를 적으세요.",
            'HTTP/1.1 400 Bad Request\nContent-Type: application/json\n\n{"message":"제목은 1~100자여야 합니다."}',
            "화면에서 message를 읽어 입력 오류를 안내할 수 있습니다.",
          ],
        ],
      ),
      course(
        "spring",
        "Spring Boot와 API 구현",
        "요청 처리와 업무 규칙을 나누어 간단한 API를 만들어요.",
        [
          [
            "Controller와 경로 연결",
            "Controller는 HTTP 요청을 Java 메서드에 연결합니다. @RestController의 반환값은 응답 본문으로 변환됩니다. 먼저 DB 없이 고정 응답을 만들어 서버와 HTTP 흐름을 이해하세요.",
            "Spring Boot 웹 프로젝트에 GET /hello를 만들고 브라우저에서 JSON 응답을 확인하세요.",
            '@RestController\nclass HelloController {\n  @GetMapping("/hello")\n  Map<String, String> hello() {\n    return Map.of("message", "안녕하세요");\n  }\n}',
            '{"message":"안녕하세요"}',
          ],
          [
            "Service와 의존성 주입",
            "Controller는 HTTP 변환, Service는 업무 규칙, Repository는 저장소 접근을 담당합니다. 생성자 주입은 필요한 객체를 외부에서 전달받는 방식으로 의존 관계를 드러내고 테스트를 돕습니다.",
            "할 일 생성 규칙을 Service로 옮기세요. Controller가 DB 쿼리를 직접 실행하지 않게 구성하고 제목 검증 위치를 설명하세요.",
            "Controller → TaskService → TaskRepository\n생성자: TaskController(TaskService service)",
            "HTTP 처리와 업무 규칙, 저장소 접근의 책임을 구분합니다.",
          ],
          [
            "DTO·검증·예외 응답",
            "DTO는 요청과 응답을 위한 데이터 계약입니다. 저장 객체를 그대로 노출하면 내부 필드가 새어 나갈 수 있습니다. @Valid와 @NotBlank 같은 제약을 사용하고 예외 처리기로 일관된 응답을 만드세요.",
            "CreateTaskRequest에 제목 필수·최대 100자 제약을 두세요. 생성 성공 201, 잘못된 JSON 400, 없는 ID 404를 확인하세요.",
            "record CreateTaskRequest(\n  @NotBlank @Size(max = 100) String title\n) {}",
            "빈 제목과 101자 제목은 거부하고 올바른 제목만 생성합니다.",
          ],
        ],
      ),
      course(
        "database",
        "SQL과 데이터 저장",
        "테이블과 쿼리를 이해하고 일관되게 데이터를 저장해요.",
        [
          [
            "테이블·키·기본 조회",
            "테이블은 행과 열로 구성됩니다. 기본키는 행을 고유하게 식별하고 외래키는 테이블 사이 관계를 표현합니다. SELECT의 WHERE는 행을 거르고 ORDER BY는 결과 순서를 정합니다.",
            "tasks(id,title,completed) 테이블을 만들고 미완료 항목만 ID순으로 조회하세요. 결과가 없는 경우도 확인하세요.",
            "SELECT id, title\nFROM tasks\nWHERE completed = false\nORDER BY id;",
            "미완료 할 일만 ID 오름차순으로 반환합니다.",
          ],
          [
            "안전한 저장과 관계 조회",
            "INSERT·UPDATE·DELETE는 데이터를 변경합니다. 사용자 입력은 SQL 문자열에 붙이지 않고 바인딩 매개변수로 전달하세요. JOIN은 두 테이블을 관계 조건으로 연결하며 LEFT JOIN은 연결되는 행이 없어도 왼쪽 행을 남깁니다.",
            "사용자별 할 일 목록을 조회하세요. 로그인 사용자 ID로 제한하고 다른 사용자의 항목이 섞이지 않는지 확인하세요.",
            "SELECT id, title FROM tasks WHERE user_id = ?;\n-- ?에는 서버가 확인한 사용자 ID를 바인딩합니다.",
            "현재 사용자의 항목만 반환하며 입력을 SQL 코드로 해석하지 않습니다.",
          ],
          [
            "트랜잭션과 마이그레이션",
            "트랜잭션은 여러 변경을 함께 성공시키거나 함께 취소합니다. 잔액 차감과 입금처럼 하나의 업무는 원자적으로 처리해야 합니다. 마이그레이션은 DB 구조 변경을 순서 있는 파일로 기록해 환경 간 차이를 줄입니다.",
            "주문 생성과 재고 차감을 한 트랜잭션으로 묶으세요. 재고 부족 시 주문도 저장되지 않는지 확인하세요.",
            "BEGIN;\n-- 재고 확인과 차감\n-- 주문 생성\nCOMMIT;\n-- 중간 실패 시 ROLLBACK",
            "두 변경이 모두 성공하거나 모두 취소됩니다.",
          ],
        ],
      ),
      course(
        "operations",
        "인증·테스트·운영 기초",
        "권한과 실패 상황을 확인하고 실행 가능한 서비스를 정리해요.",
        [
          [
            "인증과 인가·세션",
            "인증은 누구인지 확인하고 인가는 어떤 행동을 허용할지 정합니다. 세션 쿠키는 로그인 상태를 전달합니다. 비밀번호는 검증된 해시로 저장하고 권한·소유권은 서버에서 검사합니다. 쿠키 기반 변경 요청에는 CSRF 보호가 필요합니다.",
            "할 일 수정의 비로그인 401, 다른 사용자 403 또는 404, 본인 요청 성공을 검증하세요. 로그아웃 후 세션이 무효화되는지도 확인하세요.",
            "요청 → 세션 확인 → 권한·소유권 확인 → 입력 검증 → 저장",
            "로그인 여부와 해당 데이터의 소유권을 따로 검사합니다.",
          ],
          [
            "단위 테스트와 통합 테스트",
            "단위 테스트는 작은 규칙을 격리해 검사하고 통합 테스트는 API·DB 같은 구성 요소의 연결을 검사합니다. 성공 사례뿐 아니라 경계값과 실패 시 데이터가 보존되는지도 확인하세요.",
            "빈 제목 거부를 Service 테스트로, 생성 후 조회를 API 통합 테스트로 작성하세요. 테스트마다 독립된 데이터를 사용하세요.",
            "Given: 제목이 공백\nWhen: 할 일 생성\nThen: 400, 새 행 없음",
            "상태 코드와 실제 저장 결과를 함께 검증합니다.",
          ],
          [
            "환경설정·로그·상태 확인",
            "환경마다 포트·DB 주소가 달라집니다. 비밀은 환경변수로 전달하고 저장소에 넣지 마세요. 로그는 실패 원인을 추적하되 비밀번호와 토큰을 기록하지 않습니다. 상태 확인에서는 프로세스뿐 아니라 필요한 DB 연결도 확인합니다.",
            "환경변수로 DB를 설정하고 DB 연결 실패 로그를 확인하세요. README에 실행·중지·상태 확인 방법을 적으세요.",
            "설정 → 서버 시작 → DB 연결 확인 → /health 확인 → API 요청",
            "다른 사람이 안내대로 실행하고 연결 문제를 찾을 수 있습니다.",
          ],
        ],
      ),
    ],
  },
  frontend: {
    title: "프론트엔드 커리큘럼",
    description:
      "브라우저의 문서 구조부터 사용자와 상호작용하는 화면까지, HTML·CSS·JavaScript와 React를 차례로 배웁니다.",
    preparation: [
      "코딩 경험이 없어도 HTML 과목부터 시작할 수 있어요. 파일과 폴더를 만들고 저장하는 방법부터 익히세요.",
      "코드 편집기와 브라우저를 준비하세요. HTML·CSS·JavaScript 기초는 브라우저에서 직접 확인합니다.",
      "React 단계에서는 Node.js와 npm을 준비하세요. 콘솔과 Network 도구로 화면 변화와 요청을 관찰하세요.",
    ],
    courses: [
      course(
        "html",
        "웹과 HTML 기초",
        "화면을 이루는 문서 구조와 의미 있는 태그를 배워요.",
        [
          [
            "브라우저와 첫 HTML",
            "HTML은 문서 구조, CSS는 표현, JavaScript는 동작을 담당합니다. 브라우저는 HTML을 해석해 DOM이라는 문서 트리를 만듭니다. 파일 확장자를 .html로 저장하고 브라우저에서 열어보세요.",
            "index.html에 제목과 소개 문단을 작성하세요. 제목을 바꾸고 새로고침해 저장한 내용이 반영되는지 확인하세요.",
            '<!doctype html>\n<html lang="ko">\n<head><meta charset="utf-8"><title>첫 페이지</title></head>\n<body><h1>안녕하세요</h1><p>나의 첫 웹 페이지입니다.</p></body>\n</html>',
            "탭에 ‘첫 페이지’, 본문에 제목과 소개가 표시됩니다.",
          ],
          [
            "시맨틱 구조·링크·이미지",
            "header·nav·main·footer는 영역의 의미를 전달합니다. h1~h6는 제목 계층이며 크기만 보고 고르지 않습니다. 링크는 이동, 버튼은 동작에 사용합니다. 이미지의 alt는 이미지의 목적을 텍스트로 전달합니다.",
            "소개 페이지를 header·nav·main·footer로 나누세요. 본문으로 가는 링크와 적절한 대체 텍스트를 가진 이미지를 추가하세요.",
            '<nav><a href="#intro">소개로 이동</a></nav>\n<main id="intro"><h1>내 소개</h1><p>웹을 배우고 있어요.</p></main>',
            "링크를 선택하면 소개 영역으로 이동합니다.",
          ],
          [
            "폼과 접근성의 시작",
            "label은 입력 항목의 이름을 전달하고 for와 input의 id로 연결합니다. placeholder는 label을 대신할 수 없습니다. required와 입력 타입은 기본 검증을 돕습니다. 키보드만으로도 입력과 제출을 할 수 있어야 합니다.",
            "이메일 입력과 제출 버튼이 있는 폼을 만드세요. 빈 값과 잘못된 이메일을 확인하고 Tab으로 이동하세요.",
            '<form>\n  <label for="email">이메일</label>\n  <input id="email" name="email" type="email" required>\n  <button type="submit">신청</button>\n</form>',
            "이메일 이름이 전달되고 빈 값 제출은 기본 검증에서 막힙니다.",
          ],
        ],
      ),
      course(
        "css",
        "CSS와 반응형 화면",
        "크기와 배치를 이해하고 작은 화면에서도 읽기 쉽게 만들어요.",
        [
          [
            "선택자와 박스 모델",
            "선택자는 스타일을 적용할 요소를 고릅니다. 요소의 크기는 내용·padding·border·margin과 관련됩니다. box-sizing: border-box는 지정한 너비에 padding과 border를 포함합니다. 같은 속성의 충돌은 우선순위와 선언 순서로 결정됩니다.",
            "너비 240px 카드에 padding과 테두리를 넣고 개발자 도구에서 실제 너비를 확인하세요.",
            ".card {\n  box-sizing: border-box;\n  width: 240px;\n  padding: 16px;\n  border: 1px solid #2563eb;\n}",
            "카드의 테두리까지 너비가 240px입니다.",
          ],
          [
            "Flex와 Grid 배치",
            "Flex는 한 방향의 정렬과 간격 조절에, Grid는 행과 열의 배치에 적합합니다. gap으로 항목 간 간격을 두세요. 내용이 길어질 때도 겹치거나 잘리지 않도록 최소 너비와 줄바꿈을 확인합니다.",
            "메뉴는 Flex, 카드 목록은 Grid로 배치하세요. 카드 제목을 길게 바꾸어 넘침을 확인하세요.",
            ".cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));\n  gap: 16px;\n}",
            "가용 너비에 맞춰 카드 열 수가 달라집니다.",
          ],
          [
            "미디어 쿼리와 초점 표시",
            "반응형 화면은 고정된 기기 이름보다 실제 내용이 필요한 공간을 기준으로 조절합니다. 미디어 쿼리로 화면 너비에 따라 배치를 바꾸고 :focus-visible로 키보드 초점을 보여주세요. 색만으로 상태를 전달하지 마세요.",
            "390px와 1024px에서 카드를 확인하세요. 모바일은 한 열, 넓은 화면은 두 열로 만들고 키보드 초점을 확인하세요.",
            ".layout { display: grid; gap: 16px; }\n@media (min-width: 700px) {\n  .layout { grid-template-columns: 1fr 1fr; }\n}\na:focus-visible { outline: 3px solid #2563eb; }",
            "작은 화면은 한 열이며 키보드로 링크에 초점을 맞출 수 있습니다.",
          ],
        ],
      ),
      course(
        "javascript",
        "JavaScript와 화면 동작",
        "데이터를 다루고 이벤트에 따라 화면을 바꾸어요.",
        [
          [
            "값·변수·함수",
            "const는 재할당하지 않는 변수, let은 재할당하는 변수에 사용합니다. 함수는 입력값으로 작업하고 결과를 반환합니다. ===는 타입 변환 없이 비교하므로 숫자 1과 문자열 '1'은 다릅니다.",
            "가격과 수량을 받아 합계를 반환하는 함수를 만드세요. 수량 0과 음수 입력의 처리 규칙도 정하세요.",
            'function total(price, quantity) {\n  if (quantity < 0) throw new Error("수량 오류");\n  return price * quantity;\n}\nconsole.log(total(1000, 3));',
            "3000",
          ],
          [
            "배열·객체·불변 갱신",
            "배열은 순서 있는 목록이고 객체는 이름 있는 속성의 묶음입니다. map은 변환, filter는 조건에 맞는 항목 선택에 사용합니다. 기존 데이터를 복사해 변경하면 이전 상태와 비교하기 쉽습니다.",
            "할 일 배열에서 완료하지 않은 항목의 제목만 추출하세요. 처리 후 원본이 그대로인지 확인하세요.",
            'const tasks = [{title:"복습", done:false}, {title:"읽기", done:true}];\nconsole.log(tasks.filter(task => !task.done).map(task => task.title));',
            '["복습"]',
          ],
          [
            "DOM과 이벤트",
            "querySelector로 요소를 찾고 addEventListener로 동작을 연결합니다. 폼의 기본 제출을 JavaScript로 처리할 때는 preventDefault를 사용합니다. 사용자 입력은 textContent로 출력해 HTML 코드로 해석되지 않게 하세요.",
            "입력한 할 일을 목록에 추가하세요. 공백은 거부하고 <b>안녕</b>을 넣었을 때 문자 그대로 표시되는지 확인하세요.",
            'const item = document.createElement("li");\nitem.textContent = "<b>안녕</b>";\ndocument.querySelector("ul").append(item);',
            "굵은 태그가 실행되지 않고 <b>안녕</b>이 문자로 보입니다.",
          ],
        ],
      ),
      course(
        "react",
        "TypeScript와 React 기초",
        "컴포넌트·상태·타입으로 화면을 나누어 만들어요.",
        [
          [
            "TypeScript의 타입",
            "TypeScript는 JavaScript 값에 타입을 붙여 실행 전 실수를 찾도록 돕습니다. interface나 type으로 데이터의 형태를 정의하세요. 타입 선언만으로 서버의 실제 응답이 검증되지는 않으므로 외부 데이터는 실행 중에도 확인해야 합니다.",
            "Task 타입을 정의하고 completed에 문자열을 대입해 컴파일 오류를 확인한 뒤 올바른 값으로 고치세요.",
            'type Task = { id: number; title: string; completed: boolean };\nconst task: Task = { id: 1, title: "복습", completed: false };',
            "completed에는 true 또는 false만 대입할 수 있습니다.",
          ],
          [
            "컴포넌트와 props",
            "컴포넌트는 UI를 반환하는 함수입니다. props는 부모에서 받은 입력이며 직접 수정하지 않습니다. JSX의 중괄호로 값을 넣고 목록에는 항목을 안정적으로 식별하는 key를 사용합니다.",
            "제목과 완료 여부를 props로 받는 TaskItem을 만드세요. 서로 다른 데이터를 전달해 같은 컴포넌트를 재사용하세요.",
            'function TaskItem({ title }: { title: string }) {\n  return <li>{title}</li>;\n}\n// <TaskItem title="React 복습" />',
            "하나의 컴포넌트로 여러 할 일을 표시합니다.",
          ],
          [
            "상태와 제어 입력",
            "useState는 화면에 영향을 주는 값을 보관합니다. 변경 함수를 호출하면 React가 화면을 갱신합니다. 이전 값에 의존하면 함수형 갱신을 사용하세요. 입력의 value와 onChange를 상태에 연결하면 제어 입력이 됩니다.",
            "할 일 입력과 추가 버튼을 구현하세요. 공백 입력을 막고 추가 뒤 입력을 비우며 기존 배열을 직접 수정하지 마세요.",
            "const [count, setCount] = useState(0);\n<button onClick={() => setCount(value => value + 1)}>\n  {count}\n</button>",
            "클릭할 때마다 숫자가 1씩 증가합니다.",
          ],
        ],
      ),
      course(
        "integration",
        "API 연결과 화면 검증",
        "서버와 통신하고 오류·로딩·모바일 동작을 확인해요.",
        [
          [
            "비동기와 fetch",
            "네트워크 응답은 즉시 도착하지 않습니다. async와 await로 비동기 결과를 기다립니다. fetch는 404나 500에서도 응답을 반환하므로 response.ok를 확인해야 합니다. JSON 변환 실패와 연결 실패도 처리하세요.",
            "할 일 목록을 요청하고 HTTP 오류·네트워크 오류 메시지를 구분해 표시하세요. 실패 후 재시도 버튼도 만드세요.",
            'const response = await fetch("/api/tasks");\nif (!response.ok) throw new Error(`요청 실패: ${response.status}`);\nconst tasks = await response.json();',
            "성공 시 목록을 읽고 HTTP 실패 시 오류 처리로 이동합니다.",
          ],
          [
            "Effect와 요청 수명",
            "Effect는 네트워크 같은 외부 시스템과 컴포넌트를 연결합니다. 의존성이 바뀌거나 화면이 사라질 때 정리 함수를 실행합니다. 이전 요청을 취소해 늦게 도착한 응답이 새 화면을 덮지 않게 하세요.",
            "검색어가 바뀌면 이전 요청을 취소하세요. 빠르게 검색어를 두 번 바꾸고 마지막 검색 결과만 남는지 확인하세요.",
            "useEffect(() => {\n  const controller = new AbortController();\n  // 요청에 controller.signal을 전달합니다.\n  // 취소 오류는 사용자 오류로 표시하지 않습니다.\n  return () => controller.abort();\n}, [query]);",
            "검색어 변경과 화면 이탈 시 이전 요청을 정리합니다.",
          ],
          [
            "통합 실습과 사용자 관점 테스트",
            "완성된 화면은 로딩·성공·빈 결과·오류를 모두 표현해야 합니다. 테스트는 내부 구현보다 사용자가 입력하고 보는 결과를 확인하세요. 브라우저 저장소는 동기화된 계정 저장소가 아니므로 저장 범위를 안내해야 합니다.",
            "할 일 앱을 완성하고 추가·완료·필터·재시도를 확인하세요. 390px 화면과 키보드 조작을 점검하고 새로고침 뒤 저장 규칙을 설명하세요.",
            "시나리오: 빈 목록 → 항목 추가 → 완료 → 미완료 필터 → 빈 결과\n실패 시나리오: 서버 중단 → 오류 안내 → 서버 복구 → 재시도",
            "정상 흐름과 실패 복구가 모두 동작하고 가로 넘침 없이 조작할 수 있습니다.",
          ],
        ],
      ),
    ],
  },
};
