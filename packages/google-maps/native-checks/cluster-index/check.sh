#!/bin/sh
# Runs the Kotlin ClusterIndex's checks on the JVM (with the Kotlin compiler Gradle has cached), then
# compares its nodes at every zoom with the Swift copy's (ios/ClusterIndex.swift, the same file as
# the Apple Maps engine's). Needs a JDK, swiftc and a Gradle cache holding Kotlin 2.2.
set -eu
cd "$(dirname "$0")/../.."
cache="${GRADLE_USER_HOME:-$HOME/.gradle}/caches/modules-2/files-2.1"
jar() { find "$cache/$1" -name "$2" 2>/dev/null | grep -v sources | head -1; }
stdlib=$(jar org.jetbrains.kotlin/kotlin-stdlib 'kotlin-stdlib-2.2.*.jar')
compiler="$(jar org.jetbrains.kotlin/kotlin-compiler-embeddable 'kotlin-compiler-embeddable-2.2.*.jar'):$stdlib:$(jar org.jetbrains.kotlin/kotlin-script-runtime 'kotlin-script-runtime-2.2.*.jar'):$(jar org.jetbrains.kotlin/kotlin-daemon-embeddable 'kotlin-daemon-embeddable-2.2.*.jar'):$(jar org.jetbrains.kotlinx/kotlinx-coroutines-core-jvm 'kotlinx-coroutines-core-jvm-*.jar'):$(jar org.jetbrains/annotations 'annotations-*.jar')"
if [ -z "$stdlib" ]; then echo "No Kotlin 2.2 in the Gradle cache: build an Android app once first." >&2; exit 1; fi
mkdir -p .build
java -cp "$compiler" org.jetbrains.kotlin.cli.jvm.K2JVMCompiler -no-stdlib -no-reflect -nowarn -cp "$stdlib" \
  -d .build/cluster-index-kt android/src/main/java/com/margelo/nitro/googlemaps/ClusterIndex.kt native-checks/cluster-index/ClusterIndexCheck.kt
java -cp ".build/cluster-index-kt:$stdlib" com.margelo.nitro.googlemaps.ClusterIndexCheckKt
java -cp ".build/cluster-index-kt:$stdlib" com.margelo.nitro.googlemaps.ClusterIndexCheckKt dump > .build/cluster-index-kt.txt
swiftc -O -o .build/cluster-index-dump ios/ClusterIndex.swift native-checks/cluster-index-dump/main.swift
.build/cluster-index-dump > .build/cluster-index-swift.txt
if ! cmp -s .build/cluster-index-kt.txt .build/cluster-index-swift.txt; then
  echo "FAIL: ClusterIndex.kt and ClusterIndex.swift merge differently:" >&2
  diff .build/cluster-index-kt.txt .build/cluster-index-swift.txt | head -20 >&2
  exit 1
fi
echo "ClusterIndex: Kotlin and Swift draw the same $(wc -l < .build/cluster-index-kt.txt | tr -d ' ') nodes across zooms 0-16"
