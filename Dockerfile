# ============================================================
# MentiJEE Backend — Multi-Stage Dockerfile
# ============================================================
# Stage 1: Build the JAR using Maven
# Stage 2: Run the JAR on a minimal JRE image
# ============================================================

# ── STAGE 1: Build ───────────────────────────────────────────
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /app

# Copy Maven wrapper and pom first (leverages Docker layer cache)
# so dependencies are only re-downloaded when pom.xml changes
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./

# Make mvnw executable and download dependencies (cached layer)
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B

# Copy source code
COPY src ./src

# Build the JAR, skip tests (tests run in CI separately)
RUN ./mvnw package -DskipTests -B

# ── STAGE 2: Run ─────────────────────────────────────────────
FROM eclipse-temurin:21-jre-alpine AS runtime

# Create a non-root user for security
RUN addgroup -S mentijee && adduser -S mentijee -G mentijee

WORKDIR /app

# Copy the built JAR from the builder stage
COPY --from=builder /app/target/Backend-0.0.1-SNAPSHOT.jar app.jar

# Change ownership to non-root user
RUN chown mentijee:mentijee app.jar

USER mentijee

# Expose the application port (default 8081, overridden by PORT env var)
EXPOSE 8081

# JVM tuning for containers:
#   -XX:+UseContainerSupport      — respect container memory limits
#   -XX:MaxRAMPercentage=75.0     — use up to 75% of container RAM for heap
#   -Djava.security.egd=...       — faster startup for Tomcat (entropy source)
ENTRYPOINT ["java", \
  "-XX:+UseContainerSupport", \
  "-XX:MaxRAMPercentage=75.0", \
  "-Djava.security.egd=file:/dev/./urandom", \
  "-jar", "app.jar"]
