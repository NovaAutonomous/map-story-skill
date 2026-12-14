#!/bin/zsh
# new_story.sh <folder-name>   e.g. ./new_story.sh m7-suez   -> ../m7-suez, a fresh map-kit project from template/
set -e; cd ${0:A:h}; [ -z "$1" ] && { echo "usage: ./new_story.sh <folder>"; exit 1; }
D=../$1; [ -e "$D" ] && { echo "$D exists"; exit 1; }
rsync -a template/ "$D/"; sed -i '' "s/\"slug\": \"[^\"]*\"/\"slug\": \"$1\"/" "$D/story.json"
echo "made $D -> edit story.json + script.txt, then follow SKILL.md"
