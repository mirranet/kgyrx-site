import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Layout from './components/Layout'
import Home, { Cover } from './components/Home'
import { fmt, getPosts, getProjects } from './content'
import { Ctx, Lang, dicts, useI18n } from './i18n'
import Comments from './components/Comments'
import './style.css'
function Body({ text }: { text: string }) {
  return <>{text.split(/\n{2,}/).map((b, i) => b.startsWith('## ') ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}>{b}</p>)}</>
}
function App() {
  const { t, lang } = useI18n()
  const posts = getPosts(lang), projects = getProjects(lang)
  const [hash, setHash] = useState(location.hash)
  useEffect(() => { const f = () => setHash(location.hash); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  const [, type, id] = hash.startsWith('#/') ? hash.split('/') : []
  const post = type === 'news' ? posts.find(p => p.slug === id) : undefined
  const project = type === 'project' ? projects.find(p => p.id === id) : undefined
  useEffect(() => {
    document.title = (post?.title ?? project?.title ?? t.role) + ' — KGYRX'
    if (type) scrollTo({ top: 0, behavior: 'instant' }); else if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('seen')), { threshold: .05 })
    document.querySelectorAll('.reveal').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [hash])
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  return <Layout>{!type ? <Home /> : <article className="page">
    <a className="btn" href={type === 'news' ? '#news' : '#projects'}>{t.back}</a>
    {post ? <><p className="meta"><time>{fmt(post.date, lang)}</time><span>{t[post.category as 'DEVLOG']}</span></p><h1>{post.title}</h1>{post.image && <img src={post.image} alt="" />}<Body text={post.body} /><Comments term={'news/' + post.slug} /></>
    : project ? <><h1>{project.title}</h1><Cover src={project.cover} /><p>{project.description}</p><p>{t.genre}: {project.genre}<br />{t.engine}: {project.engine}<br />{t.status}: {project.status}</p></>
    : <h1>{t.missing}</h1>}
  </article>}</Layout>
}
function Root() {
  const [lang, set] = useState<Lang>(() => { try { const l = localStorage.getItem('lang'); if (l && l in dicts) return l as Lang } catch {} return 'ru' })
  const setLang = (l: Lang) => { set(l); try { localStorage.setItem('lang', l) } catch {} }
  return <Ctx.Provider value={{ lang, setLang }}><App /></Ctx.Provider>
}
createRoot(document.getElementById('root')!).render(<StrictMode><Root /></StrictMode>)
