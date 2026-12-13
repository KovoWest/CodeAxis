import { Trophy } from "lucide-react";
import { useState } from "react";
import { PageHeading, SectionTitle } from "../../components/ui";
import { languages } from "../../services/data";
import type { Role } from "../../types";

import { exploreMeta } from "./metadata";
export default function Ranking(_props: { role: Role }) {
  const page = "ranking";
  const [tab, setTab] = useState("전체");
  const [selected, setSelected] = useState("");
  const [eyebrow, title, description] = exploreMeta[page];
  return (
    <div className="page">
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <>
        <div className="tabs wrap">
          {["전체", "학년별", "언어별", "주간", "월간"].map((t) => (
            <button
              className={
                tab === t || (tab === "전체" && t === "전체") ? "selected" : ""
              }
              onClick={() => setTab(t)}
              key={t}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="panel section">
          <SectionTitle title={`${tab} 랭킹 · 샘플`} />
          {tab === "학년별" && (
            <select
              aria-label="학년 선택"
              onChange={(e) => setSelected(e.target.value)}
            >
              <option>1학년</option>
              <option>2학년</option>
              <option>3학년</option>
              <option>4학년</option>
            </select>
          )}
          {tab === "언어별" && (
            <select
              aria-label="랭킹 언어"
              onChange={(e) => setSelected(e.target.value)}
            >
              {languages.map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
          )}
          {[
            "알고리즘장인",
            "꾸준한개발자",
            "파이썬러버",
            "김코딩",
            "오늘도한문제",
          ].map((n, i) => (
            <div className="ranking-row" key={n}>
              <span className={`rank rank-${i}`}>
                {i < 3 ? <Trophy size={22} /> : i + 1}
              </span>
              <span className="avatar">{n[0]}</span>
              <strong>{n}</strong>
              <span className="muted">
                컴퓨터공학과 ·{" "}
                {tab === "학년별" ? selected || "1학년" : "2학년"}
              </span>
              <span className="push">
                {(tab === "주간" ? 25 : tab === "월간" ? 80 : 320) -
                  i * (tab === "주간" ? 4 : 17)}
                문제
              </span>
              <strong className="text-blue">
                {(tab === "주간" ? 800 : 3200) - i * 120} P
              </strong>
            </div>
          ))}
        </div>
      </>
    </div>
  );
}
