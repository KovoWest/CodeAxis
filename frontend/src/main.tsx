/**
 * 역할: React 앱의 시작점. URL 라우터와 공통 학습 상태를 모든 화면에 연결한다.
 * 수정 위치: 전역 Provider는 여기에서, 메뉴·경로는 App.tsx에서 수정한다. CSS는 styles.css 다음 improvements.css 순서를 유지한다.
 * 연결 흐름: index.html의 root → BrowserRouter → AppStateProvider → App
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AppStateProvider } from "./services/AppState";
import "./styles.css";
import "./improvements.css";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <App />
      </AppStateProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
