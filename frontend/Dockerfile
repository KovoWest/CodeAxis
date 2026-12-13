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
