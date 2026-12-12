#!/usr/bin/env bash
set -euo pipefail
umask 022

repository=/var/www/pks/git/repository.git
site=/var/www/pks/site

exec 9>/var/www/pks/git/publish.lock
flock -n 9 || exit 0

git -C "$repository" fetch --no-tags --no-recurse-submodules origin refs/heads/main:refs/heads/main
revision=$(git -C "$repository" rev-parse refs/heads/main)
release="$site/releases/$revision"

if [[ -f "$site/current/index.html" && $(readlink "$site/current") == "releases/$revision" ]]; then
    exit 0
fi

git -C "$repository" ls-tree -r "$revision:dist" |
    awk '$2 != "blob" || ($1 != "100644" && $1 != "100755") { exit 1 }'

staging=$(mktemp -d "$site/.publish.XXXXXX")
trap 'rm -rf -- "$staging"' EXIT
if [[ ! -d "$release" ]]; then
    mkdir "$staging/files"
    git -C "$repository" archive "$revision:dist" | tar -x -C "$staging/files"
    test -s "$staging/files/index.html"
    mv -T -- "$staging/files" "$release"
fi

test -s "$release/index.html"
ln -s "releases/$revision" "$staging/current"
mv -Tf -- "$staging/current" "$site/current"
printf 'Published %s\n' "$revision"
