# Stage 1: Build Spring Boot fat JAR (includes ../frontend into classpath:/static)
FROM maven:3.9.9-eclipse-temurin-17 AS builder
WORKDIR /app

COPY backend/pom.xml ./backend/pom.xml
RUN mvn -f backend/pom.xml -B dependency:go-offline

COPY frontend ./frontend
COPY backend ./backend
RUN mvn -f backend/pom.xml -B clean package -DskipTests

# Stage 2: Minimal runtime image
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

COPY --from=builder /app/backend/target/ticket-invoice-1.0.0.jar app.jar

# Render uses PORT (default 10000), Hugging Face Spaces uses 7860, local defaults to 8080
ENV PORT=8080
ENV JAVA_OPTS="-Xms128m -Xmx384m"
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/app.jar"]
