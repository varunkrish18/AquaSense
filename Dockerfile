FROM eclipse-temurin:21-jre

# Native X11/font libraries required by Java AWT/Swing & Webswing
RUN apt-get update && apt-get install -y --no-install-recommends \
    libxext6 \
    libxi6 \
    libxtst6 \
    libxrender1 \
    fontconfig \
    fonts-dejavu-core \
    && rm -rf /var/lib/apt/lists/*

# Copy extracted Webswing distribution into /opt/webswing
# Download Webswing from https://www.webswing.org/en/downloads and extract into ./webswing/
COPY webswing/ /opt/webswing/

# Copy AquaSense Swing JAR and configuration
COPY AquaSenseDashboard.jar /opt/app/AquaSenseDashboard.jar
COPY webswing.config /opt/app/webswing.config

WORKDIR /opt/webswing

ENV PORT=8080 \
    WEBSWING_HOME=/opt/webswing \
    WEBSWING_JAVA_OPTS="-Xmx512M -Djava.net.preferIPv4Stack=true"

EXPOSE 8080

CMD ["sh", "-c", "exec java $WEBSWING_JAVA_OPTS -jar /opt/webswing/server/webswing-jetty-launcher.jar -h 0.0.0.0 -p ${PORT} -c /opt/app/webswing.config"]
