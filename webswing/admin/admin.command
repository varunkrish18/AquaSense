#!/bin/sh

basedir=$(dirname "$0")

cd $basedir

JAR_PATH="${basedir}/server/webswing-jetty-launcher.jar"
if [ ! -e "$JAR_PATH" ]; then
   JAR_PATH="${basedir}/../server/webswing-jetty-launcher.jar"
fi

java -jar "$JAR_PATH" -admin -j "${basedir}/jetty.properties"