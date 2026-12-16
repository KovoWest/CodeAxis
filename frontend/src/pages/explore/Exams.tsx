/**
 * 역할: 모의시험 목록과 브라우저 타이머를 보여주는 데모다.
 * 수정 위치: 시험 구성·타이머 UI는 여기. 실제 시험 저장·만료·점수는 서버 API를 별도로 구현한다.
 * 연결 흐름: 응시 시작 → 로컬 마감 시각 기준 남은 시간 → 데모 종료. 실제 채점 점수가 아니다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { ArrowRight, Clock } from "lucide-react";
import { useEffect, useState } from "react";
import { PageHeading } from "../../components/ui";
import { problems } from "../../services/data";
import type { Role } from "../../types";

import { exploreMeta } from "./metadata";
import { Link } from "react-router-dom";
export default function Exams(_props: { role: Role }) {
  const page = "exams";
  const [activeExam, setActiveExam] = useState(false);
  const [remaining, setRemaining] = useState(3600);
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (!activeExam) return;
    const deadline = Date.now() + remaining * 1000;
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setActiveExam(false);
        setFinished(true);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [activeExam]);
  const [eyebrow, title, description] = exploreMeta[page];
  return (
    <div className="page">
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <section className="panel learning-summary"><h2>시간 제한 없이 먼저 연습해 볼까요?</h2><p>과목별 예제 코드를 바꾸고 실제 출력 결과를 확인할 수 있어요.</p><Link className="button primary" to="/practice">코딩 연습실 열기 →</Link></section>
      <>
        <div className="simulation-banner">
          모의시험은 타이머와 화면 전환을 확인하는 데모입니다. 시험 상태와
          점수는 서버에 저장되지 않습니다.
        </div>
        {activeExam ? (
          <section className="panel exam-active">
            <div className="section-title">
              <h2>캠퍼스 코딩 챌린지 · 데모 응시</h2>
              <strong className="timer">
                <Clock size={20} />
                {Math.floor(remaining / 60)}:
                {String(remaining % 60).padStart(2, "0")}
              </strong>
            </div>
            <p>
              다른 문제 화면을 새 탭으로 열면 이 화면에서 타이머가 계속
              작동합니다.
            </p>
            {problems.slice(0, 3).map((p) => (
              <a
                className="simple-row"
                target="_blank"
                rel="noreferrer"
                href={`/problems/${p.id}`}
                key={p.id}
              >
                {p.title}
                <span className="badge neutral">{p.difficulty}</span>
                <ArrowRight size={16} />
              </a>
            ))}
            <button
              className="button primary"
              onClick={() => {
                setActiveExam(false);
                setFinished(true);
              }}
            >
              데모 응시 종료
            </button>
          </section>
        ) : (
          <div className="course-grid section">
            {[
              "캠퍼스 코딩 챌린지",
              "자료구조 집중 테스트",
              "신입 개발자 실전 연습",
            ].map((e, i) => (
              <div className="panel exam-card" key={e}>
                <span className="badge blue">
                  {i === 0 ? "추천 시험" : "연습 시험"}
                </span>
                <h2>{e}</h2>
                <p className="muted">
                  {i === 0 ? "입문 · 초급" : "중급"} · 3문제 · 60분
                </p>
                <div className="exam-icon">
                  <Clock size={40} />
                </div>
                <button
                  className="button primary"
                  onClick={() => {
                    setActiveExam(true);
                    setRemaining(3600);
                    setFinished(false);
                  }}
                >
                  데모 응시하기 <ArrowRight size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
        {finished && (
          <div className="panel section" role="status">
            <h2>데모 응시가 종료되었습니다</h2>
            <p>점수: 제공하지 않음 · 실제 채점이 연결되지 않았습니다.</p>
            <p className="muted">
              이번 세션 소요 시간: {3600 - remaining}초 · 기록은 새로고침 시
              초기화됩니다.
            </p>
          </div>
        )}
      </>
    </div>
  );
}
