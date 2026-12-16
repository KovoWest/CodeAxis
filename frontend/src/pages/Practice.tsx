/**
 * 역할: 과목별 예제와 언어별 자유 코딩 모드를 전환한다.
 * 수정 위치: 과목·예제 선택과 실행 범위 안내는 여기에서 수정한다.
 * 연결 흐름: 연습실 URL → 예제 편집기 또는 FreeCoding
 */
import PracticeEditor from "../components/PracticeEditor";
import { Link, useSearchParams } from "react-router-dom";
import { PageHeading } from "../components/ui";
import { useAppState } from "../services/AppState";
import {
  practiceExercises,
  practiceSubjects,
} from "../services/practiceExercises";
import FreeCoding from "../components/FreeCoding";

export default function Practice() {
  const [params, setParams] = useSearchParams();
  const selected =
    practiceExercises.find((item) => item.id === params.get("exercise")) ??
    practiceExercises[0];
  const { scope } = useAppState();
  const free = params.get("mode") === "free";
  return (
    <div className="page practice-page">
      <PageHeading
        eyebrow="직접 바꾸고, 실행하고, 확인해요"
        title="코딩 연습실"
        description="예제를 먼저 실행해 보고 숫자나 코드를 바꿔보세요. 출력 결과와 오류를 바로 확인할 수 있어요."
      />
      <div className="learning-links practice-modes">
        <Link
          className={`button ${free ? "secondary" : "primary"}`}
          to="/practice"
          aria-current={!free ? "page" : undefined}
        >
          과목별 예제 연습
        </Link>
        <Link
          className={`button ${free ? "primary" : "secondary"}`}
          to="/practice?mode=free"
          aria-current={free ? "page" : undefined}
        >
          언어별 자유 코딩
        </Link>
      </div>
      {free ? (
        <FreeCoding
          requestedLanguage={params.get("language") ?? "Python"}
          onLanguage={(language) => setParams({ mode: "free", language })}
        />
      ) : (
        <>
          <div className="panel practice-picker">
            <label>
              연습 과목
              <select
                aria-label="연습 과목"
                value={selected.subject}
                onChange={(event) => {
                  const exercise = practiceExercises.find(
                    (item) => item.subject === event.target.value,
                  )!;
                  setParams({ exercise: exercise.id });
                }}
              >
                {practiceSubjects.map((subject) => (
                  <option key={subject}>{subject}</option>
                ))}
              </select>
            </label>
            <label>
              연습 주제
              <select
                aria-label="연습 주제"
                value={selected.id}
                onChange={(event) =>
                  setParams({ exercise: event.target.value })
                }
              >
                {practiceExercises
                  .filter((item) => item.subject === selected.subject)
                  .map((item) => (
                    <option value={item.id} key={item.id}>
                      {item.title}
                    </option>
                  ))}
              </select>
            </label>
            <span className="badge blue">{selected.language} 실제 실행</span>
          </div>
          <PracticeEditor
            key={`${scope}:${selected.id}`}
            exercise={selected}
            scope={scope}
          />
        </>
      )}
      <details className="panel guided-details">
        <summary>실행 환경과 지원 범위</summary>
        <p>
          Python·JavaScript·TypeScript·SQLite는 브라우저의 별도 실행 공간에서
          실행하며 HTML/CSS는 미리보기로 표시해요. 브라우저 실행 코드는 앱
          서버에 보내지 않아요. 외부 네트워크와 파일·기기 접근을 사용하는 과제는
          지원하지 않아요.
        </p>
        <p>
          자유 코딩의 C·C++·Java·Kotlin은 로그인 후 연결된 격리 컴파일 서버에서
          실행해요. 연결되지 않았다면 코드 작성·저장·다운로드를 이용할 수
          있어요. JSP·Arduino는 별도 실행 환경이 필요해요. 웹페이지 모드에서는
          JavaScript의 기본 DOM 변경과 클릭·입력 이벤트를 확인할 수 있어요.
          React JSX·추가 Python 패키지 설치는 지원하지 않아요.
        </p>
        <p>
          실행 결과 비교는 현재 예시 출력과의 비교이며 전체 정답 채점이나 시험
          점수는 아니에요. 초안은 현재 계정 범위로 이 브라우저에 저장돼요.
        </p>
      </details>
    </div>
  );
}
