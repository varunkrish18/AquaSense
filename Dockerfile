FROM eclipse-temurin:21-jre

# Native X11/font libraries required by Java AWT/Swing & Webswing
RUN apt-get update && apt-get install -y --no-install-recommends \
    libxext6 \
    libxi6 \
    libxtst6 \
    libxrender1 \
    libpango-1.0-0 \
    fontconfig \
    fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

# Copy Webswing 26.2.1 runtime
COPY webswing/ /opt/webswing/

# Copy AquaSense Swing JAR and configuration
COPY AquaSenseDashboard.jar /opt/app/AquaSenseDashboard.jar
COPY webswing.config /opt/app/webswing.config

RUN mkdir -p /opt/webswing/logs /opt/webswing/datastore/dumps /opt/webswing/datastore/recordings

WORKDIR /opt/webswing

ENV PORT=8080 \
    WEBSWING_HOME=/opt/webswing \
    WEBSWING_JAVA_OPTS="-Xms64M -Xmx160M -XX:+UseSerialGC -Djava.net.preferIPv4Stack=true -Dwebswing.disableHttpSecurityHeaders=true -Dwebswing.cookieSameSite=None"

EXPOSE 8080

CMD ["sh", "-c", "exec java $WEBSWING_JAVA_OPTS -jar /opt/webswing/server/webswing-jetty-launcher.jar -h 0.0.0.0 -p ${PORT} -j /opt/webswing/jetty.properties -c /opt/app/webswing.config"]

