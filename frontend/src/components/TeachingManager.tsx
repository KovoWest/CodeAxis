/** 역할: 문제·비공개 테스트·과제 저장과 관리자 공개 승인을 실제 API에 연결한다.
 * 수정 위치: 폼 필드는 management 타입/서버 DTO와 함께 수정한다. 학생에게 테스트를 내려보내지 않는다.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJson, request } from "../api/client";
import {
  blankProblem,
  problemDraft,
  type ManagedSummary,
  type ManagedDetail,
  type Assignment,
} from "../services/management";

export default function TeachingManager({
  admin,
  enabled,
}: {
  admin: boolean;
  enabled: boolean;
}) {
  const [rows, setRows] = useState<ManagedSummary[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selected, setSelected] = useState<ManagedDetail | null>(null);
  const [draft, setDraft] = useState(blankProblem);
  const [revision, setRevision] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [assignment, setAssignment] = useState({
    id: "",
    title: "",
    description: "",
    ids: "1001",
    dueAt: "",
    status: "OPEN",
    version: 0,
  });
  useEffect(() => {
    if (!enabled) return;
    const abort = new AbortController();
    setLoading(true);
    setError("");
    Promise.all([
      getJson<ManagedSummary[]>("/management/problems", abort.signal),
      getJson<Assignment[]>("/management/assignments", abort.signal),
    ])
      .then(([problems, tasks]) => {
        if (!abort.signal.aborted) {
          setRows(problems);
          setAssignments(tasks);
        }
      })
      .catch((e) => {
        if (!abort.signal.aborted)
          setError(e instanceof Error ? e.message : "자료 조회 실패");
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, [enabled, revision]);
  // 실패한 저장은 중복 전송하지 않는다. 폼을 유지하고 명시적인 재시도를 제공한다.
  async function action(task: () => Promise<void>) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await task();
      setRevision((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setBusy(false);
    }
  }
  function choose(detail: ManagedDetail) {
    setSelected(detail);
    setDraft(problemDraft(detail));
  }
  const stateLabel = (value: string) =>
    ({ DRAFT: "초안", PUBLISHED: "공개", ARCHIVED: "보관" })[value] ?? value;
  if (!enabled)
    return (
      <section className="panel section">
        <h2>문제·과제 관리</h2>
        <p>
          체험 모드에서는 운영 자료를 변경하지 않습니다. 서버 모드와
          교수자·관리자 계정이 필요합니다.
        </p>
      </section>
    );
  return (
    <section className="section teaching-manager">
      <h2>문제·과제 관리</h2>
      <p className="muted">
        문제 수정은 초안으로 돌아갑니다. 공개는 관리자 승인이 필요하며 비공개
        테스트는 학생에게 표시되지 않습니다.
      </p>
      {error && (
        <p role="alert" className="simulation-banner">
          {error}
        </p>
      )}
      {message && <p role="status">{message}</p>}
      <button
        className="button secondary"
        disabled={busy || loading}
        onClick={() => setRevision((n) => n + 1)}
      >
        목록 다시 불러오기
      </button>
      {loading && <p role="status">관리 자료를 불러오는 중…</p>}
      <div className="practice-layout section">
        <section className="panel section">
          <h3>문제 목록</h3>
          {!loading && !rows.length && <p>등록한 문제가 없습니다.</p>}
          {rows.map((row) => (
            <article className="record" key={row.id}>
              <strong>
                #{row.id} {row.title}
              </strong>
              <p>
                {stateLabel(row.status)} · 버전 {row.version}
              </p>
              <button
                className="text-button"
                disabled={busy}
                onClick={() =>
                  void action(async () =>
                    choose(
                      await getJson<ManagedDetail>(
                        `/management/problems/${row.id}`,
                      ),
                    ),
                  )
                }
              >
                문제 편집
              </button>
              {row.status === "PUBLISHED" && (
                <Link to={`/problems/${row.id}`}>공개 화면</Link>
              )}
            </article>
          ))}
        </section>
        <form
          className="panel section"
          onSubmit={(e) => {
            e.preventDefault();
            void action(async () => {
              const detail = await request<ManagedDetail>(
                selected
                  ? `/management/problems/${selected.id}`
                  : "/management/problems",
                selected ? "PUT" : "POST",
                draft,
              );
              choose(detail);
              setMessage("문제와 비공개 테스트를 저장했습니다.");
            });
          }}
        >
          <h3>{selected ? `문제 #${selected.id} 편집` : "새 문제 출제"}</h3>
          <fieldset disabled={busy}>
            <label className="field-label">
              문제 제목
              <input
                required
                maxLength={120}
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </label>
            <label className="field-label">
              문제 난이도
              <select
                value={draft.difficulty}
                onChange={(e) =>
                  setDraft({ ...draft, difficulty: e.target.value })
                }
              >
                {["Lv.0", "Lv.1", "Lv.2", "Lv.3", "Lv.4"].map((level) => (
                  <option key={level}>{level}</option>
                ))}
              </select>
            </label>
            <label className="field-label">
              문제 설명
              <textarea
                required
                maxLength={20000}
                value={draft.statement}
                onChange={(e) =>
                  setDraft({ ...draft, statement: e.target.value })
                }
              />
            </label>
            <label className="field-label">
              입력 형식
              <textarea
                maxLength={4000}
                value={draft.inputFormat}
                onChange={(e) =>
                  setDraft({ ...draft, inputFormat: e.target.value })
                }
              />
            </label>
            <label className="field-label">
              출력 형식
              <textarea
                maxLength={4000}
                value={draft.outputFormat}
                onChange={(e) =>
                  setDraft({ ...draft, outputFormat: e.target.value })
                }
              />
            </label>
            <p>
              지원 언어 (실제 채점 가능 여부는 검증된 실행 환경 설정을 따릅니다)
            </p>
            <div className="tabs">
              {[
                "Python",
                "C",
                "C++",
                "Java",
                "Kotlin",
                "JavaScript",
                "TypeScript",
              ].map((language) => (
                <label key={language}>
                  <input
                    type="checkbox"
                    checked={draft.languages.includes(language)}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        languages: e.target.checked
                          ? [...draft.languages, language]
                          : draft.languages.filter((l) => l !== language),
                      })
                    }
                  />
                  {language}
                </label>
              ))}
            </div>
            <label className="field-label">
              공개 예제 입력
              <textarea
                maxLength={4000}
                value={draft.exampleInput}
                onChange={(e) =>
                  setDraft({ ...draft, exampleInput: e.target.value })
                }
              />
            </label>
            <label className="field-label">
              공개 예제 출력
              <textarea
                maxLength={4000}
                value={draft.exampleOutput}
                onChange={(e) =>
                  setDraft({ ...draft, exampleOutput: e.target.value })
                }
              />
            </label>
            <h4>비공개 테스트</h4>
            {draft.tests.map((test, index) => (
              <div className="record" key={index}>
                <label className="field-label">
                  테스트 {index + 1} 입력
                  <textarea
                    maxLength={4000}
                    value={test.input}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        tests: draft.tests.map((t, i) =>
                          i === index ? { ...t, input: e.target.value } : t,
                        ),
                      })
                    }
                  />
                </label>
                <label className="field-label">
                  테스트 {index + 1} 정답
                  <textarea
                    maxLength={4000}
                    value={test.output}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        tests: draft.tests.map((t, i) =>
                          i === index ? { ...t, output: e.target.value } : t,
                        ),
                      })
                    }
                  />
                </label>
                <button
                  type="button"
                  className="text-button"
                  disabled={draft.tests.length <= 1}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      tests: draft.tests.filter((_, i) => i !== index),
                    })
                  }
                >
                  이 테스트 제거
                </button>
              </div>
            ))}
            <button
              type="button"
              className="button secondary"
              disabled={draft.tests.length >= 10}
              onClick={() =>
                setDraft({
                  ...draft,
                  tests: [...draft.tests, { input: "", output: "" }],
                })
              }
            >
              테스트 추가
            </button>
            <button
              className="button primary"
              disabled={!draft.languages.length}
            >
              문제 저장
            </button>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setSelected(null);
                setDraft(blankProblem());
              }}
            >
              새 문제 작성
            </button>
            {selected && (
              <div className="section">
                <p>
                  {stateLabel(selected.status)} · 버전 {selected.version}
                </p>
                {admin && selected.status !== "PUBLISHED" && (
                  <button
                    type="button"
                    className="button primary"
                    onClick={() =>
                      void action(async () => {
                        choose(
                          await request<ManagedDetail>(
                            `/management/problems/${selected.id}/publish`,
                            "POST",
                            { version: selected.version },
                          ),
                        );
                        setMessage("문제를 공개했습니다.");
                      })
                    }
                  >
                    관리자 공개 승인
                  </button>
                )}
                <button
                  type="button"
                  className="button secondary"
                  disabled={selected.status === "ARCHIVED"}
                  onClick={() =>
                    void action(async () => {
                      choose(
                        await request<ManagedDetail>(
                          `/management/problems/${selected.id}/archive`,
                          "POST",
                          { version: selected.version },
                        ),
                      );
                      setMessage(
                        "문제를 보관했습니다. 기존 제출은 유지됩니다.",
                      );
                    })
                  }
                >
                  문제 보관
                </button>
              </div>
            )}
          </fieldset>
        </form>
      </div>
      <form
        className="panel section"
        onSubmit={(e) => {
          e.preventDefault();
          void action(async () => {
            const body = {
              title: assignment.title,
              description: assignment.description,
              problemIds: assignment.ids
                .split(",")
                .map((v) => Number(v.trim())),
              dueAt: assignment.dueAt
                ? new Date(assignment.dueAt).toISOString()
                : null,
              status: assignment.status,
              version: assignment.version,
            };
            await request(
              assignment.id
                ? `/management/assignments/${assignment.id}`
                : "/management/assignments",
              assignment.id ? "PUT" : "POST",
              body,
            );
            setMessage("실습 과제를 저장했습니다.");
            setAssignment({
              id: "",
              title: "",
              description: "",
              ids: "1001",
              dueAt: "",
              status: "OPEN",
              version: 0,
            });
          });
        }}
      >
        <h3>{assignment.id ? "실습 과제 수정" : "실습 과제 등록"}</h3>
        <p className="muted">
          공개된 문제를 연결하세요. OPEN 과제는 모든 로그인 학생에게 공개됩니다.
          학습 그룹별 배정은 후속 기능입니다.
        </p>
        <fieldset disabled={busy}>
          <label className="field-label">
            과제 제목
            <input
              required
              maxLength={120}
              value={assignment.title}
              onChange={(e) =>
                setAssignment({ ...assignment, title: e.target.value })
              }
            />
          </label>
          <label className="field-label">
            과제 설명
            <textarea
              maxLength={10000}
              value={assignment.description}
              onChange={(e) =>
                setAssignment({ ...assignment, description: e.target.value })
              }
            />
          </label>
          <label className="field-label">
            연결 문제 번호
            <input
              required
              value={assignment.ids}
              placeholder="1001, 1002"
              onChange={(e) =>
                setAssignment({ ...assignment, ids: e.target.value })
              }
            />
          </label>
          <label className="field-label">
            과제 마감
            <input
              type="datetime-local"
              value={assignment.dueAt}
              onChange={(e) =>
                setAssignment({ ...assignment, dueAt: e.target.value })
              }
            />
          </label>
          <label className="field-label">
            과제 상태
            <select
              value={assignment.status}
              onChange={(e) =>
                setAssignment({ ...assignment, status: e.target.value })
              }
            >
              <option value="OPEN">공개</option>
              <option value="CLOSED">종료</option>
            </select>
          </label>
          <button className="button primary">과제 저장</button>
        </fieldset>
      </form>
      <section className="panel section">
        <h3>등록한 과제</h3>
        {!assignments.length && <p>등록한 과제가 없습니다.</p>}
        {assignments.map((task) => (
          <article className="record" key={task.id}>
            <strong>{task.title}</strong>
            <p>
              {task.status === "OPEN" ? "공개" : "종료"} ·{" "}
              {task.problemIds.length}문제
            </p>
            <button
              className="text-button"
              disabled={busy}
              onClick={() => {
                const date = task.dueAt ? new Date(task.dueAt) : null;
                setAssignment({
                  id: task.id,
                  title: task.title,
                  description: task.description,
                  ids: task.problemIds.join(", "),
                  dueAt: date
                    ? new Date(
                        date.getTime() - date.getTimezoneOffset() * 60000,
                      )
                        .toISOString()
                        .slice(0, 16)
                    : "",
                  status: task.status,
                  version: task.version,
                });
              }}
            >
              과제 편집
            </button>
          </article>
        ))}
      </section>
    </section>
  );
}
