#!/usr/bin/env bash
# Moves our npm packages under one name, @cybertechmind. Run it once, on the computer where you can sign in to npm:
#   bash <(curl -fsSL https://raw.githubusercontent.com/moovendhan-v/Md2Magic/main/scripts/npm-move.sh)
# npm can't rename a package. So this publishes the newest version of each one again under its new name, lets GitHub
# publish the next versions, and leaves a note at the old name. The old names go on working.
# It can be run again: what is done already is left as it is. DRY=1 only shows what would happen.
set -uo pipefail
export npm_config_registry=https://registry.npmjs.org/
npm() { npx -y npm@11 "$@"; }

# old name, new name, repository, workflow. "-" is a package that has its name already.
LIST="
md2magic-mcp   md2magic         Md2Magic    publish-npm.yml
md2slides-mcp  md2magic-slides  md2-slides  publish.yml
md2arch-mcp    md2magic-arch    md2arcch    publish.yml
md2db          md2magic-db      md2db       publish-npm.yml
md2api         md2magic-api     md2api      publish-npm.yml
md2video       md2magic-video   md2video    publish-npm.yml
-              md2magic-image   md2image    publish-npm.yml
"
DRY=${DRY:-}
WORK=$(mktemp -d) && trap 'rm -rf "$WORK"' EXIT
code() { curl -sS --retry 3 -o /dev/null -w '%{http_code}' "https://registry.npmjs.org/$1"; }
say() { printf '\n\033[1m%s\033[0m\n' "$*"; }

if [ -z "$DRY" ]; then
  npm whoami 2>/dev/null || npm login || { echo "Please sign in to npm, then run this again."; exit 1; }
fi
echo "When npm asks in the browser, choose not to be asked again for five minutes."

PROBLEMS=""
# From 3, so that npm can still ask questions on the keyboard.
while read -r old name repo file <&3; do
  [ -n "$old" ] || continue
  new="@cybertechmind/$name"
  fresh=""
  say "$new"
  if [ "$old" != - ] && [ "$(code "$new")" = 404 ]; then
    mkdir "$WORK/$name"
    if ! (
      cd "$WORK/$name" || exit 1
      npm pack "$old@latest" --silent > /dev/null && tar -xzf ./*.tgz || exit 1
      # Only the names change. The command without the @cybertechmind is added beside the old ones.
      NEW="$new" SHORT="$name" node -e '
        const fs = require("fs"), at = "package/package.json", p = JSON.parse(fs.readFileSync(at, "utf8"));
        p.name = process.env.NEW;
        p.bin = { ...p.bin, [process.env.SHORT]: Object.values(p.bin)[0] };
        delete p.scripts;
        fs.writeFileSync(at, JSON.stringify(p, null, 2) + "\n");'
      npm publish ./package --access public --ignore-scripts ${DRY:+--dry-run}
    ); then PROBLEMS="$PROBLEMS\n  $new was not published"; continue; fi
    fresh=1
  else
    echo "It is on npm already."
  fi
  if [ -n "$DRY" ]; then echo "Would let moovendhan-v/$repo publish it with $file"; [ "$old" = - ] || echo "Would leave a note at $old"; continue; fi

  # Not into a file or a pipe: npm asks for the second factor only where it can talk to a person.
  # npm knows a new package only after a moment, so that one is tried again.
  trusted=""
  for try in $([ -n "$fresh" ] && echo 1 2 3 || echo 1); do
    npm trust github "$new" --repo "moovendhan-v/$repo" --file "$file" --allow-publish --yes && trusted=1 && break
    [ -z "$fresh" ] || [ "$try" = 3 ] || { echo "Once more in 15 seconds"; sleep 15; }
  done
  if [ -z "$trusted" ]; then
    if [ -n "$fresh" ]; then PROBLEMS="$PROBLEMS\n  $new: GitHub may not publish it yet"; else echo "If npm says that this is set already, all is well."; fi
  fi
  [ "$old" = - ] || npm deprecate "$old" "Moved to $new" || PROBLEMS="$PROBLEMS\n  $old has no note yet"
  sleep 2
done 3<<< "$LIST"

if [ -n "$PROBLEMS" ]; then say "Not everything is done. Run it once more for:"; printf '%b\n' "${PROBLEMS#\\n}"; exit 1; fi
say "Done. All packages: https://www.npmjs.com/org/cybertechmind"
