/**
 * 역할: 문제 목록·검색·필터·페이지·북마크 버튼을 구성한다.
 * 수정 위치: 검색 조건은 filtered, 목록 UI는 table JSX, 페이지 크기를 바꾸면 slice와 페이지 수 계산을 함께 맞춘다.
 * 연결 흐름: listProblems → 목록 필터 → 8개 단위 표시. 북마크는 AppState를 통해 저장한다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Empty, PageHeading } from "../components/ui";
import { useAppState } from "../services/AppState";
import { languages, subjects, listProblems } from "../services/data";
import type { Problem } from "../types";
export default function Problems() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState<Problem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [type, setType] = useState("");
  const lang = languages.includes(params.get("language") ?? "")
    ? params.get("language")!
    : "";
  // 학습 화면의 언어를 이어받고 뒤로 가기에서도 필터를 복원한다.
  const setLang = (value: string) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set("language", value); else next.delete("language");
      return next;
    });
  const subject = params.get("subject") ?? "";
  const setSubject = (value: string) => setParams((previous) => {
    const next = new URLSearchParams(previous);
    if (value) next.set("subject", value); else next.delete("subject");
    return next;
  });
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { state, bookmark: saveBookmark, solved } = useAppState();
  const bookmarks = state.bookmarks;
  const [saveError, setSaveError] = useState("");
  useEffect(() => {
    // 페이지 이동/재시도 중 이전 요청을 취소해 늦은 응답이 현재 목록을 덮어쓰지 않도록 한다.
    const abort = new AbortController();
    setLoading(true);
    setError("");
    listProblems(abort.signal)
      .then(setData)
      .catch((e) => {
        if (!abort.signal.aborted)
          setError(
            e instanceof Error ? e.message : "문제를 불러오지 못했습니다.",
          );
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    // 아래 JSX: 소개 → 검색/필터 → 목록/오류/빈 상태 → 페이지 번호.
    // 페이지 크기 8을 바꾸려면 slice 범위와 Math.ceil 계산을 모두 바꿔야 한다.
    return () => abort.abort();
  }, [retry]);
  useEffect(() => {
    setPage(1);
  }, [query, level, type, lang, subject, status]);
  // 검색어와 난이도·유형·언어·해결/북마크 조건을 모두 만족하는 문제만 남긴다.
  const filtered = useMemo(
    () =>
      data.filter(
        (p) =>
          `${p.title} ${p.id} ${p.tag}`.includes(query) &&
          (!level || p.difficulty === level) &&
          (!type || p.type === type) &&
          (!subject || p.subject === subject) &&
          (!lang || p.languages.includes(lang)) &&
          (!status ||
            (status === "solved"
              ? solved.has(p.id)
              : status === "unsolved"
                ? !solved.has(p.id)
                : bookmarks.includes(p.id))),
      ),
    [data, query, level, type, lang, subject, status, bookmarks, solved],
  );
  // 북마크 데이터는 공통 상태에 저장하므로 이 화면과 오답노트가 같은 목록을 보게 된다.
  async function bookmark(id: number) {
    setSaveError("");
    try {
      await saveBookmark(id, !bookmarks.includes(id));
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "저장 실패");
    }
  }
  return (
    <div className="page">
      {saveError && (
        <p role="alert" className="error-text">
          {saveError}
        </p>
      )}
      <PageHeading
        eyebrow="PRACTICE MAKES PROGRESS"
        title="오늘의 도전, 내일의 실력"
        description="나에게 맞는 문제를 찾고, 한 단계씩 성장해 보세요."
      />
      <div className="problem-banner">
        <span className="stat-icon blue">
          <SlidersHorizontal />
        </span>
        <div>
          <strong>정답보다 중요한 건, 끝까지 생각하는 과정.</strong>
          <p>입문부터 고급까지, 나만의 속도로 도전하세요.</p>
        </div>
        <Link to="/exams" className="text-link">
          실전처럼 연습하기 <ArrowRight size={16} />
        </Link>
      </div>
      <section
        className="panel learning-summary"
        aria-label="코딩테스트 학습 순서"
      >
        <h2>{lang || "언어를 선택하고"} 단계별로 도전하세요</h2>
        <p>
          입출력과 배열 → 자료구조 → 탐색과 최적화 → 복합 문제 순서로
          연습하세요. 단계 선택 시 난이도 필터를 적용합니다.
        </p>
        <div className="learning-links">
          {["입문", "초급", "중급", "고급"].map((difficulty, index) => (
            <button
              key={difficulty}
              className={`button ${level === difficulty ? "primary" : "secondary"}`}
              aria-pressed={level === difficulty}
              onClick={() => {
                setLevel(difficulty);
                setQuery("");
                setType("");
                setStatus("");
              }}
            >
              {index + 1}. {difficulty} ·{" "}
              {
                data.filter(
                  (problem) =>
                    problem.difficulty === difficulty &&
                    (!lang || problem.languages.includes(lang)) &&
                    (!subject || problem.subject === subject),
                ).length
              }
              문제
            </button>
          ))}
          <Link
            className="text-link"
            to={`/languages${lang ? `?language=${encodeURIComponent(lang)}` : ""}`}
          >
            언어 기초부터 복습하기 →
          </Link>
        </div>
        <p className="muted small">
          실제 정답은 격리된 채점 환경의 결과로만 집계합니다. 수동 실습 언어는
          난이도별 문제가 없는 단계도 있습니다.
        </p>
      </section>
      <div className="panel filters">
        <label className="search-input">
          <Search size={18} />
          <input
            aria-label="문제 검색"
            placeholder="문제 제목, 번호, 알고리즘 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="filter-row">
          <select aria-label="교과목" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="">모든 교과목</option>
            {subjects.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select
            aria-label="난이도"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="">모든 난이도</option>
            {["입문", "초급", "중급", "고급"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <select
            aria-label="문제 유형"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">모든 유형</option>
            {["알고리즘", "웹 개발", "데이터베이스", "임베디드"].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <select
            aria-label="지원 언어"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
          >
            <option value="">모든 언어</option>
            {languages.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <select
            aria-label="풀이 상태"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">모든 상태</option>
            <option value="solved">해결한 문제</option>
            <option value="unsolved">미해결 문제</option>
            <option value="bookmarked">북마크</option>
          </select>
          <button
            className="text-button push"
            onClick={() => {
              setQuery("");
              setLevel("");
              setType("");
              setParams({});
              setStatus("");
            }}
          >
            필터 초기화
          </button>
        </div>
      </div>
      <div className="section-title results-count">
        <span>
          전체 <strong>{filtered.length}</strong>문제
        </span>
        <span className="muted small">과목별 연습 · 번호순</span>
      </div>
      {loading ? (
        <div className="empty" role="status">
          문제를 불러오고 있습니다…
        </div>
      ) : error ? (
        <div className="empty" role="alert">
          <p>{error}</p>
          <button
            className="button primary"
            onClick={() => setRetry(retry + 1)}
          >
            다시 시도
          </button>
        </div>
      ) : (
        <>
          <div className="table-wrap panel">
            <table>
              <thead>
                <tr>
                  <th>상태</th>
                  <th>번호</th>
                  <th>문제 제목</th>
                  <th>난이도</th>
                  <th>유형</th>
                  <th>정답률</th>
                  <th>지원 언어</th>
                  <th>
                    <Bookmark size={15} />
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice((page - 1) * 8, page * 8).map((p) => (
                  <tr key={p.id}>
                    <td>
                      {solved.has(p.id) ? (
                        <CheckCircle2 size={18} className="success" />
                      ) : (
                        <span className="unsolved">—</span>
                      )}
                    </td>
                    <td className="muted">{p.id}</td>
                    <td>
                      <Link
                        className="problem-title"
                        to={`/problems/${p.id}${lang ? `?language=${encodeURIComponent(lang)}` : ""}`}
                      >
                        {p.title}
                        <span>{p.tag}{p.execution === "MANUAL" ? " · 수동 검증 실습" : ""}</span>
                      </Link>
                    </td>
                    <td>
                      <span className={`badge difficulty-${p.difficulty}`}>
                        {p.difficulty}
                      </span>
                    </td>
                    <td>{p.type}</td>
                    <td>{p.rate}%</td>
                    <td className="muted small">
                      {p.languages.slice(0, 2).join(", ")}
                      {p.languages.length > 2 && ` +${p.languages.length - 2}`}
                    </td>
                    <td>
                      <button
                        className={`icon-btn ${bookmarks.includes(p.id) ? "bookmarked" : ""}`}
                        aria-label={`${p.title} 북마크`}
                        aria-pressed={bookmarks.includes(p.id)}
                        onClick={() => bookmark(p.id)}
                      >
                        <Bookmark
                          size={17}
                          fill={
                            bookmarks.includes(p.id) ? "currentColor" : "none"
                          }
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <Empty text="조건에 맞는 문제가 없습니다. 필터를 변경해 보세요." />
            )}
          </div>
          <div className="pagination">
            <button
              className="icon-btn"
              disabled={page <= 1}
              aria-label="이전 페이지"
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft size={17} />
            </button>
            {Array.from({ length: Math.ceil(filtered.length / 8) }, (_, i) => (
              <button
                aria-current={page === i + 1 ? "page" : undefined}
                className={page === i + 1 ? "selected" : ""}
                key={i}
                onClick={() => setPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button
              className="icon-btn"
              disabled={page >= Math.ceil(filtered.length / 8)}
              aria-label="다음 페이지"
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
