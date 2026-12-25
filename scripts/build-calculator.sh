#!/bin/sh
# Run after npm ci in the sibling Adhikar checkout. Keep the site's optimised media.
set -eu
cd "$(dirname "$0")/.."
source_dir=$(cd "${1:-../adhikar-calculator}" && pwd)
target="$PWD/public/adhikar-calculator/dist"
work=$(mktemp -d "${TMPDIR:-/tmp}/kamdhenu-calculator.XXXXXX")
trap 'rm -rf "$work"' EXIT
for file in src package.json index.html vite.config.js tsconfig.json; do
  cp -R "$source_dir/$file" "$work/"
done
ln -s "$source_dir/node_modules" "$work/node_modules"
patch -s -d "$work" -p1 < scripts/calculator.patch
cat src/app/brand.css scripts/calculator-theme.css >> "$work/src/styles/tokens.css"
npm --prefix "$work" run build
cp -R "$work/dist/" "$target/"
for file in "$target"/assets/*.js "$target"/assets/*.css; do
  if [ ! -f "$work/dist/assets/$(basename "$file")" ]; then rm "$file"; fi
done
