// Переносит пользователей и комментарии из SQLite в PostgreSQL. SQLite открывается только на чтение.
import { DatabaseSync } from 'node:sqlite'
import { existsSync } from 'node:fs'
import { migrate, pool } from '../server/db.js'

const file = process.argv[2] ?? 'server/data/site.db'
if (!existsSync(file)) throw new Error('Файл не найден: ' + file)
const old = new DatabaseSync(file, { readOnly: true })
await migrate()
const c = await pool.connect()
let users = 0, comments = 0
try {
  await c.query('BEGIN')
  const ids = new Map()
  for (const u of old.prepare('SELECT * FROM users').all()) {
    const added = await c.query('INSERT INTO users (name, key, salt, hash, is_admin) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (key) DO NOTHING', [u.name, u.key, u.salt, u.hash, !!u.admin])
    users += added.rowCount
    const found = (await c.query('SELECT id, hash FROM users WHERE key = $1', [u.key])).rows[0]
    if (found.hash !== u.hash) throw new Error(`Ник «${u.name}» уже занят другим аккаунтом в PostgreSQL. Ничего не перенесено.`)
    ids.set(u.id, found.id)
  }
  for (const m of old.prepare('SELECT * FROM comments ORDER BY id').all()) {
    const r = await c.query(`INSERT INTO comments (post, user_id, name, text, approved, created)
      SELECT $1::text, $2::int, $3::text, $4::text, $5::boolean, $6::timestamptz
      WHERE NOT EXISTS (SELECT 1 FROM comments WHERE post = $1 AND name = $3 AND text = $4 AND created = $6)`,
    [m.post, ids.get(m.user) ?? null, m.name, m.text, !!m.approved, new Date(m.created)])
    comments += r.rowCount
  }
  await c.query('COMMIT')
  console.log(`Перенесено: пользователей ${users}, комментариев ${comments}. Сессии не переносятся: войдите заново.`)
} catch (e) { await c.query('ROLLBACK'); throw e } finally { c.release(); await pool.end(); old.close() }
