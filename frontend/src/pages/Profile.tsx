/**
 * 역할: 현재 계정·저장 범위·로그아웃과 데이터 보호 안내를 보여준다.
 * 수정 위치: 프로필 화면은 여기, 실제 계정 응답은 AuthController, 로그아웃·초안 삭제는 AppState에서 수정한다.
 * 연결 흐름: 현재 계정 → 프로필 표시 → 로그아웃 후 /auth 이동
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PageHeading, SectionTitle } from "../components/ui";
import { useAppState } from "../services/AppState";
export default function Profile() {
  const { user, logout, scope, serverMode } = useAppState();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  return (
    <div className="page">
      <PageHeading
        eyebrow="MY CODEAXIS"
        title="나만의 학습 공간"
        description="계정과 학습 데이터 저장 범위를 확인하세요."
      />
      <div className="settings-grid">
        <section className="panel">
          <SectionTitle title="내 프로필" />
          <h2>{user?.displayName ?? "방문자"}</h2>
          <p>
            {user?.email ??
              (serverMode
                ? "회원가입 없이 학습 중 · 이 브라우저에 저장"
                : "로컬 체험 사용자")}
          </p>
          <p className="muted">{user?.role ?? "GUEST"}</p>
          {user ? (
            <button
              className="button secondary"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await logout();
                  navigate("/auth");
                } catch (e) {
                  setMessage(e instanceof Error ? e.message : "로그아웃 실패");
                } finally {
                  setBusy(false);
                }
              }}
            >
              로그아웃
            </button>
          ) : (
            <Link className="button primary" to="/auth">
              로그인 / 회원가입
            </Link>
          )}
          {message && <p role="alert">{message}</p>}
        </section>
        <section className="panel">
          <SectionTitle title="데이터 보호와 복구" />
          <p>
            저장된 북마크·메모·제출은 계정별로 분리됩니다. 브라우저의 미제출
            초안은 현재 사용자({scope})에게만 연결됩니다.
          </p>
          <p className="muted">
            로그아웃하면 해당 계정의 브라우저 초안을 삭제합니다. 서버에 저장한
            학습 기록은 유지됩니다. 체험 모드 기록은 계정으로 자동 이전하지
            않습니다.
          </p>
          <Link className="text-link" to="/history">
            제출 기록 확인 →
          </Link>
          <p className="muted small">
            프로필 수정·비밀번호 재설정·이메일 인증은 별도 후속 기능입니다.
          </p>
        </section>
      </div>
    </div>
  );
}
