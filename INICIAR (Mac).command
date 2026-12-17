#!/bin/bash
cd "$(dirname "$0")"
if ! command -v node >/dev/null; then
  echo "O Node.js nao esta instalado. Baixe em https://nodejs.org (versao LTS), instale e abra este arquivo de novo."
  open https://nodejs.org; read -p "Aperte Enter para fechar"; exit
fi
(sleep 1 && open http://localhost:3000) &
node server.js
