#!/bin/sh
# Сборка и выкатка на сервер: npm run deploy. База лежит отдельно, в /var/lib/deutsch, и сборка её не трогает.
# Перед запуском останови npm run dev: у них общая папка .nuxt
set -e
cd "$(dirname "$0")/.."
[ ! -f .env ] || . ./.env # DEPLOY_HOST=пользователь@сервер
H=${DEPLOY_HOST:?впиши DEPLOY_HOST в .env}
O=${DEPLOY_DIR:-.output} # готовая сборка из другой папки
[ -n "$DEPLOY_DIR" ] || { npm test; npm run build; }
ssh "$H" 'test ! -f /var/lib/deutsch/app.db || systemctl start deutsch-backup'
rsync -rltz --delete "$O/" "$H:/opt/deutsch/"
# сброс забытого пароля лежит отдельно: cd /opt/deutsch-tools && DB_FILE=/var/lib/deutsch/app.db node scripts/password.mjs логин новый-пароль
ssh "$H" 'mkdir -p /opt/deutsch-tools/scripts /opt/deutsch-tools/server/utils'
rsync -t scripts/password.mjs "$H:/opt/deutsch-tools/scripts/"
rsync -t server/utils/pass.js "$H:/opt/deutsch-tools/server/utils/"
ssh "$H" 'chmod -R u=rwX,go=rX /opt/deutsch && systemctl restart deutsch && systemctl reload-or-restart caddy && sleep 3 && systemctl is-active deutsch caddy && curl -fsS -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/'
