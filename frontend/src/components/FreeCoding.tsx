/**
 * 역할: 11개 언어를 선택하는 자유 코딩 화면을 홈과 연습실에서 공유한다.
 * 수정 위치: 언어별 코드는 practicePrograms, 실행 편집기는 PracticeEditor/WebPlayground에서 수정한다.
 * 연결 흐름: 언어 선택 → 언어별 저장 키 → 실제 실행 또는 외부 실행 안내.
 */
import { useEffect, useState } from "react";
import { useAppState } from "../services/AppState";
import { programs } from "../services/practicePrograms";
import PracticeEditor from "./PracticeEditor";
import WebPlayground from "./WebPlayground";
import { getJson, serverMode } from "../api/client";
interface Props {
  requestedLanguage: string;
  onLanguage: (language: string) => void;
}
export default function FreeCoding({ requestedLanguage, onLanguage }: Props) {
  const program =
    programs.find((item) => item.language === requestedLanguage) ?? programs[0];
  const { scope, user } = useAppState();
  const [native, setNative] = useState<{
    configured: boolean;
    languages: string[];
  } | null>(null);
  const [connectionError, setConnectionError] = useState("");
  const [connectionRevision, setConnectionRevision] = useState(0);
  // 서버 복구 알림으로 지원 상태를 다시 읽는다. 편집기를 remount하지 않아 작성 내용은 유지한다.
  useEffect(() => {
    const recover = () => setConnectionRevision((value) => value + 1);
    window.addEventListener("campuscode:server-recovered", recover);
    return () =>
      window.removeEventListener("campuscode:server-recovered", recover);
  }, []);
  const executionBlocked =
    program.runtime !== "native"
      ? ""
      : !user
        ? "컴파일 실행은 로그인 후 이용할 수 있어요."
        : connectionError ||
          (!native
            ? "컴파일 서버 상태를 확인하고 있어요."
            : !native.configured
              ? "컴파일 서버가 준비되지 않았어요. 작성한 코드는 저장할 수 있어요."
              : !native.languages.includes(program.language)
                ? "현재 서버에서 지원하지 않는 언어예요."
                : "");
  useEffect(() => {
    if (program.runtime !== "native") return;
    setNative(null);
    setConnectionError("");
    if (!serverMode) {
      setConnectionError(
        "체험 모드에서는 컴파일 서버를 사용할 수 없어요. 서버 모드로 실행해 주세요.",
      );
      return;
    }
    const abort = new AbortController();
    getJson<{ configured: boolean; languages: string[] }>(
      "/practice/capabilities",
      abort.signal,
    )
      .then(setNative)
      .catch((error) => {
        if (!abort.signal.aborted)
          setConnectionError(
            error instanceof Error ? error.message : "서버 연결 확인 실패",
          );
      });
    return () => abort.abort();
  }, [program.language, program.runtime, connectionRevision]);
  return (
    <section className="free-coding">
      <div className="panel practice-picker">
        <label>
          연습할 프로그램·언어
          <select
            aria-label="자유 코딩 언어"
            value={program.language}
            onChange={(event) => onLanguage(event.target.value)}
          >
            {programs.map((item) => (
              <option key={item.language}>{item.language}</option>
            ))}
          </select>
        </label>
        <span className="badge blue">{program.file}</span>
        <span>
          {program.runtime === "native"
            ? "격리 컴파일 서버"
            : program.runtime === "external"
              ? "작성·저장·다운로드"
              : "브라우저 실행"}
        </span>
      </div>
      {program.runtime === "native" && (
        <p role="status" className="practice-scope">
          {connectionError ||
            (native
              ? !native.configured
                ? "컴파일 서버가 아직 연결되지 않았어요. 코드 작성·저장은 가능하며 실제 실행에는 JUDGE0_URL 설정이 필요해요."
                : !native.languages.includes(program.language)
                  ? "현재 서버에 이 언어 매핑이 없어요."
                  : "컴파일 서버 주소가 설정됐어요. 실제 연결 상태는 실행 시 확인해요."
              : "컴파일 서버 설정을 확인하고 있어요.")}
          {!user ? " 컴파일 실행은 로그인 후 이용하세요." : ""}
          <button
            className="text-button"
            onClick={() => setConnectionRevision((value) => value + 1)}
          >
            컴파일 연결 다시 확인
          </button>
        </p>
      )}
      {program.language === "HTML/CSS" ? (
        <WebPlayground
          key={`${scope}:web`}
          scope={scope}
          html={program.source}
        />
      ) : (
        <PracticeEditor
          key={`${scope}:free:${program.language}`}
          scope={scope}
          free
          executionBlocked={executionBlocked}
          exercise={{
            id: `free:${program.language}`,
            subject: "자유 코딩",
            title: `${program.language} 자유 코딩`,
            language: program.language,
            source: program.source,
            stdin: "",
            expected: "",
            task: "기본 코드를 지우거나 수정해 나만의 프로그램을 만들어 보세요.",
            note: program.help,
          }}
        />
      )}
    </section>
  );
}
