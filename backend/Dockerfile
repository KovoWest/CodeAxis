# 역할: Java API를 테스트·패키징한 뒤 non-root JRE 컨테이너에서 실행한다.
# 수정 위치: Java/Maven 이미지와 JAR 경로는 여기, DB 값은 compose/env, HTTP 포트는 application 설정에서 수정한다.
# 연결 흐름: 저장소 루트 컨텍스트 → Maven verify → 실행 JAR → JRE
# 전체 수정 지도와 실행 점검은 docs/CODE_GUIDE.md를 참고하세요.

FROM maven:3.9.11-eclipse-temurin-17 AS build
WORKDIR /app
COPY backend/pom.xml .
COPY backend/src ./src
COPY shared /shared
RUN mvn -B verify
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN addgroup -S campus && adduser -S campus -G campus && mkdir -p /app/data && chown campus:campus /app/data
COPY --from=build /app/target/campuscode-api-0.1.0.jar app.jar
USER campus
VOLUME /app/data
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
