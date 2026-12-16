/**
 * 역할: 진도와 메모를 계정별 브라우저 저장소에 보관한다.
 * 수정 위치: 저장 키·손상 데이터 검사·계정 전환은 여기에서 수정한다.
 * 연결 흐름: 단원 완료 → 계정 범위 검사 → localStorage → 학습 화면
 */
import { useState } from "react";
import { useAppState } from "./AppState";
import { readLocal, writeLocal } from "../utils/storage";
interface Entry {
  completed: boolean;
  note: string;
}
type Progress = Record<string, Entry>;
function load(scope: string): Progress {
  const raw = readLocal<unknown>(`curriculum:v1:${scope}`, {});
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  return Object.fromEntries(
    Object.entries(raw).filter(
      ([, value]) =>
        value &&
        typeof value === "object" &&
        typeof value.completed === "boolean" &&
        typeof value.note === "string",
    ),
  );
}
export function useCurriculumProgress() {
  const { scope } = useAppState();
  const [store, setStore] = useState(() => ({ scope, entries: load(scope) }));
  // 계정 변경 시 이전 사용자의 진도가 새로운 계정에 섞이지 않게 범위를 교체한다.
  const entries = store.scope === scope ? store.entries : load(scope);
  if (store.scope !== scope) setStore({ scope, entries });
  function save(id: string, value: Entry) {
    const next = { ...entries, [id]: value };
    if (!writeLocal(`curriculum:v1:${scope}`, next)) return false;
    setStore({ scope, entries: next });
    return true;
  }
  return { entries, save, scope };
}
