import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PageHeading } from "../components/ui";
import { useAppState } from "../services/AppState";
export default function Auth() {
  const { login, register, serverMode } = useAppState();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  return (
    <div className="page auth-page">
      <PageHeading
        eyebrow="YOUR LEARNING ACCOUNT"
        title={signup ? "회원가입" : "로그인"}
        description="북마크, 메모, 제출 기록을 계정에 안전하게 보관하세요."
      />
      {!serverMode ? (
        <div className="panel">
          <p>
            현재 로컬 체험 모드입니다. 실제 회원 기능은 VITE_API_MODE=server로
            실행하세요.
          </p>
          <Link className="text-link" to="/">
            홈으로
          </Link>
        </div>
      ) : (
        <form
          className="panel"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            setMessage("");
            setBusy(true);
            try {
              if (signup) {
                await register(email, password, name);
                setSignup(false);
                setPassword("");
                setMessage("회원가입이 완료되었습니다. 로그인해 주세요.");
              } else {
                await login(email, password);
                navigate("/dashboard");
              }
            } catch (ex) {
              setError(
                ex instanceof Error ? ex.message : "요청에 실패했습니다.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          {signup && (
            <label className="field-label">
              표시 이름
              <input
                required
                maxLength={30}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="nickname"
              />
            </label>
          )}
          <label className="field-label">
            이메일
            <input
              required
              type="email"
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
            />
          </label>
          <label className="field-label">
            비밀번호
            <input
              required
              type="password"
              minLength={signup ? 12 : 1}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={signup ? "new-password" : "current-password"}
            />
          </label>
          {signup && (
            <p className="muted small">
              12자 이상, UTF-8 기준 72바이트 이하. 가입 역할은 학생입니다.
            </p>
          )}
          {error && (
            <p role="alert" className="error-text">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="success">
              {message}
            </p>
          )}
          <div className="auth-actions">
            <button disabled={busy} className="button primary">
              {busy ? "처리 중…" : signup ? "가입하기" : "로그인"}
            </button>
            <button
              type="button"
              disabled={busy}
              className="text-button"
              onClick={() => {
                setSignup(!signup);
                setError("");
                setMessage("");
                setPassword("");
              }}
            >
              {signup ? "로그인으로" : "계정 만들기"}
            </button>
          </div>
          <p className="muted small">
            비밀번호 재설정 메일은 아직 제공하지 않습니다.
          </p>
        </form>
      )}
    </div>
  );
}
