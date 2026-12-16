/**
 * 역할: 관리자의 문의 목록 조회와 답변 편집 화면을 구성한다.
 * 수정 위치: 필터·답변 입력·충돌 안내는 여기에서 수정한다.
 * 연결 흐름: 관리자 화면 → support 서비스 → 답변 API
 */
import { useEffect, useState } from "react";
import {
  adminInquiries,
  categories,
  inquiryStatuses,
  updateInquiry,
  type Inquiry,
} from "../services/support";

function InquiryEditor({
  item,
  onSaved,
}: {
  item: Inquiry;
  onSaved: () => void;
}) {
  const [status, setStatus] = useState(item.status);
  const [reply, setReply] = useState(item.reply);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      className="panel inquiry-editor"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError("");
        try {
          await updateInquiry(item, status, reply.trim());
          onSaved();
        } catch (error) {
          setError(error instanceof Error ? error.message : "저장 실패");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h3>{item.title}</h3>
      <p className="muted small">
        {categories[item.category]} ·{" "}
        {new Date(item.createdAt).toLocaleString("ko-KR")} · 접수번호 {item.id}
      </p>
      <p>연락 이메일: {item.email || "미입력"}</p>
      <p className="support-text">{item.content}</p>
      <label className="field-label">
        처리 상태
        <select
          aria-label="문의 처리 상태"
          value={status}
          onChange={(event) =>
            setStatus(event.target.value as Inquiry["status"])
          }
        >
          {Object.entries(inquiryStatuses).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="field-label">
        관리자 답변
        <textarea
          rows={5}
          maxLength={4000}
          required={status === "RESOLVED"}
          value={reply}
          onChange={(event) => setReply(event.target.value)}
        />
      </label>
      <p className="muted small">
        저장한 답변은 문의자의 ‘내 문의’에 표시됩니다. 이메일은 자동 발송되지
        않습니다.
      </p>
      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}
      <button
        className="button primary"
        disabled={busy || (status === "RESOLVED" && !reply.trim())}
      >
        {busy ? "저장 중…" : "문의 처리 저장"}
      </button>
    </form>
  );
}
export default function InquiryManager({
  serverMode,
}: {
  serverMode: boolean;
}) {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setItems([]);
    setSelected(null);
    adminInquiries(status, page, controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setItems(value);
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setError(error instanceof Error ? error.message : "문의 조회 실패");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [status, page, reload]);
  const item = items.find((item) => item.id === selected);
  return (
    <section className="inquiry-manager" aria-label="관리자 문의함">
      <div className="section-title">
        <h2>사용자 문의함</h2>
        <button
          className="button secondary"
          disabled={loading}
          onClick={() => setReload((value) => value + 1)}
        >
          문의함 새로고침
        </button>
      </div>
      <p>게스트·회원 문의를 확인하고 처리 상태와 답변을 관리하세요.</p>
      {!serverMode && (
        <p className="simulation-banner">
          로컬 시연 문의만 표시됩니다. 실제 접수함은 서버 모드에서 관리자
          계정으로 이용하세요.
        </p>
      )}
      <label className="field-label">
        문의 상태 필터
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(0);
          }}
        >
          {[["", "전체 상태"], ...Object.entries(inquiryStatuses)].map(
            ([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ),
          )}
        </select>
      </label>
      {message && <p role="status">{message}</p>}
      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}
      {loading && <p role="status">문의함을 불러오고 있습니다…</p>}
      {!loading && !error && !items.length && (
        <p className="panel empty">해당 조건의 문의가 없습니다.</p>
      )}
      <div className="inquiry-list">
        {items.map((item) => (
          <button
            key={item.id}
            className="panel inquiry-row"
            aria-pressed={selected === item.id}
            onClick={() => setSelected(item.id)}
          >
            <span className="badge blue">{inquiryStatuses[item.status]}</span>
            <strong>{item.title}</strong>
            <small>
              {categories[item.category]} ·{" "}
              {new Date(item.createdAt).toLocaleString("ko-KR")}
            </small>
          </button>
        ))}
      </div>
      <div className="learning-actions">
        <button
          className="button secondary"
          disabled={loading || page === 0}
          onClick={() => setPage((value) => value - 1)}
        >
          이전 문의 페이지
        </button>
        <span>{page + 1}페이지 · 최대 30건씩</span>
        <button
          className="button secondary"
          disabled={loading || items.length < 30}
          onClick={() => setPage((value) => value + 1)}
        >
          다음 문의 페이지
        </button>
      </div>
      {item && (
        <InquiryEditor
          key={`${item.id}:${item.version}`}
          item={item}
          onSaved={() => {
            setMessage("답변과 처리 상태를 저장했습니다.");
            setReload((value) => value + 1);
          }}
        />
      )}
    </section>
  );
}
