/**
 * 역할: 학습 지표·주간 그래프·언어 현황·달력·최근 제출을 보여준다.
 * 수정 위치: 배치·차트 옵션은 여기, 수치 계산은 learningStats, 원본 제출은 AppState에서 수정한다.
 * 연결 흐름: AppState 제출 → learningStats → Recharts 및 지표 카드
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Empty, PageHeading, SectionTitle } from "../components/ui";
import { useAppState } from "../services/AppState";
import { problems } from "../services/data";
import { learningStats } from "../services/learningStats";
export default function DashboardContent() {
  const { state, user, solved } = useAppState();
  const stats = learningStats(state.submissions);
  return (
    <div className="page">
      <PageHeading
        eyebrow="MY LEARNING"
        title="꾸준함이 만드는 변화"
        description={`${user?.displayName ?? "방문자"}님의 최근 500개 제출 기록입니다. 모의 제출은 실제 정답 통계에 포함하지 않습니다.`}
      />
      <div className="metric-grid">
        {[
          ["해결한 문제", `${stats.solved}개`],
          ["실제 정답률", `${stats.rate}%`],
          ["연속 학습", `${stats.streak}일`],
          ["모의 제출", `${stats.simulated}회`],
        ].map(([label, value]) => (
          <div className="panel metric" key={label}>
            <p>{label}</p>
            <strong>{value}</strong>
            <small>
              {label === "실제 정답률"
                ? `실제 평가 ${stats.real}회 기준`
                : "같은 학습 기록에서 집계"}
            </small>
          </div>
        ))}
      </div>
      <div className="dashboard-grid section">
        <section className="panel">
          <SectionTitle title="최근 7일 제출 활동" />
          <div className="chart">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={stats.weekly}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Area dataKey="제출" stroke="#3b74e7" fill="#3b74e722" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="panel">
          <SectionTitle title="언어별 제출 기록" />
          {stats.languages.length ? (
            stats.languages.map(([l, count]) => (
              <div className="language-progress" key={l}>
                <div>
                  <strong>{l}</strong>
                  <span>{count}회</span>
                </div>
                <progress
                  max={Math.max(state.submissions.length, 1)}
                  value={count}
                />
              </div>
            ))
          ) : (
            <Empty text="첫 제출을 기다리고 있어요." />
          )}
        </section>
      </div>
      <section className="panel section">
        <SectionTitle title="매일 쌓이는 성장의 기록" />
        <div className="heatmap" role="img" aria-label="최근 182일의 제출 활동">
          <>
            {stats.calendar.map((d) => (
              <span
                key={d.day}
                className={`heat-${Math.min(d.count, 4)}`}
                title={`${d.day}: ${d.count}회 제출`}
              />
            ))}
          </>
        </div>
        <p className="muted small">모의 제출도 학습 활동으로 기록합니다.</p>
      </section>
      <section className="panel section">
        <SectionTitle title="최근 제출" to="/history" />
        {state.submissions.length ? (
          state.submissions.slice(0, 5).map((s) => (
            <Link
              className="simple-row"
              key={s.id}
              to={`/problems/${s.problemId}`}
            >
              {problems.find((p) => p.id === s.problemId)?.title}
              <span className="push badge neutral">
                {s.simulated ? "모의 제출" : s.status}
              </span>
            </Link>
          ))
        ) : (
          <Empty text="문제를 풀고 제출하면 기록이 표시됩니다." />
        )}
      </section>
      <section className="panel section">
        <SectionTitle title="다음 도전" to="/problems" />
        {problems
          .filter((p) => !solved.has(p.id))
          .slice(0, 3)
          .map((p) => (
            <Link className="simple-row" to={`/problems/${p.id}`} key={p.id}>
              {p.title}
              <span className="push badge neutral">{p.tag}</span>
            </Link>
          ))}
      </section>
    </div>
  );
}
