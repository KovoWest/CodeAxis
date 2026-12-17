/**
 * 역할: 로컬 저장소 읽기·쓰기·삭제와 사용자별 초안 정리를 담당한다.
 * 수정 위치: 저장 실패 처리와 키 관리만 여기에서 수정한다. 서버 DB 저장 로직과 구분한다.
 * 연결 흐름: 초안·테마·체험 기록 → localStorage. 실패 시 AppState가 안내 배너를 표시한다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
// 저장소 접근 제한이나 JSON 손상이 있어도 화면 전체를 중단하지 않고 기본값을 반환한다.
export function readLocal<T>(key: string, fallback: T): T {
  try {
    return (
      JSON.parse(localStorage.getItem(`campuscode:${key}`) ?? "null") ??
      fallback
    );
  } catch {
    return fallback;
  }
}
// 저장 실패를 이벤트로 전달한다. 저장 성공 여부를 화면에서 안내할 수 있도록 boolean을 반환한다.
export function writeLocal(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(`campuscode:${key}`, JSON.stringify(value));
    return true;
  } catch {
    window.dispatchEvent(new Event("campuscode:storage-error"));
    return false;
  }
}
export function removeLocal(key: string) {
  try {
    localStorage.removeItem(`campuscode:${key}`);
  } catch {
    window.dispatchEvent(new Event("campuscode:storage-error"));
  }
}
// 현재 사용자 범위의 초안만 삭제한다. 다른 사용자 초안이나 서버 학습 기록은 삭제하지 않는다.
export function clearDrafts(scope: string) {
  try {
    Object.keys(localStorage)
      // 제출 코드 재도전으로 생성한 초안 백업도 같은 계정 정리 범위에 포함한다.
      .filter(
        (k) =>
          k.startsWith(`campuscode:draft:${scope}:`) ||
          k.startsWith(`campuscode:draft-backup:${scope}:`),
      )
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    window.dispatchEvent(new Event("campuscode:storage-error"));
  }
}
