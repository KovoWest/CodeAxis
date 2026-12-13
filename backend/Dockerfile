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
