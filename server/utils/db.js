import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

// Вся база в одном файле. На сервере путь задаёт DB_FILE, и файл должен лежать вне папки сборки
const file = process.env.DB_FILE === ':memory:' ? ':memory:' : resolve(process.env.DB_FILE || 'data/wortschatz.db')
mkdirSync(dirname(file), { recursive: true })
export const db = new DatabaseSync(file)
db.exec(`pragma journal_mode=wal; pragma busy_timeout=5000; pragma foreign_keys=on;
create table if not exists users(id integer primary key autoincrement, login text not null unique, pass text not null, at integer not null);
create table if not exists sessions(token text primary key, user_id integer not null references users on delete cascade, exp integer not null);
create table if not exists saves(user_id integer primary key references users on delete cascade, rev integer not null, data text not null, at integer not null);
create table if not exists shares(id text primary key, user_id integer not null references users on delete cascade, set_id text not null, data text not null, at integer not null, unique(user_id,set_id));
create table if not exists subs(endpoint text primary key, user_id integer not null references users on delete cascade, keys text not null, hour integer not null, tz text not null, site text not null, last integer not null default 0, wait integer not null default 0);
create table if not exists links(token text primary key, kind text not null, user_id integer not null references users on delete cascade, email text, exp integer not null);
create table if not exists meta(k text primary key, v text not null);`)
// почта для восстановления появилась позже самой таблицы
if (!db.prepare(`select 1 from pragma_table_info('users') where name='email'`).get()) db.exec('alter table users add column email text')
// до какого времени напоминание занято или отложено: тоже появилось позже
if (!db.prepare(`select 1 from pragma_table_info('subs') where name='wait'`).get()) db.exec('alter table subs add column wait integer not null default 0')
