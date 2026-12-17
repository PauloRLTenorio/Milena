#!/bin/sh
# Gera o app e publica em https://paulorltenorio.github.io/Milena/ (ramo gh-pages).
set -e
cd "$(dirname "$0")"
python3 - <<'PY'
import json
v=json.load(open('ferramentas/vocabulario.json'))
app={'pranchas':[{'id':p['id'],'nome':p['nome'],'icone':p['icone'],'itens':[{k:i[k] for k in ('id','rotulo','classe','fala') if k in i} for i in p['itens']]} for p in v['pranchas']]}
json.dump(app,open('comunicar/src/app/vocabulario.json','w'),ensure_ascii=False,indent=1)
PY
(cd comunicar && NG_CLI_ANALYTICS=false npx ng build --base-href ./)
tmp=$(mktemp -d)
cp -R site/. "$tmp"
cd "$tmp"
git init -q -b gh-pages
git config user.name PauloRLTenorio
git config user.email PauloRLTenorio@users.noreply.github.com
git add -A
git commit -q -m "Publicação"
git push -qf https://github.com/PauloRLTenorio/Milena.git gh-pages
rm -rf "$tmp"
echo "Publicado: https://paulorltenorio.github.io/Milena/"
