/** 역할: 로그인 학생이 공개 과제와 연결 문제·자신의 해결 현황을 확인한다. */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJson } from "../api/client";
import { PageHeading } from "../components/ui";
import { useAppState } from "../services/AppState";
import type { Assignment } from "../services/management";
export default function Assignments() {
  const { user, serverMode, solved } = useAppState();
  const [rows, setRows] = useState<Assignment[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    setRows([]);
    setError("");
    if (!serverMode || !user) return;
    const abort = new AbortController();
    setLoading(true);
    getJson<Assignment[]>("/assignments", abort.signal)
      .then((value) => {
        if (!abort.signal.aborted) setRows(value);
      })
      .catch((e) => {
        if (!abort.signal.aborted)
          setError(e instanceof Error ? e.message : "과제 조회 실패");
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, [serverMode, user?.id, revision]);
  return (
    <div className="page">
      <PageHeading
        eyebrow="PRACTICE ASSIGNMENTS"
        title="공개 실습 과제"
        description="교수자가 등록한 과제와 연결 문제를 확인하세요. 해결 현황은 최근 500개 제출 기준입니다."
      />
      {!user ? (
        <p className="simulation-banner">
          <Link to="/auth">로그인</Link> 후 과제를 확인할 수 있습니다.
        </p>
      ) : !serverMode ? (
        <p>체험 모드에서는 과제 자료를 제공하지 않습니다.</p>
      ) : (
        <>
          <button
            className="button secondary"
            onClick={() => setRevision((n) => n + 1)}
          >
            과제 새로고침
          </button>
          {error && <p role="alert">{error}</p>}
          {loading && <p role="status">과제를 불러오는 중…</p>}
          {!loading && !error && !rows.length && (
            <p className="empty">공개된 과제가 없습니다.</p>
          )}
          {rows.map((task) => (
            <article className="panel section" key={task.id}>
              <h2>{task.title}</h2>
              <p style={{ whiteSpace: "pre-wrap" }}>{task.description}</p>
              <p>
                마감:{" "}
                {task.dueAt
                  ? new Date(task.dueAt).toLocaleString("ko-KR")
                  : "제한 없음"}{" "}
                · 해결 {task.problemIds.filter((id) => solved.has(id)).length}/
                {task.problemIds.length}
              </p>
              <div className="learning-links">
                {task.problemIds.map((id) => (
                  <Link
                    className="button secondary"
                    key={id}
                    to={`/problems/${id}`}
                  >
                    문제 #{id}
                    {solved.has(id) ? " · 해결" : ""}
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </>
      )}
    </div>
  );
}
