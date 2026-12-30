import pg from 'pg'
import { readdirSync, readFileSync } from 'node:fs'

const url = process.env.DATABASE_URL
if (!url) throw new Error('Не задан DATABASE_URL (см. .env.example)')
export const pool = new pg.Pool({ connectionString: url.replace('sslmode=require', 'sslmode=verify-full'), max: 5, connectionTimeoutMillis: 15000, idleTimeoutMillis: 30000 })
// Neon закрывает простаивающие соединения: это не должно ронять сервер
pool.on('error', e => console.error('Соединение с базой разорвано:', e.message))
export const q = async (sql, params) => (await pool.query(sql, params)).rows

export async function migrate() {
  const dir = new URL('./migrations/', import.meta.url), c = await pool.connect()
  try {
    await c.query('BEGIN')
    await c.query('SELECT pg_advisory_xact_lock(727001)')
    await c.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY)')
    for (const name of readdirSync(dir).filter(f => f.endsWith('.sql')).sort()) {
      if ((await c.query('SELECT 1 FROM schema_migrations WHERE name = $1', [name])).rowCount) continue
      await c.query(readFileSync(new URL(name, dir), 'utf8'))
      await c.query('INSERT INTO schema_migrations VALUES ($1)', [name])
    }
    await c.query('COMMIT')
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {})
    throw e
  } finally { c.release() }
}
