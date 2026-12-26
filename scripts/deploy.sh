#!/bin/sh
# Сборка и выкатка на сервер: npm run deploy. База лежит отдельно, в /var/lib/deutsch, и сборка её не трогает.
# Перед запуском останови npm run dev: у них общая папка .nuxt
set -e
cd "$(dirname "$0")/.."
[ ! -f .env ] || . ./.env # DEPLOY_HOST=пользователь@сервер
H=${DEPLOY_HOST:?впиши DEPLOY_HOST в .env}
O=${DEPLOY_DIR:-.output} # готовая сборка из другой папки
npm test
[ -n "$DEPLOY_DIR" ] || npm run build
git describe --always --dirty --exclude "*" > "$O/REVISION" # какой код выложен: cat /opt/deutsch/REVISION
ssh "$H" 'test ! -f /var/lib/deutsch/app.db || systemctl start deutsch-backup'
# новая версия ложится рядом с рабочей, одинаковые файлы заново не качаются
rsync -rltz --delete --copy-dest=/opt/deutsch "$O/" "$H:/opt/deutsch-new/"
# сброс забытого пароля лежит отдельно: cd /opt/deutsch-tools && DB_FILE=/var/lib/deutsch/app.db node scripts/password.mjs логин новый-пароль
ssh "$H" 'mkdir -p /opt/deutsch-tools/scripts /opt/deutsch-tools/server/utils'
rsync -t scripts/password.mjs "$H:/opt/deutsch-tools/scripts/"
rsync -t server/utils/pass.js "$H:/opt/deutsch-tools/server/utils/"
# меняем местами и проверяем; не ответила за 20 секунд: возвращаем прежнюю
ssh "$H" 'set -e
chmod -R u=rwX,go=rX /opt/deutsch-new
ok() { for i in $(seq 20); do sleep 1; curl -fsS -o /dev/null http://127.0.0.1:3000/ 2>/dev/null && return 0; done; return 1; }
rm -rf /opt/deutsch-old; mv /opt/deutsch /opt/deutsch-old; mv /opt/deutsch-new /opt/deutsch
systemctl restart deutsch || true
if ok; then systemctl is-active deutsch caddy; echo "выложено: $(cat /opt/deutsch/REVISION)"
else journalctl -u deutsch -n 20 --no-pager; mv /opt/deutsch /opt/deutsch-bad; mv /opt/deutsch-old /opt/deutsch; systemctl restart deutsch; ok && echo "новая версия не запустилась, вернул прежнюю"; rm -rf /opt/deutsch-bad; exit 1; fi'
