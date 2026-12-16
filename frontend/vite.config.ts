/**
 * 역할: 프론트엔드 개발 서버와 React/Tailwind 플러그인 설정이다.
 * 수정 위치: /api 프록시의 목적지는 여기에서 맞춘다. 수정 또는 브랜치 전환 후 Vite를 재시작한다.
 * 연결 흐름: 개발 화면의 /api 요청 → localhost:8080. 배포 프록시는 nginx.conf이다.
 * 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.
 */
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "practice-runtime-cors",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url?.startsWith("/runtime/"))
            res.setHeader("Access-Control-Allow-Origin", "*");
          next();
        });
      },
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url?.startsWith("/runtime/"))
            res.setHeader("Access-Control-Allow-Origin", "*");
          next();
        });
      },
    },
  ],
  // 개발 중 /api가 HTML을 반환하면 이 설정이 로드됐는지 확인하고 해당 Vite 프로세스를 재시작한다.
  // 실제 API 포트가 바뀌면 이 목적지와 백엔드 SERVER_PORT를 함께 맞춘다.
  server: {
    proxy: {
      "/api":
        loadEnv(mode, ".", "API_PROXY_").API_PROXY_TARGET ||
        "http://localhost:8080",
    },
  },
}));
