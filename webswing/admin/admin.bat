@echo off
cd %~dp0

set "JAR_PATH=server\webswing-jetty-launcher.jar"
if not exist "%JAR_PATH%" (
   set "JAR_PATH=..\%JAR_PATH%"
)

java -jar %JAR_PATH% -admin -j jetty.properties