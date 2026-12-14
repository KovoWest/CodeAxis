/**
 * 역할: Monaco 로딩·렌더링 오류가 전체 풀이 화면을 중단하지 않게 한다.
 * 수정 위치: 에디터 실패 시 대체 UI는 WorkspacePage.tsx의 fallback, 오류 경계 동작은 여기에서 수정한다.
 * 연결 흐름: CodeEditor 오류 → 기본 코드 입력기 표시
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { Component, type ReactNode } from "react";
export default class EditorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
