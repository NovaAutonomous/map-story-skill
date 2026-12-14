#!/bin/zsh
# cut.sh <raw.png> <out.png> : trim a transparent Flow prop to its visible pixels (+8 px pad)
B=$(magick "$1" -alpha extract -threshold 8% -format %@ info:)
magick "$1" -crop "$B" +repage -bordercolor none -border 8 "$2"
magick identify -format "%f %wx%h\n" "$2"
