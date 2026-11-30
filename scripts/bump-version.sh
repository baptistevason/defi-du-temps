#!/bin/sh
# Usage : scripts/bump-version.sh 20261201a  (remplace le ?v= dans tous les fichiers HTML)
[ -z "$1" ] && echo "Donne un numéro de version" && exit 1
sed -i -E "s/\?v=[0-9]{8}[a-z]/?v=$1/g" *.html
echo "Version : $1"
