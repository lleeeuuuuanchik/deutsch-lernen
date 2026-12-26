import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

// Вся база в одном файле. На сервере путь задаёт DB_FILE, и файл должен лежать вне папки сборки
const file = resolve(process.env.DB_FILE || 'data/wortschatz.db')
mkdirSync(dirname(file), { recursive: true })
export const db = new DatabaseSync(file)
db.exec(`pragma journal_mode=wal; pragma busy_timeout=5000; pragma foreign_keys=on;
create table if not exists users(id integer primary key autoincrement, login text not null unique, pass text not null, at integer not null);
create table if not exists sessions(token text primary key, user_id integer not null references users on delete cascade, exp integer not null);
create table if not exists saves(user_id integer primary key references users on delete cascade, rev integer not null, data text not null, at integer not null);`)
