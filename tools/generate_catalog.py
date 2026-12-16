# 역할: 공개 문제 명세·언어별 시작 코드와 비공개 평가 케이스를 생성한다.
# 수정 위치: rows는 알고리즘, base는 언어별 템플릿, specials는 수동 실습, edges는 비공개 경계 케이스다.
# 연결 흐름: 이 파일 실행 → shared/problems.json 및 backend private-cases.json 재생성
# 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.

"""공개 문제 명세를 생성한다. 정답 검증 케이스는 별도 백엔드 리소스에 저장한다."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
rows = [
 (1001,'두 수의 합','입문','배열','서로 다른 두 원소의 합이 목표값인 인덱스를 오름차순으로 출력하세요. 정답은 하나입니다.','첫 줄 N과 target, 둘째 줄 N개의 정수','0부터 시작하는 두 인덱스','2 ≤ N ≤ 10000, 각 정수의 절댓값 ≤ 10⁹',[('4 9\n2 7 11 15\n','0 1'),('3 6\n3 2 4\n','1 2')]),
 (1002,'올바른 괄호','초급','스택 · 큐','괄호 문자열의 모든 괄호가 올바르게 짝지어지는지 판별하세요.','공백 없는 괄호 문자열 한 줄','올바르면 YES, 아니면 NO','1 ≤ 문자열 길이 ≤ 100000, 문자는 ( 또는 )',[('(()())\n','YES'),('())(\n','NO')]),
 (1003,'가장 긴 증가하는 부분 수열','중급','동적 계획법','원래 순서를 유지하면서 원소가 엄격히 증가하는 부분 수열의 최대 길이를 구하세요.','첫 줄 N, 둘째 줄 N개의 정수','최장 증가 부분 수열의 길이','1 ≤ N ≤ 100000, 원소 절댓값 ≤ 10⁹',[('6\n10 20 10 30 20 50\n','4'),('4\n5 5 5 5\n','1')]),
 (1004,'미로 탐색','초급','BFS','좌상단에서 우하단으로 이동하는 최단 경로의 칸 수를 구하세요. 상하좌우로만 이동하고 1인 칸만 통과합니다. 시작 칸을 포함하며 도달 불가능하면 -1입니다.','첫 줄 N M, 다음 N줄은 0/1 문자열','최단 경로 칸 수 또는 -1','1 ≤ N,M ≤ 100, 시작과 끝은 1',[('3 3\n111\n001\n111\n','5'),('2 2\n10\n01\n','-1')]),
 (1005,'최단 경로 찾기','고급','그래프','양의 가중치가 있는 방향 그래프에서 시작 정점부터 각 정점까지 최단 거리를 구하세요.','첫 줄 V E S, 다음 E줄 u v w','1번부터 V번까지 각 거리를 공백으로 구분, 도달 불가능은 INF','1 ≤ V ≤ 20000, 0 ≤ E ≤ 100000, 1 ≤ w ≤ 1000',[('3 3 1\n1 2 2\n2 3 3\n1 3 9\n','0 2 5'),('3 1 1\n1 2 7\n','0 7 INF')]),
 (1009,'연결 리스트 구현','중급','자료구조','빈 리스트에 명령을 순서대로 적용하세요. push X는 끝에 추가, pop은 끝을 제거하고 출력하며 비어 있으면 -1을 출력합니다. size는 원소 수를 출력합니다.','첫 줄 Q, 다음 Q줄 명령','pop과 size 명령 결과를 한 줄씩 출력','1 ≤ Q ≤ 100000, 정수 절댓값 ≤ 10⁹',[('5\npush 3\npush 7\nsize\npop\npop\n','2\n7\n3'),('2\npop\nsize\n','-1\n0')]),
 (1010,'문자열 압축','초급','문자열','연속된 동일 문자를 문자와 개수로 압축하세요. 하나인 경우에도 1을 붙입니다.','영문 소문자 문자열 한 줄','압축한 문자열','1 ≤ 길이 ≤ 100000',[('aaabbc\n','a3b2c1'),('abc\n','a1b1c1')]),
 (1011,'배열의 평균값','입문','배열','N개 정수의 산술 평균을 소수점 아래 정확히 두 자리로 출력하세요.','첫 줄 N, 둘째 줄 N개의 정수','소수점 두 자리의 평균','1 ≤ N ≤ 100000, -1000 ≤ 원소 ≤ 1000, 소수 셋째 자리에서 반올림',[('4\n1 2 3 4\n','2.50'),('3\n-3 0 3\n','0.00')]),
 (1012,'스택으로 수식 계산','초급','스택 · 큐','후위 표기식을 계산하세요. 토큰은 정수 또는 +, -, *입니다. 연산 시 먼저 꺼낸 값이 오른쪽 피연산자입니다.','공백으로 구분한 후위 표기식 한 줄','계산 결과 정수','1 ≤ 토큰 수 ≤ 10000, 올바른 식, 모든 중간 결과는 32비트 정수 범위',[('3 4 + 2 *\n','14'),('8 3 -\n','5')]),
 (1013,'최소 비용 연결','고급','그래프','모든 정점을 연결하는 최소 신장 트리의 가중치 합을 구하세요. 연결할 수 없으면 -1을 출력하세요.','첫 줄 V E, 다음 E줄 u v w (무방향)','최소 비용 또는 -1','1 ≤ V ≤ 10000, 0 ≤ E ≤ 100000, 1 ≤ w ≤ 10000',[('3 3\n1 2 1\n2 3 2\n1 3 5\n','3'),('3 1\n1 2 1\n','-1')]),
 (1015,'중복 문자 제거','입문','문자열','처음 등장한 순서를 유지하며 중복 문자를 제거하세요.','영문 소문자 문자열 한 줄','중복 제거 문자열','1 ≤ 길이 ≤ 100000',[('banana\n','ban'),('aaaa\n','a')]),
 (1016,'이진 탐색','초급','이진 탐색','정렬된 배열에서 목표값이 처음 나타나는 0 기반 인덱스를 구하세요. 없으면 -1입니다.','첫 줄 N target, 둘째 줄 오름차순 정수 N개','첫 인덱스 또는 -1','1 ≤ N ≤ 100000, 원소와 target의 절댓값 ≤ 10⁹',[('5 3\n1 2 3 3 5\n','2'),('3 4\n1 2 3\n','-1')]),
]
langs=['Python','Java','C++','JavaScript','C','TypeScript','Kotlin']
base={
 'Python':'import sys\n\ndef main():\n    data = sys.stdin.read().split()\n    # 입력 형식에 맞게 파싱하고 정답을 출력하세요.\n    pass\n\nif __name__ == "__main__":\n    main()\n',
 'Java':'import java.io.*;\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));\n        // 표준 입력을 읽고 정답을 System.out으로 출력하세요.\n    }\n}\n',
 'C++':'#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    // 표준 입력을 읽고 정답을 출력하세요.\n    return 0;\n}\n',
 'C':'#include <stdio.h>\nint main(void) {\n    /* scanf로 입력을 읽고 printf로 정답을 출력하세요. */\n    return 0;\n}\n',
 'JavaScript':"const fs = require('fs');\nconst input = fs.readFileSync(0, 'utf8').trim();\n// 입력을 파싱하고 console.log로 정답을 출력하세요.\n",
 'TypeScript':"declare function require(name: string): {readFileSync(fd: number, encoding: string): string};\nconst input: string = require('fs').readFileSync(0, 'utf8').trim();\n// 입력을 파싱하고 console.log로 정답을 출력하세요.\n",
 'Kotlin':'fun main() {\n    val input = generateSequence(::readLine).joinToString("\\n")\n    // 입력을 파싱하고 println으로 정답을 출력하세요.\n}\n'
}
catalog=[]; private={}
for ident,title,level,tag,statement,inp,out,limits,examples in rows:
 starters={lang:f'{"#" if lang=="Python" else "//"} {title} · {inp}\n'+code for lang,code in base.items()}
 catalog.append(dict(id=ident,title=title,difficulty=level,type='알고리즘',tag=tag,rate=0,languages=langs,solved=False,statement=statement,inputFormat=inp,outputFormat=out,constraints=[limits,'시간 제한 2초 · 메모리 제한 256MB'],examples=[dict(input=a,output=b) for a,b in examples],contract='전체 프로그램을 제출합니다. 표준 입력(stdin)을 읽고 표준 출력(stdout)에 답만 출력합니다. Java 클래스명은 Main입니다. 마지막 줄바꿈 및 줄 끝 공백만 무시합니다.',starters=starters,execution='STDIO'))
 private[str(ident)]=[dict(input=a,output=b) for a,b in examples]
specials=[(1006,'학생 성적 조회','데이터베이스','SQL','students(id INT, name VARCHAR(30), score INT) 테이블에서 80점 이상인 학생의 name과 score를 score 내림차순, 동점이면 id 오름차순으로 조회하세요.','students: (1,민수,90), (2,지수,75), (3,영희,90)','민수 90\n영희 90','SELECT name, score\nFROM students\n-- WHERE 및 ORDER BY를 완성하세요.\n;'),(1007,'반응형 프로필 카드','웹 개발','HTML/CSS','main 안에 이름 h1, 소개 p, 연락 링크 a를 가진 카드를 작성하세요. 600px 미만에서는 한 열, 이상에서는 사진·소개 두 열로 배치하세요.','뷰포트 390px 및 1024px','가로 넘침 없음, 키보드로 링크 접근 가능','<main class="profile-card">\n  <h1>나의 이름</h1>\n  <p>나를 소개합니다.</p>\n  <a href="mailto:hello@example.invalid">연락하기</a>\n</main>\n<style>\n/* 반응형 레이아웃을 작성하세요. */\n</style>'),(1008,'온도 센서 데이터 읽기','임베디드','Arduino','A0의 센서 값을 1초마다 읽고 value * 5.0 / 1023.0 전압을 소수 둘째 자리까지 시리얼에 출력하세요. 시리얼 속도는 9600입니다.','아날로그 입력: 0, 512, 1023','0.00\n2.50\n5.00','void setup() {\n  Serial.begin(9600);\n}\nvoid loop() {\n  // analogRead(A0), 변환, Serial.println, delay를 작성하세요.\n}'),(1014,'게시글 목록 만들기','웹 개발','JavaScript','posts 배열을 제목 오름차순으로 정렬한 뒤 ul에 표시하세요. 사용자 제목은 textContent로 삽입하고 빈 배열이면 게시글이 없습니다를 표시하세요.','[{title: "자료구조"}, {title: "알고리즘"}]','알고리즘\n자료구조','function renderPosts(posts, container) {\n  // DOM API를 사용하세요. 사용자 텍스트를 innerHTML에 넣지 마세요.\n}\n')]
for ident,title,typ,lang,statement,inp,out,starter in specials:
 catalog.append(dict(id=ident,title=title,difficulty='초급',type=typ,tag=typ,rate=0,languages=[lang],solved=False,statement=statement,inputFormat=inp,outputFormat=out,constraints=['학습용 실습 · 자동 채점 대상 아님','SQL/웹/임베디드는 별도 평가 환경이 필요합니다.'],examples=[dict(input=inp,output=out)],contract='실습 결과를 예제와 수동 비교하세요. 현재 Judge0 자동 채점 대상이 아닙니다.',starters={lang:starter},execution='MANUAL'))
from expand_subjects import extend
catalog = extend(catalog)
catalog.sort(key=lambda p:p['id'])
edges={1001:('2 0\n-1 1\n','0 1'),1002:(')(\n','NO'),1003:('5\n5 4 3 2 1\n','1'),1004:('1 1\n1\n','1'),1005:('1 0 1\n','0'),1009:('4\npush -3\npop\npop\nsize\n','-3\n-1\n0'),1010:('z\n','z1'),1011:('1\n-17\n','-17.00'),1012:('-3 2 * 1 +\n','-5'),1013:('1 0\n','0'),1015:('zyxzyx\n','zyx'),1016:('4 2\n2 2 2 2\n','0')}
for ident,(inp,out) in edges.items():private[str(ident)].append(dict(input=inp,output=out))
(root/'shared').mkdir(exist_ok=True)
(root/'shared/problems.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
(root/'backend/src/main/resources/private-cases.json').write_text(json.dumps(private,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
