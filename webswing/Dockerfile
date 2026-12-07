FROM redhat/ubi9

RUN dnf install -y \
    libXext \
    libXi \
    libXtst \
    libXrender \
    pango \
    gnupg2 \
    socat \
    java-17-openjdk
	
RUN dnf update glibc

COPY . /opt/webswing/

ENV WEBSWING_HOME=/opt/webswing \
	WEBSWING_OPTS="-h 0.0.0.0 -j /opt/webswing/jetty.properties -serveradmin -pfa /opt/webswing/admin/webswing-admin.properties -adminctx /admin -aw admin/webswing-admin-server.war" \
	WEBSWING_JAVA_OPTS="-Xmx256M -Djava.net.preferIPv4Stack=true -Dwebswing.admin.url=http://localhost:8080/admin"

WORKDIR /opt/webswing

RUN mkdir -p /opt/webswing/logs/

RUN mkdir -p /etc/service/webswing && \
    echo "#!/bin/sh" > /etc/service/webswing/run && \
	echo "cd $WEBSWING_HOME" >> /etc/service/webswing/run && \
	echo "exec $JAVA_HOME/bin/java \$WEBSWING_JAVA_OPTS -jar $WEBSWING_HOME/server/webswing-jetty-launcher.jar \$WEBSWING_OPTS" >> /etc/service/webswing/run && \
    chmod +x /etc/service/webswing/run

EXPOSE 8080

# Optional Xvfb: install Xvfb, xvfb-run and xauth in this image,
# then uncomment the Xvfb launch line below.
RUN echo "#!/bin/sh" > ./start.sh && \
#     echo "exec xvfb-run -a /etc/service/webswing/run" >> ./start.sh && \
    echo "exec /etc/service/webswing/run" >> ./start.sh && \
    chmod +x ./start.sh

CMD ./start.sh
