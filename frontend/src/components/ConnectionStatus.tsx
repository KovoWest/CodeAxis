/** 역할: 서버 준비 상태를 점검하고 복구 이벤트를 전달한다. 사용자 코드는 재전송하거나 새로고침하지 않는다. */
import { useEffect, useRef, useState } from "react";
import { getJson, serverMode, resetCsrf } from "../api/client";

export default function ConnectionStatus() {
  const [down, setDown] = useState(false);
  const [revision, setRevision] = useState(0);
  const failed = useRef(false);
  useEffect(() => {
    if (!serverMode) return;
    const abort = new AbortController();
    let inFlight = false;
    async function check() {
      if (inFlight || abort.signal.aborted) return;
      inFlight = true;
      try {
        const health = await getJson<{ status: string }>(
          "/health",
          abort.signal,
        );
        if (health.status !== "UP") throw new Error("not ready");
        if (!abort.signal.aborted) {
          setDown(false);
          if (failed.current) {
            resetCsrf();
            window.dispatchEvent(new Event("campuscode:server-recovered"));
          }
          failed.current = false;
        }
      } catch {
        if (!abort.signal.aborted) {
          failed.current = true;
          setDown(true);
        }
      } finally {
        inFlight = false;
      }
    }
    void check();
    // 화면에 돌아오거나 네트워크가 복구되면 즉시 확인한다. 중복 검사는 겹치지 않는다.
    const timer = window.setInterval(() => {
      if (!document.hidden) void check();
    }, 15000);
    const visible = () => {
      if (!document.hidden) void check();
    };
    window.addEventListener("online", check);
    document.addEventListener("visibilitychange", visible);
    return () => {
      abort.abort();
      clearInterval(timer);
      window.removeEventListener("online", check);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [revision]);
  if (!serverMode || !down) return null;
  return (
    <div className="simulation-banner" role="status">
      서버 연결을 복구하고 있습니다. 작성 중인 코드는 유지됩니다. 잠시 후 다시
      실행해 주세요.{" "}
      <button
        className="text-button"
        onClick={() => setRevision((value) => value + 1)}
      >
        연결 다시 확인
      </button>
    </div>
  );
}
