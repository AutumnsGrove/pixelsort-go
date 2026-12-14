#!/usr/bin/env bash
# Rebuild the app icon from Autumn's photo: Pixelsort sorts it, the house generator renders the set.
#
#   web/icon/make.sh [path/to/homelab]
#
# The engine is deterministic, so the same photo and recipe always give the same sort. The rendered files in
# web/static are committed; nothing in the build runs this. It needs macOS (sips) and a homelab checkout for
# make_icons.sh, which defaults to the sibling ../homelab.
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$here/../.." && pwd)
homelab=${1:-$repo/../homelab}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

go run "$repo/cmd/pixelsort-go" render --in "$here/forest-square.jpg" --recipe "$here/recipe.json" --out "$work/sorted.png"
sips -z 512 512 "$work/sorted.png" --out "$work/512.png" >/dev/null
# A JPEG inside the SVG keeps the master (and favicon.svg, which is a copy of it) near 200 KB instead of 650.
sips -s format jpeg -s formatOptions 85 "$work/512.png" --out "$work/512.jpg" >/dev/null

data=$(base64 -i "$work/512.jpg" | tr -d '\n')
cat >"$here/master.svg" <<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#0a0908"/>
<image width="512" height="512" href="data:image/jpeg;base64,$data"/>
</svg>
SVG

"$homelab/scripts/make_icons.sh" "$here/master.svg" "$repo/web/static"
