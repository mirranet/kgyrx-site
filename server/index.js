import express from 'express'
import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { migrate, q } from './db.js'

const app = express(), secret = process.env.SESSION_SECRET, month = 30 * 864e5
if (!secret || secret.length < 32 || secret.startsWith('replace-')) throw new Error('Задайте SESSION_SECRET: случайная строка от 32 символов')
const proxies = Number(process.env.TRUST_PROXY ?? (process.env.RENDER ? 1 : 0))
if (proxies) app.set('trust proxy', proxies)
app.disable('x-powered-by')

let ready
const ensure = () => ready ??= migrate()
  .then(() => q("DELETE FROM rate_hits WHERE at < now() - interval '1 day'"))
  .catch(e => { ready = undefined; throw e })

app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin' })
  if (req.secure) res.set('Strict-Transport-Security', 'max-age=31536000')
  next()
})
app.get('/healthz', (req, res) => res.send('ok')) // без базы, чтобы не будить Neon
app.use('/api', async (req, res, next) => {
  if (req.method !== 'GET' && req.get('sec-fetch-site') === 'cross-site') return res.status(403).json({ error: 'denied' })
  await ensure(); next()
}, express.json({ limit: '10kb' }))

const fail = (res, error, code = 400) => res.status(code).json({ error })
const sign = t => createHmac('sha256', secret).update(t).digest('hex')
const str = v => typeof v === 'string' ? v.replaceAll('\0', '').trim() : ''
const derive = promisify(scrypt)
const slug = /^[a-z0-9-]{1,80}$/

const limit = (kind, max, minutes) => async (req, res, next) => {
  const key = sign(kind + req.ip) // IP в открытом виде не хранится
  await q('DELETE FROM rate_hits WHERE key = $1 AND at < now() - make_interval(mins => $2)', [key, minutes])
  const [{ n }] = await q('SELECT count(*)::int AS n FROM rate_hits WHERE key = $1', [key])
  if (n >= max) return fail(res, 'slow', 429)
  await q('INSERT INTO rate_hits (key) VALUES ($1)', [key]); next()
}
const token = req => /(?:^|; )sid=([a-f0-9]{64})/.exec(req.headers.cookie ?? '')?.[1]
const user = async req => token(req) ? (await q('SELECT u.id, u.name, u.is_admin AS admin FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires > now()', [sign(token(req))]))[0] : undefined
const cookie = req => ({ httpOnly: true, sameSite: 'lax', secure: req.secure, path: '/' })
async function login(req, res, id) {
  const sid = randomBytes(32).toString('hex')
  await q('DELETE FROM sessions WHERE expires < now()')
  await q("INSERT INTO sessions VALUES ($1, $2, now() + interval '30 days')", [sign(sid), id])
  res.cookie('sid', sid, { ...cookie(req), maxAge: month }).json({ ok: true })
}
const byName = async name => (await q('SELECT * FROM users WHERE key = $1', [name.toLowerCase()]))[0]

app.post('/api/register', limit('reg', 5, 60), async (req, res) => {
  const name = str(req.body?.name), pass = String(req.body?.password ?? '')
  if (name.length < 2 || name.length > 30 || pass.length < 8 || pass.length > 100) return fail(res, 'short')
  const salt = randomBytes(16).toString('hex'), hash = (await derive(pass, salt, 64)).toString('hex')
  const [row] = await q('INSERT INTO users (name, key, salt, hash) VALUES ($1, $2, $3, $4) ON CONFLICT (key) DO NOTHING RETURNING id', [name, name.toLowerCase(), salt, hash])
  if (!row) return fail(res, 'taken')
  await login(req, res, row.id)
})
app.post('/api/login', limit('log', 10, 15), async (req, res) => {
  const u = await byName(str(req.body?.name)), pass = String(req.body?.password ?? '').slice(0, 100)
  const hash = await derive(pass, u?.salt ?? 'none', 64)
  if (!u || !timingSafeEqual(hash, Buffer.from(u.hash, 'hex'))) return fail(res, 'wrong', 401)
  await login(req, res, u.id)
})
app.post('/api/logout', async (req, res) => {
  if (token(req)) await q('DELETE FROM sessions WHERE token_hash = $1', [sign(token(req))])
  res.clearCookie('sid', cookie(req)).json({ ok: true })
})

app.get('/api/comments/:post', async (req, res) => {
  if (!slug.test(req.params.post)) return fail(res, 'short')
  const me = await user(req), now = String(Date.now())
  const list = await q('SELECT id, name, text, approved, (extract(epoch FROM created) * 1000)::float8 AS created, user_id IS NOT NULL AS member FROM comments WHERE post = $1 AND (approved OR $2) ORDER BY id', [req.params.post, !!me?.admin])
  res.json({ list, me: me ?? null, form: now + '.' + sign('form' + now) })
})
app.post('/api/comments/:post', limit('com', 5, 5), async (req, res) => {
  const me = await user(req), b = req.body ?? {}, text = str(b.text), name = me ? me.name : str(b.name)
  const [time = '', mac] = String(b.form).split('.')
  if (b.website || mac !== sign('form' + time) || Date.now() - Number(time) < 3000) return fail(res, 'bot')
  if (!slug.test(req.params.post) || !text || text.length > 1000 || name.length < 2 || name.length > 30) return fail(res, 'short')
  if (!me && await byName(name)) return fail(res, 'taken')
  if ((await q("SELECT 1 FROM comments WHERE text = $1 AND created > now() - interval '1 day'", [text])).length) return fail(res, 'twice')
  // Гостевые комментарии со ссылками ждут проверки
  const approved = !!me || !/(https?:|www\.|t\.me|\.(ru|com|net|org|kz|io)\b)/i.test(text + name)
  await q('INSERT INTO comments (post, user_id, name, text, approved) VALUES ($1, $2, $3, $4, $5)', [req.params.post, me?.id ?? null, name, text, approved])
  res.json({ pending: !approved })
})
const admin = async (req, res, next) => (await user(req))?.admin ? next() : fail(res, 'denied', 403)
const validId = (req, res, next) => /^\d{1,9}$/.test(req.params.id) ? next() : fail(res, 'short')
app.get('/api/admin/ip', admin, (req, res) => res.json({ ip: req.ip, secure: req.secure }))
app.post('/api/admin/:id', admin, validId, async (req, res) => { await q('UPDATE comments SET approved = true WHERE id = $1', [req.params.id]); res.json({ ok: true }) })
app.delete('/api/admin/:id', admin, validId, async (req, res) => { await q('DELETE FROM comments WHERE id = $1', [req.params.id]); res.json({ ok: true }) })

app.use(express.static(fileURLToPath(new URL('../dist', import.meta.url))))
app.use((err, req, res, next) => {
  const code = err.status ?? 503
  if (code >= 500) console.error('Ошибка:', err.message)
  res.status(code).json({ error: code >= 500 ? 'net' : 'short' })
})
const port = process.env.PORT || 3000
app.listen(port, '0.0.0.0', () => console.log('http://localhost:' + port))
ensure().then(() => console.log('База готова')).catch(e => console.error('База недоступна:', e.message))
