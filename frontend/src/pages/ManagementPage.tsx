/**
 * 역할: 교수자·관리자 공간의 서버 권한 확인과 관리 카드 미리보기다.
 * 수정 위치: 카드 배치는 여기. 실제 운영 CRUD는 별도 백엔드 API와 인가를 구현한 뒤 연결한다.
 * 연결 흐름: 역할별 overview API → 권한 결과. UI 역할만으로 서버 권한을 부여하지 않는다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { GraduationCap, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { getJson } from "../api/client";
import { PageHeading } from "../components/ui";
import { useAppState } from "../services/AppState";
import type { Role } from "../types";
import InquiryManager from "../components/InquiryManager";
import TeachingManager from "../components/TeachingManager";
export default function ManagementPage({
  page,
  role,
}: {
  page: string;
  role: Role;
}) {
  const { serverMode, user } = useAppState();
  const [status, setStatus] = useState("");
  const [selection, setSelection] = useState("");
  const allowed = page === "admin" ? role === "ADMIN" : role !== "STUDENT";
  useEffect(() => {
    setStatus("");
    if (serverMode)
      getJson<{ users?: number; message?: string }>(`/${page}/overview`)
        .then((v) =>
          setStatus(
            v.users !== undefined
              ? `등록 회원 ${v.users}명`
              : (v.message ?? "권한 확인 완료"),
          ),
        )
        .catch((e) => setStatus(e instanceof Error ? e.message : "조회 실패"));
  }, [page, serverMode]);
  return (
    <div className="page">
      <PageHeading
        eyebrow={page === "admin" ? "ADMINISTRATION" : "TEACHING SPACE"}
        title={
          page === "admin"
            ? "건강한 캠퍼스를 만드는 공간"
            : "학생의 성장을 함께 설계하세요"
        }
        description={
          page === "admin"
            ? "문제 공개 승인·과제 관리·사용자 문의 처리를 제공합니다. 나머지 관리 카드는 준비 중입니다."
            : "문제와 비공개 테스트·실습 과제를 저장하세요. 공개는 관리자 승인이 필요합니다."
        }
      />
      {status && (
        <p className="simulation-banner" role="status">
          {status}
        </p>
      )}
      {!allowed ? (
        <div className="panel empty">
          <ShieldCheck />
          <h2>
            {serverMode
              ? "접근 권한이 없습니다."
              : `${page === "admin" ? "관리자" : "교수자"} 체험 역할을 선택하세요`}
          </h2>
          <p>역할 변경은 서버 운영자가 승인해야 합니다.</p>
        </div>
      ) : (
        <>
          {page === "admin" && <InquiryManager serverMode={serverMode} />}
          <TeachingManager
            key={`${user?.id ?? "demo"}:${page}`}
            admin={role === "ADMIN"}
            enabled={serverMode}
          />
          <div className="subject-grid section">
            {(page === "admin"
              ? [
                  "회원 관리",
                  "교과목 관리",
                  "게시판 관리",
                  "신고 관리",
                  "공지사항 관리",
                  "서비스 이용 통계",
                ]
              : [
                  "교과목 관리",
                  "학습 그룹 관리",
                  "학생별 학습 현황",
                  "모의시험 관리",
                  "학습 결과 통계",
                ]
            ).map((label) => (
              <button
                className="panel subject-card"
                key={label}
                onClick={() => setSelection(label)}
              >
                {page === "admin" ? <ShieldCheck /> : <GraduationCap />}
                <h3>{label}</h3>
                <span className="muted small">
                  기본 레이아웃 · 관리 작업 준비 중
                </span>
              </button>
            ))}
          </div>
          {selection && (
            <div className="panel section" role="status">
              <h3>{selection}</h3>
              <p>운영 변경 기능은 아직 연결되지 않았습니다.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
