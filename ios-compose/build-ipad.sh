#!/bin/bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
if [ "$(uname -s)" != Darwin ]; then
  echo 'Este paso requiere macOS con Xcode; puede ejecutarse en un runner remoto.' >&2
  exit 1
fi
command -v xcodegen >/dev/null || { echo 'Falta XcodeGen: instalar con brew install xcodegen.' >&2; exit 1; }
cd "$ROOT/iosApp"
xcodegen generate
xcodebuild -project RastroIPad.xcodeproj -scheme RastroIPad -configuration Debug \
  -sdk iphoneos -destination 'generic/platform=iOS' \
  -derivedDataPath "$ROOT/build/apple-device" CODE_SIGNING_ALLOWED=NO build
PACKAGE="$(mktemp -d "$ROOT/build/package.XXXXXX")"
mkdir "$PACKAGE/Payload"
cp -R "$ROOT/build/apple-device/Build/Products/Debug-iphoneos/RastroIPad.app" "$PACKAGE/Payload/"
cd "$PACKAGE"
zip -qry "$ROOT/build/RASTRO-iPad-unsigned.ipa" Payload
echo "Paquete sin firmar: $ROOT/build/RASTRO-iPad-unsigned.ipa"
