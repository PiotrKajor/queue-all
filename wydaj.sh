#!/bin/sh
# Paczki do wydania: każda ma w środku folder queue-all/, tak jak oczekują Decky i Millennium.
set -e
cd "$(dirname "$0")"
rm -rf release && mkdir -p release/tmp
for co in decky millennium; do
  cp -r $co release/tmp/queue-all
  (cd release/tmp && zip -qr ../queue-all-$co.zip queue-all)
  rm -rf release/tmp/queue-all
done
rmdir release/tmp
ls -la release
