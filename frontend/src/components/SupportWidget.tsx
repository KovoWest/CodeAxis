/**
 * 역할: 공통 문의 위젯에서 문의 접수와 내 문의 조회를 제공한다.
 * 수정 위치: 문의 폼·접기·오류 안내는 여기에서 수정한다.
 * 연결 흐름: 앱 공통 위젯 → support 서비스 → 문의 저장·목록
 */
import { MessageCircle, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAppState } from "../services/AppState";
import {
  categories,
  createInquiry,
  inquiryStatuses,
  myInquiries,
  type Inquiry,
} from "../services/support";

export default function SupportWidget() {
  const { serverMode, user } = useAppState();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("new");
  const [items, setItems] = useState<Inquiry[]>([]);
  const [category, setCategory] = useState<Inquiry["category"]>("LEARNING");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [email, setEmail] = useState(user?.email ?? "");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  function dismiss() {
    setOpen(false);
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!open) return;
    close.current?.focus();
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        dismiss();
      }
    };
    const controller = new AbortController();
    setLoading(true);
    setError("");
    myInquiries(controller.signal)
      .then((value) => {
        if (!controller.signal.aborted) setItems(value);
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setError(error instanceof Error ? error.message : "조회 실패");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    document.addEventListener("keydown", escape);
    return () => {
      controller.abort();
      document.removeEventListener("keydown", escape);
    };
  }, [open, reload]);
  return (
    <>
      <button
        ref={trigger}
        className="support-trigger"
        aria-label="문의 채팅 열기"
        aria-expanded={open}
        aria-controls="support-chat"
        onClick={() => (open ? dismiss() : setOpen(true))}
      >
        <MessageCircle size={24} />
        <span>문의하기</span>
      </button>
      {open && (
        <section
          id="support-chat"
          className="support-widget panel"
          role="dialog"
          aria-label="고객 문의"
          aria-modal="false"
        >
          <header className="support-header">
            <div>
              <strong>CodeAxis 문의</strong>
              <p>회원가입 없이 문의할 수 있어요</p>
            </div>
            <button
              ref={close}
              className="icon-btn"
              aria-label="문의창 닫기"
              onClick={dismiss}
            >
              <X size={20} />
            </button>
          </header>
          <div className="support-body">
            <p className="muted small">
              실시간 채팅 대신 문의를 접수합니다. 관리자의 답변은 ‘내 문의’에서
              확인하세요. 이메일 자동 발송은 제공하지 않습니다.
            </p>
            {!serverMode && (
              <p className="simulation-banner">
                로컬 시연입니다. 실제 관리자에게 전달되지 않습니다.
              </p>
            )}
            {!user && (
              <p className="muted small">
                게스트 문의는 같은 브라우저의 접수증 쿠키로 30일 동안 확인할 수
                있습니다. 쿠키를 삭제하거나 다른 기기를 사용하면 조회할 수
                없지만 관리자에게 접수된 내용은 유지됩니다.
              </p>
            )}
            <div className="tabs support-tabs">
              <button
                className={tab === "new" ? "selected" : ""}
                aria-pressed={tab === "new"}
                onClick={() => setTab("new")}
              >
                새 문의
              </button>
              <button
                className={tab === "mine" ? "selected" : ""}
                aria-pressed={tab === "mine"}
                onClick={() => {
                  setTab("mine");
                  setReload((value) => value + 1);
                }}
              >
                내 문의
              </button>
            </div>
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
            {message && <p role="status">{message}</p>}
            {tab === "new" ? (
              <form
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (busy) return;
                  setBusy(true);
                  setError("");
                  setMessage("");
                  try {
                    const item = await createInquiry({
                      category,
                      title: title.trim(),
                      content: content.trim(),
                      email: email.trim(),
                      consent,
                    });
                    setItems((previous) => [item, ...previous]);
                    setTitle("");
                    setContent("");
                    setConsent(false);
                    setTab("mine");
                    setMessage(
                      serverMode
                        ? `문의가 접수되었습니다. 접수 번호: ${item.id}`
                        : "시연 문의를 이 브라우저에 저장했습니다.",
                    );
                  } catch (error) {
                    setError(
                      error instanceof Error
                        ? error.message
                        : "접수하지 못했습니다.",
                    );
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <label className="field-label">
                  문의 유형
                  <select
                    value={category}
                    onChange={(event) =>
                      setCategory(event.target.value as Inquiry["category"])
                    }
                  >
                    {Object.entries(categories).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field-label">
                  문의 제목
                  <input
                    required
                    maxLength={160}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                  />
                </label>
                <label className="field-label">
                  문의 내용
                  <textarea
                    required
                    rows={4}
                    maxLength={4000}
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="어떤 화면에서 무엇이 불편했는지 알려주세요. 비밀번호는 적지 마세요."
                  />
                </label>
                <label className="field-label">
                  연락 이메일 (선택)
                  <input
                    type="email"
                    maxLength={254}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
                <label className="support-consent">
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                  />
                  문의 내용과 입력한 이메일을 관리자가 확인하고 답변을 위해
                  저장하는 데 동의합니다.
                </label>
                <button
                  className="button primary"
                  disabled={
                    busy ||
                    loading ||
                    !title.trim() ||
                    !content.trim() ||
                    !consent
                  }
                >
                  {busy ? "접수 중…" : "문의 접수하기"}
                </button>
              </form>
            ) : (
              <>
                <button
                  className="text-button"
                  disabled={loading}
                  onClick={() => setReload((value) => value + 1)}
                >
                  문의 새로고침
                </button>
                {loading && <p role="status">문의를 불러오고 있어요…</p>}
                {!loading && !items.length && (
                  <p className="empty">아직 접수한 문의가 없습니다.</p>
                )}
                {items.map((item) => (
                  <article className="support-ticket" key={item.id}>
                    <span className="badge blue">
                      {inquiryStatuses[item.status]}
                    </span>
                    <h3>{item.title}</h3>
                    <small className="muted">
                      {new Date(item.createdAt).toLocaleString("ko-KR")}
                    </small>
                    <p className="support-text">{item.content}</p>
                    <div className="support-reply">
                      <strong>관리자 답변</strong>
                      <p className="support-text">
                        {item.reply ||
                          "관리자가 확인한 뒤 답변을 남겨드릴게요."}
                      </p>
                    </div>
                  </article>
                ))}
              </>
            )}
          </div>
        </section>
      )}
    </>
  );
}
