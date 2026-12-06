#!/usr/bin/env bash
# Downloads the Pexels photos listed in photo-sources.csv into tools/photos/ (not committed).
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p photos
tail -n +2 photo-sources.csv | cut -d, -f1 | while read -r id; do
  [ -s "photos/$id.jpg" ] && continue
  curl -fsSL "https://images.pexels.com/photos/$id/pexels-photo-$id.jpeg?auto=compress&cs=tinysrgb&w=1800" -o "photos/$id.jpg"
  echo "got $id"
done
