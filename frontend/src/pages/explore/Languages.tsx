/**
 * 역할: 언어 탭·학습 단계 선택·예제·추천 과정을 구성한다.
 * 수정 위치: 단계별 UI·개념 예시는 여기, 언어 목록과 추천 데이터는 services/data.ts에서 수정한다.
 * 연결 흐름: URL language 파라미터 → 선택 언어 → 학습 미리보기. 전체 강의는 아직 미연동이다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CourseCards, PageHeading, SectionTitle } from "../../components/ui";
import { languages } from "../../services/data";
import type { Role } from "../../types";

import { exploreMeta } from "./metadata";
export default function Languages(_props: { role: Role }) {
  const page = "languages";
  const [params] = useSearchParams();
  const [selected, setSelected] = useState(params.get("language") ?? "Python");
  const [week, setWeek] = useState(1);
  useEffect(() => {
    const l = params.get("language");
    if (l && languages.includes(l)) setSelected(l);
  }, [params]);
  const [eyebrow, title, description] = exploreMeta[page];
  return (
    <div className="page">
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <>
        <div className="tabs wrap">
          {languages.map((l) => (
            <button
              key={l}
              className={selected === l ? "selected" : ""}
              onClick={() => setSelected(l)}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="panel section">
          <div className="section-title">
            <h2>{selected} 학습 로드맵</h2>
            <span className="badge blue">과정 미리보기</span>
          </div>
          <p className="muted">
            입문 → 초급 → 중급 → 고급으로 이어지는 학습 경로
          </p>
          <div className="roadmap">
            {[
              "프로그래밍 시작하기",
              "변수와 자료형",
              "조건문과 반복문",
              "함수와 모듈",
            ].map((l, i) => (
              <button
                key={l}
                className={week === i + 1 ? "selected" : ""}
                onClick={() => setWeek(i + 1)}
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                <strong>{l}</strong>
                <small>{i === 0 ? "입문" : "초급"} · 개념 + 실습</small>
              </button>
            ))}
          </div>
          <div className="lesson-preview">
            <span className="badge neutral">STEP {week}</span>
            <h3>
              {
                [
                  "프로그래밍 시작하기",
                  "변수와 자료형",
                  "조건문과 반복문",
                  "함수와 모듈",
                ][week - 1]
              }
            </h3>
            <p>
              개념을 읽고, 작은 예제를 수정하며 결과를 예측해 보세요. 전체 수업
              콘텐츠는 준비 중입니다.
            </p>
            <pre>
              {selected === "Python"
                ? 'message = "Hello, CodeAxis!"\nprint(message)'
                : selected === "SQL"
                  ? "SELECT 'Hello, CodeAxis!';"
                  : "// 언어별 강의 예제는 후속 단계에서 제공됩니다."}
            </pre>
            <Link className="text-link" to="/problems/1001">
              연습 문제 풀기 <ArrowRight size={15} />
            </Link>
          </div>
        </div>
        <SectionTitle title="추천 학습 과정" />
        <CourseCards />
      </>
    </div>
  );
}
