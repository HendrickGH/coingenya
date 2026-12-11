#!/usr/bin/env bash
# Procesa las fotografías curadas en `images/` hacia `images-optimizado/`
# usando ImageMagick (`magick`) con formato AVIF q62 y variantes responsivas
# 480 / 960 px (adaptado del pipeline de Casa Alta).
#
# Uso:
#   bash tools/process-images.sh
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SRC_DIR="$ROOT_DIR/images"
OUT_DIR="$ROOT_DIR/images-optimizado"

AVIF_Q="${AVIF_Q:-62}"
MAX_EDGE="${MAX_EDGE:-2000}"
WIDTHS="${WIDTHS:-480 960}"
MIN_GAIN="${MIN_GAIN:-1.1}"

if ! command -v magick >/dev/null 2>&1; then
  echo "Error: ImageMagick ('magick') no está instalado en PATH." >&2
  exit 1
fi

if [ ! -d "$SRC_DIR" ]; then
  echo "Error: no existe el directorio fuente $SRC_DIR" >&2
  exit 1
fi

rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

TMP_INDEX="$(mktemp)"
trap 'rm -f "$TMP_INDEX"' EXIT

count=0
total_orig=0
total_avif=0

while IFS= read -r -d '' src; do
  rel="${src#"$SRC_DIR/"}"
  dir_rel="$(dirname "$rel")"
  filename="$(basename "$rel")"
  slug="${filename%.*}"

  out_subdir="$OUT_DIR/$dir_rel"
  mkdir -p "$out_subdir"
  base="$out_subdir/$slug"

  # AVIF principal (borde largo máximo 2000 px, sin metadata EXIF)
  magick "$src" -auto-orient -resize "${MAX_EDGE}x${MAX_EDGE}>" -strip -quality "$AVIF_Q" "$base.avif"

  read -r sw sh <<< "$(magick identify -format '%w %h' "$src")"
  read -r fw fh <<< "$(magick identify -format '%w %h' "$base.avif")"
  slong=$(( sw > sh ? sw : sh ))

  orig_bytes="$(wc -c < "$src" | tr -d '[:space:]')"
  avif_bytes="$(wc -c < "$base.avif" | tr -d '[:space:]')"
  total_orig=$((total_orig + orig_bytes))
  total_avif=$((total_avif + avif_bytes))
  count=$((count + 1))

  entries="${fw}:${slug}.avif"

  for w in $WIDTHS; do
    if awk -v s="$slong" -v w="$w" -v g="$MIN_GAIN" 'BEGIN{exit !(s > w*g)}'; then
      vf="$base-$w.avif"
      magick "$src" -auto-orient -resize "${w}x${w}>" -strip -quality "$AVIF_Q" "$vf"
      read -r vw _vh <<< "$(magick identify -format '%w %h' "$vf")"
      entries="$entries,${vw}:${slug}-${w}.avif"
    fi
  done

  key="${dir_rel}/${slug}"
  printf '%s|%s|%s|%s\n' "$key" "$fw" "$fh" "$entries" >> "$TMP_INDEX"
done < <(find "$SRC_DIR" -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.jfif' -o -iname '*.webp' \) -print0 | sort -z)

# Generar manifest.json para sync-images.mjs
INDEX_FILE="$TMP_INDEX" MANIFEST_PATH="$OUT_DIR/manifest.json" node <<'NODE'
const { readFileSync, writeFileSync } = require("node:fs");

const lines = readFileSync(process.env.INDEX_FILE, "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter(Boolean);

const images = {};
for (const line of lines) {
  const [key, widthStr, heightStr, entriesStr] = line.split("|");
  const variants = entriesStr
    .split(",")
    .map((pair) => {
      const [w, file] = pair.split(":");
      return [Number(w), file];
    })
    .sort((a, b) => a[0] - b[0]);

  images[key] = {
    width: Number(widthStr),
    height: Number(heightStr),
    variants,
  };
}

writeFileSync(
  process.env.MANIFEST_PATH,
  JSON.stringify({ generatedAt: new Date().toISOString(), images }, null, 2) + "\n",
);
NODE

echo "process-images: $count imágenes procesadas"
awk -v o="$total_orig" -v a="$total_avif" 'BEGIN {
  if (o > 0) {
    printf "  originales: %.2f MB -> AVIF primarios: %.2f MB (%.1f%% ahorro)\n", o/1048576, a/1048576, (o-a)*100/o
  }
}'
echo "  peso total con variantes: $(du -sh "$OUT_DIR" | cut -f1)"
