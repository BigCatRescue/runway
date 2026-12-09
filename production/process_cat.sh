#!/bin/bash
# Turn one cat's two Higgsfield clips into runway-ready media.
# usage: ./process_cat.sh <cat-id> <walk-in.mp4> <walk-out.mp4>
#   e.g. ./process_cat.sh cougar ~/Downloads/Cougar.mp4 ~/Downloads/Cougar2.mp4
# Writes ../media/<cat-id>-walk-in.mp4, -walk-out.mp4 (stacked colour + transparency) and -still.webp
set -e
ID=$1; IN=$2; OUT=$3
HERE=$(cd "$(dirname "$0")" && pwd)
MEDIA="$HERE/../media"
TMP=$(mktemp -d)
for pair in "in:$IN" "out:$OUT"; do
  dir=${pair%%:*}; src=${pair#*:}
  ffmpeg -v error -y -i "$src" -vf scale=1280:-2 -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -an "$TMP/$dir-src.mp4"
  NOSNAP=1 python3 "$HERE/whiten.py" "$TMP/$dir-src.mp4" "$TMP/$dir-flat.mp4"
  if [ "$dir" = in ]; then
    python3 "$HERE/matte.py" "$TMP/$dir-flat.mp4" "$MEDIA/$ID-walk-in.mp4" "$MEDIA/$ID-still.webp" first
  else
    python3 "$HERE/matte.py" "$TMP/$dir-flat.mp4" "$MEDIA/$ID-walk-out.mp4"
  fi
done
# standalone species page
NAME=$(echo "$ID" | sed -E 's/-/ /g; s/\b(.)/\u\1/g')
sed -e "s/__ID__/$ID/" -e "s/__NAME__/$NAME/" "$HERE/species-page-template.html" > "$HERE/../$ID.html"
rm -rf "$TMP"
echo "Done: media for $ID and $ID.html. Now add its media block and size to species-data.js."
