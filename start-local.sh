#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
JAVA17_BIN="/Library/Java/JavaVirtualMachines/openjdk-17.jdk/Contents/Home/bin/java"
JAR_PATH="$SCRIPT_DIR/backend/target/ticket-invoice-1.0.0.jar"

if [ -x "$JAVA17_BIN" ]; then
    JAVA_CMD="$JAVA17_BIN"
else
    JAVA_CMD="java"
fi

if [ ! -f "$JAR_PATH" ]; then
    echo "未找到 JAR 包，请先在 backend 目录执行 mvn package"
    exit 1
fi

cd "$SCRIPT_DIR"
exec "$JAVA_CMD" -jar "$JAR_PATH" "$@"
