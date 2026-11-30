#!/bin/bash
# Télécharge des illustrations générées : fetch_illus.sh nom=URL [nom=URL …]
# et les consigne dans assets/illustrations/registre.tsv (nom, URL, date).
cd "$(dirname "$0")/../assets/illustrations/raw" || exit 1
for pair in "$@"; do
  name="${pair%%=*}"; url="${pair#*=}"
  curl -sS --retry 3 -o "$name.png" -w "$name %{http_code}\n" "$url"
  printf "%s\t%s\t%s\n" "$name" "$url" "$(date -u +%F)" >> ../registre.tsv
done
