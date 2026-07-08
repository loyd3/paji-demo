# 使用 DaoCloud 镜像加速（Docker Hub 不可达时）
ARG MAVEN_IMAGE=docker.m.daocloud.io/library/maven:3.9-eclipse-temurin-17-alpine
ARG JRE_IMAGE=docker.m.daocloud.io/library/eclipse-temurin:17-jre-alpine

FROM ${MAVEN_IMAGE} AS build
WORKDIR /build

COPY pom.xml .
COPY paji-common/paji-common-core/pom.xml paji-common/paji-common-core/
COPY paji-gateway/pom.xml paji-gateway/
COPY paji-auth/pom.xml paji-auth/
COPY paji-modules/paji-business/pom.xml paji-modules/paji-business/
COPY paji-modules/paji-system/pom.xml paji-modules/paji-system/

RUN mvn dependency:go-offline -B -pl paji-gateway -am || true

COPY paji-common paji-common
COPY paji-gateway paji-gateway
COPY paji-auth paji-auth
COPY paji-modules/paji-business paji-modules/paji-business
COPY paji-modules/paji-system paji-modules/paji-system

ARG MODULE=paji-gateway
RUN mvn package -pl ${MODULE} -am -DskipTests -B

FROM ${JRE_IMAGE}
WORKDIR /app
ARG JAR_PATH=paji-gateway/target/paji-gateway-1.0.0.jar
COPY --from=build /build/${JAR_PATH} app.jar

ENV JAVA_OPTS="-Xms256m -Xmx512m"
EXPOSE 8080 9200 9201 9202
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
