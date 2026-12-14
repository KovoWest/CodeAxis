/**
 * 역할: 학습 기록·오답 필터·제출 코드 상세·메모·북마크 목록을 보여준다.
 * 수정 위치: 목록·날짜 필터·메모 UI는 여기, 계정 데이터와 저장은 AppState, 원문 소유권 검사는 백엔드에서 수정한다.
 * 연결 흐름: 최근 제출 요약 → 펼치기 → 소유권 검증된 상세 코드 API
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { getJson } from "../api/client";
import { Empty, PageHeading } from "../components/ui";
import { useAppState } from "../services/AppState";
import { problems } from "../services/data";
import type { Submission } from "../types";
export default function LearningRecords({
  notes = false,
}: {
  notes?: boolean;
}) {
  const { state, note, serverMode, user } = useAppState();
  const [tab, setTab] = useState("전체");
  const [date, setDate] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [details, setDetails] = useState<Record<string, string>>({});
  // 오답노트는 저장 메모/북마크 문제, 학습 기록은 날짜·실제 오답 필터를 적용한 제출 목록을 쓴다.
  const rows = notes
    ? problems.filter((p) =>
        tab === "북마크"
          ? state.bookmarks.includes(p.id)
          : Boolean(state.notes[p.id]) || state.bookmarks.includes(p.id),
      )
    : state.submissions.filter(
        (s) =>
          (!date ||
            new Date(s.createdAt).toLocaleDateString("sv-SE") === date) &&
          (tab !== "오답" ||
            (!s.simulated &&
              [
                "WRONG_ANSWER",
                "COMPILE_ERROR",
                "RUNTIME_ERROR",
                "TIME_LIMIT",
              ].includes(s.status))),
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
      </div>
      {message && <p role="status">{message}</p>}
      <div className="panel section">
        {rows.length === 0 && (
          <Empty
            text={
              notes
                ? "저장된 메모나 북마크가 없습니다. 문제 풀이에서 추가해 보세요."
                : "아직 제출 기록이 없습니다. 문제 풀이에서 제출해 보세요."
            }
          />
        )}{" "}
        {rows.map((row) => {
          const submission = "problemId" in row ? row : null;
          const id = submission ? submission.problemId : (row.id as number);
          const p = problems.find((p) => p.id === id);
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
                    {submission.simulated ? "모의 제출" : submission.status}
                  </span>
                )}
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
                      try {
                        const detail = await getJson<Submission>(
                          `/me/submissions/${key}`,
                        );
                        setDetails((s) => ({ ...s, [key]: detail.source }));
                      } catch (e) {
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
                          ? (details[key] ?? "코드를 불러오는 중…")
                          : submission.source}
                      </pre>
                      <p className="muted small">
                        {submission.runtimeMs}ms · {submission.memoryKb}KB
                      </p>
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
