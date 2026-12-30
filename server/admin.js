import { migrate, pool, q } from './db.js'
const name = process.argv.slice(2).join(' ')
await migrate()
const rows = await q('UPDATE users SET is_admin = true WHERE key = $1 RETURNING id', [name.toLowerCase()])
console.log(rows.length ? name + ' теперь администратор' : 'Сначала зарегистрируйте этот ник на сайте')
await pool.end()
