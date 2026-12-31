#!/bin/sh
# Monta o aplicativo da TV (public/tv.apk). Precisa de: aapt apksigner zipalign dalvik-exchange libandroid-23-java (apt) e Java.
# A chave de assinatura fica fora do repositório: CHAVE=/caminho/chave.jks SENHA=... sh app-tv/monta.sh
set -e
cd "$(dirname "$0")"; J=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}; O=$(mktemp -d); mkdir -p "$O/c"
javac -nowarn -source 8 -target 8 -bootclasspath "$J" -d "$O/c" src/app/sobreviva/tv/*.java
aapt package -f -M AndroidManifest.xml -S res -I "$J" --min-sdk-version 23 --target-sdk-version 29 -F "$O/a.apk"
dalvik-exchange --dex --min-sdk-version=23 --output="$O/classes.dex" "$O/c"
(cd "$O" && aapt add -k a.apk classes.dex >/dev/null)
zipalign -f 4 "$O/a.apk" "$O/b.apk"
apksigner sign --v4-signing-enabled false --ks "$CHAVE" --ks-pass env:SENHA --out ../public/tv.apk "$O/b.apk"
rm -rf "$O"; ls -l ../public/tv.apk
