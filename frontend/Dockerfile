# 역할: React를 빌드한 뒤 Nginx 정적 파일 서버 이미지로 묶는다.
# 수정 위치: 빌드 경로·모드는 여기, 프록시와 SPA 새로고침 처리는 nginx.conf에서 수정한다.
# 연결 흐름: 저장소 루트 컨텍스트 → Node 빌드 → dist → Nginx
# 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.

FROM node:24-alpine AS build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ .
COPY shared/ /app/shared/
ARG VITE_API_MODE=server
ENV VITE_API_MODE=$VITE_API_MODE
RUN npm run build
FROM nginx:1.28-alpine
COPY --from=build /app/frontend/dist /usr/share/nginx/html
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
