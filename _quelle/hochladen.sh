#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

: "${HOST:?HOST fehlt}" "${BENUTZER:?BENUTZER fehlt}" "${PFAD:?PFAD fehlt}"
port="${PORT:-22}"
ordner="${PFAD#/}"
ordner="${ordner%/}"

if ! [[ "$ordner" =~ ^([A-Za-z0-9._-]+/)*httpdocs(/[A-Za-z0-9._-]+)*$ ]] || [[ "/$ordner/" == *"/../"* ]]; then
  echo "Abbruch: PFAD liegt nicht in httpdocs."
  exit 1
fi
test -s index.html

arbeit="$(mktemp -d)"
trap 'rm -rf "$arbeit"' EXIT
git ls-files | grep -vE '^(\.git|_quelle/|CNAME$|README\.md$)' | LC_ALL=C sort > "$arbeit/liste"

if grep -qvE '^[A-Za-z0-9._/-]+$' "$arbeit/liste"; then
  echo "Abbruch: Dateiname mit Sonderzeichen."
  exit 1
fi

verbinden=(ssh -p "$port" -o BatchMode=yes -o ConnectTimeout=20)
if [ -n "${SCHLUESSEL:-}" ]; then verbinden+=(-i "$SCHLUESSEL" -o IdentitiesOnly=yes); fi
if [ -n "${BEKANNT:-}" ]; then verbinden+=(-o "UserKnownHostsFile=$BEKANNT"); fi
verbinden+=("$BENUTZER@$HOST")
merker=".hochgeladen-${ordner//\//_}"

"${verbinden[@]}" "test -d '$ordner' && touch '$merker' && cat '$merker'" | LC_ALL=C sort > "$arbeit/alt"
LC_ALL=C comm -23 "$arbeit/alt" "$arbeit/liste" > "$arbeit/weg"
anzahl="$(wc -l < "$arbeit/weg" | tr -d ' ')"
if [ "$anzahl" -gt 50 ]; then
  echo "Abbruch: $anzahl Dateien würden gelöscht."
  exit 1
fi

tar -czf - --mode='u=rw,go=r' -T "$arbeit/liste" | "${verbinden[@]}" "umask 022 && cd '$ordner' && tar -xzf -"

if [ "$anzahl" -gt 0 ]; then
  "${verbinden[@]}" "cd '$ordner' && while IFS= read -r datei; do case \"/\$datei/\" in */../*|//*) ;; *) rm -f -- \"\$datei\" ;; esac; done" < "$arbeit/weg"
fi
"${verbinden[@]}" "cat > '$merker'" < "$arbeit/liste"

xargs sha256sum < "$arbeit/liste" | tr -d '*' | awk '{print $1, $2}' > "$arbeit/hier"
"${verbinden[@]}" "cd '$ordner' && xargs sha256sum" < "$arbeit/liste" | awk '{print $1, $2}' > "$arbeit/dort"
cmp "$arbeit/hier" "$arbeit/dort"
echo "$(wc -l < "$arbeit/liste" | tr -d ' ') Dateien hochgeladen und verglichen, $anzahl entfernt."
