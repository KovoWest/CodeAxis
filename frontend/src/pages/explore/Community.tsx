import { ArrowRight, MessageSquare } from "lucide-react";
import { useState } from "react";
import { Empty, PageHeading } from "../../components/ui";
import type { Role } from "../../types";

import { exploreMeta } from "./metadata";
export default function Community(_props: { role: Role }) {
  const page = "community";
  const [tab, setTab] = useState("전체");
  const [codeId, setCodeId] = useState<number | null>(null);
  const [eyebrow, title, description] = exploreMeta[page];
  return (
    <div className="page">
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <>
        <div className="tabs wrap">
          {[
            "전체",
            "자유게시판",
            "프로그래밍 질문",
            "코드 리뷰",
            "학습 정보",
            "공지사항",
          ].map((t) => (
            <button
              className={tab === t ? "selected" : ""}
              onClick={() => setTab(t)}
              key={t}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="panel section">
          {[
            "CodeAxis에 오신 것을 환영합니다!",
            "동적 계획법, 어디서부터 시작하면 좋을까요?",
            "매일 한 문제 풀기 챌린지 함께해요",
            "더 읽기 좋은 코드를 위한 작은 습관",
          ]
            .filter(
              (_, i) =>
                tab === "전체" ||
                i ===
                  [
                    "공지사항",
                    "프로그래밍 질문",
                    "자유게시판",
                    "코드 리뷰",
                  ].indexOf(tab),
            )
            .map((p, i) => (
              <button
                className="post-row"
                key={p}
                onClick={() => setCodeId(codeId === i ? null : i)}
              >
                <div>
                  <span className="badge neutral">
                    {tab === "전체"
                      ? [
                          "공지사항",
                          "프로그래밍 질문",
                          "자유게시판",
                          "코드 리뷰",
                        ][i]
                      : tab}
                  </span>
                  <h3>{p}</h3>
                  <p className="muted small">
                    캠퍼스메이트 · 12.12 · 조회 128 <MessageSquare size={13} />{" "}
                    3
                  </p>
                  {codeId === i && (
                    <p className="post-content">
                      함께 성장하는 CodeAxis 커뮤니티입니다. 이 게시글은 화면
                      구성을 위한 샘플이며, 작성과 댓글 기능은 준비 중입니다.
                    </p>
                  )}
                </div>
                <ArrowRight size={18} />
              </button>
            ))}
          {tab === "학습 정보" && (
            <Empty text="학습 정보 게시글을 준비 중입니다." />
          )}
        </div>
        <p className="muted small">
          게시글 작성·댓글·신고·검색은 후속 개발 단계에서 제공됩니다.
        </p>
      </>
    </div>
  );
}
