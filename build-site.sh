#!/usr/bin/env bash
set -euo pipefail
mkdir -p dist
cp *.html manifest.webmanifest sw.js _headers robots.txt sitemap.xml dist/
cp -R js icons files dist/
split -b 20m -d -a 2 dist/js/voice/base-q5.bin dist/js/voice/base-q5.bin.part-
rm -f dist/js/voice/base-q5.bin
