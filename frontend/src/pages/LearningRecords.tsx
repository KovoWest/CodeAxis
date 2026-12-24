/**
 * 역할: 학습 기록·오답 필터·제출 코드 상세·메모·북마크 목록을 보여준다.
 * 수정 위치: 목록·날짜 필터·메모 UI는 여기, 계정 데이터와 저장은 AppState, 원문 소유권 검사는 백엔드에서 수정한다.
 * 연결 흐름: 최근 제출 요약 → 펼치기 → 소유권 검증된 상세 코드 API
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getJson } from "../api/client";
import { Empty, PageHeading } from "../components/ui";
import { useAppState } from "../services/AppState";
import { problems, listProblems } from "../services/data";
import type { Submission } from "../types";
import { judgeStatus } from "../services/judge";
import {
  isWrongSubmission,
  unresolvedProblems,
} from "../services/learningRecords";
import { readLocal, writeLocal } from "../utils/storage";
export default function LearningRecords({
  notes = false,
}: {
  notes?: boolean;
}) {
  const { state, note, serverMode, user, scope } = useAppState();
  const navigate = useNavigate();
  const [catalog, setCatalog] = useState(problems);
  // 관리 화면에서 공개한 문제도 기록·오답노트에 제목과 언어 정보로 연결한다.
  useEffect(() => {
    if (!serverMode) return;
    const abort = new AbortController();
    listProblems(abort.signal)
      .then((value) => {
        if (!abort.signal.aborted) setCatalog(value);
      })
      .catch(() => {});
    return () => abort.abort();
  }, [serverMode]);
  // 조회 중 로그아웃/계정 전환이 발생하면 이전 원문 응답을 현재 계정에 넣지 않는다.
  const currentScope = useRef(scope);
  currentScope.current = scope;
  const [tab, setTab] = useState("전체");
  const [date, setDate] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [details, setDetails] = useState<Record<string, string>>({});
  const [detailErrors, setDetailErrors] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("");
  const [status, setStatus] = useState("");
  // 계정이 바뀌면 이전 계정의 코드·저장 전 메모·조회 오류를 화면 메모리에서도 비운다.
  useEffect(() => {
    setDetails({});
    setDetailErrors({});
    setDrafts({});
    setOpen(null);
    setMessage("");
  }, [scope]);
  const unresolved = unresolvedProblems(state.submissions);
  // 검색은 공개 문제 제목/번호를 사용하고, 실제 판정과 모의 제출은 독립적으로 필터링한다.
  const matches = (id: number) =>
    `${id} ${catalog.find((p) => p.id === id)?.title ?? ""}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
  // 오답노트는 저장 메모/북마크 문제, 학습 기록은 날짜·실제 오답 필터를 적용한 제출 목록을 쓴다.
  const rows = notes
    ? catalog.filter(
        (p) =>
          matches(p.id) &&
          (tab === "북마크"
            ? state.bookmarks.includes(p.id)
            : tab === "미해결"
              ? unresolved.has(p.id)
              : Boolean(state.notes[p.id]) ||
                state.bookmarks.includes(p.id) ||
                unresolved.has(p.id)),
      )
    : state.submissions.filter(
        (s) =>
          matches(s.problemId) &&
          (!language || s.language === language) &&
          (!status ||
            (status === "SIMULATED"
              ? s.simulated
              : !s.simulated && s.status === status)) &&
          (!date ||
            new Date(s.createdAt).toLocaleDateString("sv-SE") === date) &&
          (tab !== "오답" || isWrongSubmission(s)),
      );
  // 제출 코드 원문은 펼치기 버튼에서 별도 요청한다. 목록 전체에 코드 원문을 싣지 않아 응답 크기를 줄인다.
  return (
    <div className="page">
      <PageHeading
        eyebrow={notes ? "MY NOTEBOOK" : "LEARNING HISTORY"}
        title={
          notes
            ? "다시 생각하면, 더 깊이 이해돼요"
            : "지나온 길이 곧 실력입니다"
        }
        description="문제 풀이에서 저장한 메모와 최근 500개 제출 기록이 연결됩니다."
      />
      {serverMode && !user && (
        <p className="simulation-banner">
          게스트 학습 기록은 이 브라우저에 저장됩니다.{" "}
          <Link to="/auth">로그인</Link>하면 별도의 계정 기록을 확인할 수
          있습니다.
        </p>
      )}
      <div className="tabs">
        <label className="field-label">
          문제 검색
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="문제 번호 또는 제목"
          />
        </label>
        <button
          className={tab === "전체" ? "selected" : ""}
          onClick={() => setTab("전체")}
        >
          전체
        </button>
        <button
          className={tab === (notes ? "북마크" : "오답") ? "selected" : ""}
          onClick={() => setTab(notes ? "북마크" : "오답")}
        >
          {notes ? "북마크" : "실제 오답"}
        </button>
        {!notes && (
          <label className="date-filter">
            학습 날짜{" "}
            <input
              aria-label="학습 날짜"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        )}
        {notes ? (
          <button
            className={tab === "미해결" ? "selected" : ""}
            onClick={() => setTab("미해결")}
          >
            미해결 오답 ({unresolved.size})
          </button>
        ) : (
          <>
            <label className="field-label">
              제출 언어
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="">전체 언어</option>
                {[...new Set(state.submissions.map((s) => s.language))]
                  .sort()
                  .map((value) => (
                    <option key={value}>{value}</option>
                  ))}
              </select>
            </label>
            <label className="field-label">
              채점 결과
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="">전체 결과</option>
                {[
                  "ACCEPTED",
                  "WRONG_ANSWER",
                  "TIME_LIMIT",
                  "COMPILE_ERROR",
                  "RUNTIME_ERROR",
                  "QUEUED",
                  "RUNNING",
                  "FAILED",
                  "SIMULATED",
                ].map((value) => (
                  <option key={value} value={value}>
                    {judgeStatus(value)}
                  </option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      {message && <p role="status">{message}</p>}
      <div className="panel section">
        {rows.length === 0 && (
          <Empty
            text={
              notes
                ? "조건에 맞는 메모·북마크·미해결 오답이 없습니다."
                : "조건에 맞는 제출 기록이 없습니다. 검색과 필터를 확인해 주세요."
            }
          />
        )}{" "}
        {rows.map((row) => {
          const submission = "problemId" in row ? row : null;
          const id = submission ? submission.problemId : (row.id as number);
          const p = catalog.find((p) => p.id === id);
          const key = String(row.id);
          return (
            <article className="record" key={key}>
              <div className="simple-row">
                <Link to={`/problems/${id}`}>
                  <strong>{p?.title ?? id}</strong>
                </Link>
                {submission && (
                  <span
                    className={`badge ${submission.simulated ? "blue" : submission.status === "ACCEPTED" ? "green" : "orange"}`}
                  >
                    {submission.simulated
                      ? "모의 제출"
                      : judgeStatus(submission.status)}
                  </span>
                )}
                {unresolved.has(id) && (
                  <span className="badge orange">미해결 오답</span>
                )}
                <Link
                  className="text-button"
                  to={`/problems/${id}${submission ? `?language=${encodeURIComponent(submission.language)}` : ""}`}
                >
                  다시 풀기
                </Link>
                <span className="push muted small">
                  {submission
                    ? new Date(submission.createdAt).toLocaleString("ko-KR")
                    : state.bookmarks.includes(id)
                      ? "북마크"
                      : ""}
                </span>
                <button
                  className="text-button"
                  aria-expanded={open === key}
                  onClick={async () => {
                    setOpen(open === key ? null : key);
                    if (serverMode && user && submission && open !== key) {
                      setDetailErrors((s) => ({ ...s, [key]: "" }));
                      try {
                        const detail = await getJson<Submission>(
                          `/me/submissions/${key}`,
                        );
                        if (currentScope.current !== scope) return;
                        setDetails((s) => ({ ...s, [key]: detail.source }));
                      } catch (e) {
                        if (currentScope.current !== scope) return;
                        setDetailErrors((s) => ({
                          ...s,
                          [key]:
                            "코드를 불러오지 못했습니다. 기록 보기를 닫고 다시 시도해 주세요.",
                        }));
                        setMessage(
                          e instanceof Error
                            ? e.message
                            : "코드를 불러오지 못했습니다.",
                        );
                      }
                    }
                  }}
                >
                  기록 보기
                </button>
              </div>
              {(notes || open === key) && (
                <div className="record-detail">
                  {submission && (
                    <>
                      <p className="muted small">
                        {submission.language} · {submission.message}
                      </p>
                      <pre>
                        {serverMode && user
                          ? detailErrors[key] ||
                            details[key] ||
                            "코드를 불러오는 중…"
                          : submission.source}
                      </pre>
                      <p className="muted small">
                        {!submission.simulated &&
                          !["QUEUED", "RUNNING", "FAILED"].includes(
                            submission.status,
                          ) &&
                          `${submission.runtimeMs}ms · ${submission.memoryKb}KB`}
                        {!!submission.totalCases &&
                          ` · 테스트 ${submission.passedCases ?? 0}/${submission.totalCases} 통과`}
                      </p>
                      {/* 제출 원문을 명시적으로 선택했을 때만 초안에 복사한다. 기존 초안은 확인 후 별도 키에 백업한다. */}
                      <button
                        className="button secondary"
                        disabled={
                          serverMode && !!user && details[key] === undefined
                        }
                        onClick={() => {
                          const source =
                            serverMode && user
                              ? details[key]
                              : submission.source;
                          if (
                            source === undefined ||
                            !p?.languages.includes(submission.language)
                          )
                            return;
                          const draftKey = `draft:${scope}:${id}:${submission.language}`;
                          const previous = readLocal<{
                            source: string;
                            updatedAt: string;
                          } | null>(draftKey, null);
                          if (previous && previous.source !== source) {
                            if (
                              !window.confirm(
                                "작성 중인 초안이 있습니다. 기존 초안을 백업하고 제출 코드로 다시 풀까요?",
                              )
                            )
                              return;
                            if (
                              !writeLocal(
                                `draft-backup:${scope}:${id}:${submission.language}:${crypto.randomUUID()}`,
                                previous,
                              )
                            ) {
                              setMessage(
                                "기존 초안을 백업하지 못해 코드 복사를 중단했습니다.",
                              );
                              return;
                            }
                          }
                          if (
                            !writeLocal(draftKey, {
                              source,
                              updatedAt: new Date().toISOString(),
                            })
                          ) {
                            setMessage(
                              "코드를 저장하지 못했습니다. 저장 공간을 확인해 주세요.",
                            );
                            return;
                          }
                          navigate(
                            `/problems/${id}?language=${encodeURIComponent(submission.language)}`,
                          );
                        }}
                      >
                        이 코드로 다시 풀기
                      </button>
                    </>
                  )}
                  <label className="field-label">
                    나의 메모
                    <textarea
                      maxLength={10000}
                      value={drafts[id] ?? state.notes[id] ?? ""}
                      onChange={(e) =>
                        setDrafts((s) => ({ ...s, [id]: e.target.value }))
                      }
                    />
                  </label>
                  <button
                    disabled={busy}
                    className="button secondary"
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await note(id, drafts[id] ?? state.notes[id] ?? "");
                        setMessage("메모를 저장했습니다.");
                      } catch (e) {
                        setMessage(
                          e instanceof Error ? e.message : "저장 실패",
                        );
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    메모 저장
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
