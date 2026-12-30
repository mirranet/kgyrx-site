import { FormEvent, useEffect, useState } from 'react'
import { useI18n } from '../i18n'
const words = {
  ru: ['Комментарии', 'Имя', 'Комментарий', 'Отправить', 'Войти', 'Регистрация', 'Выйти', 'Пароль (от 8 символов)', 'Пока нет комментариев.', 'Отправлено на проверку.', 'гость', 'на проверке', 'Одобрить', 'Удалить'],
  kk: ['Пікірлер', 'Аты', 'Пікір', 'Жіберу', 'Кіру', 'Тіркелу', 'Шығу', 'Құпиясөз (кемінде 8 таңба)', 'Әзірге пікір жоқ.', 'Тексеруге жіберілді.', 'қонақ', 'тексерілуде', 'Мақұлдау', 'Жою'],
  en: ['Comments', 'Name', 'Comment', 'Send', 'Log in', 'Sign up', 'Log out', 'Password (8+ characters)', 'No comments yet.', 'Sent for review.', 'guest', 'pending', 'Approve', 'Delete']
}
const errors: Record<string, [string, string, string]> = {
  slow: ['Слишком часто, подождите немного.', 'Тым жиі, сәл күтіңіз.', 'Too many attempts, please wait.'],
  bot: ['Подождите пару секунд и отправьте снова.', 'Бірнеше секунд күтіп, қайта жіберіңіз.', 'Wait a few seconds and send again.'],
  short: ['Проверьте длину полей: имя 2–30, пароль от 8, текст до 1000.', 'Өрістердің ұзындығын тексеріңіз: аты 2–30, құпиясөз 8+, мәтін 1000-ға дейін.', 'Check lengths: name 2–30, password 8+, text up to 1000.'],
  taken: ['Это имя занято.', 'Бұл есім бос емес.', 'This name is taken.'],
  wrong: ['Неверное имя или пароль.', 'Аты немесе құпиясөз қате.', 'Wrong name or password.'],
  twice: ['Такой комментарий уже отправлен.', 'Мұндай пікір жіберілген.', 'This comment was already sent.'],
  net: ['Сервер комментариев недоступен.', 'Пікір сервері қолжетімсіз.', 'The comment server is unavailable.']
}
type Data = { list: { id: number; name: string; text: string; approved: number; created: number; member: number }[]; me: { name: string; admin: number } | null; form: string }
async function api(url: string, method = 'GET', body?: object) {
  const r = await fetch('./api/' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
  const json = await r.json()
  if (!r.ok) throw new Error(json.error)
  return json
}
export default function Comments({ term }: { term: string }) {
  const { lang } = useI18n(), w = words[lang]
  const [data, setData] = useState<Data>()
  const [mode, setMode] = useState<'' | 'login' | 'register'>('')
  const [msg, setMsg] = useState('')
  const [f, setF] = useState({ name: '', text: '', password: '', website: '' })
  const field = (k: keyof typeof f) => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) })
  const fail = (e: Error) => setMsg(e.message in errors ? e.message : 'net')
  const load = () => api('comments/' + term).then(setData).catch(fail)
  useEffect(() => { setData(undefined); setMsg(''); load() }, [term])
  const run = (p: Promise<unknown>) => p.then(load).catch(fail)
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setMsg('')
    try {
      if (mode) { await api(mode, 'POST', f); setMode(''); setF({ ...f, password: '' }) }
      else { const r = await api('comments/' + term, 'POST', { ...f, form: data?.form }); setF({ ...f, text: '' }); if (r.pending) setMsg('pending') }
      await load()
    } catch (err) { fail(err as Error) }
  }
  const me = data?.me
  return <section className="comments"><h2>{w[0]}</h2>
    {data && !data.list.length && <p className="muted">{w[8]}</p>}
    {data?.list.map(c => <article key={c.id}>
      <b>{c.name}</b> <small>{!c.member && w[10] + ', '}{new Date(c.created).toLocaleDateString(lang)}{!c.approved && ', ' + w[11]}</small>
      <p>{c.text}</p>
      {!!me?.admin && <>{!c.approved && <button onClick={() => run(api('admin/' + c.id, 'POST'))}>{w[12]}</button>}<button onClick={() => run(api('admin/' + c.id, 'DELETE'))}>{w[13]}</button></>}
    </article>)}
    <div className="auth">{me ? <><b>{me.name}</b><button onClick={() => run(api('logout', 'POST'))}>{w[6]}</button></>
      : (['', 'login', 'register'] as const).map((m, i) => <button key={m} aria-pressed={mode === m} onClick={() => { setMode(m); setMsg('') }}>{[w[10], w[4], w[5]][i]}</button>)}</div>
    <form onSubmit={submit}>
      {!me && <input required maxLength={30} aria-label={w[1]} placeholder={w[1]} {...field('name')} />}
      {mode && !me ? <input required type="password" minLength={8} maxLength={100} aria-label={w[7]} placeholder={w[7]} {...field('password')} />
        : <textarea required maxLength={1000} rows={4} aria-label={w[2]} placeholder={w[2]} {...field('text')} />}
      <input className="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" {...field('website')} />
      <button className="btn solid">{mode && !me ? w[mode === 'login' ? 4 : 5] : w[3]}</button>
    </form>
    <p role="status">{msg === 'pending' ? w[9] : errors[msg]?.[['ru', 'kk', 'en'].indexOf(lang)]}</p>
  </section>
}
