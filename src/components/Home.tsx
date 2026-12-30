import { ReactNode, useState } from 'react'
import { Github, Mail, Send, Youtube, Gamepad2, MessageCircle, Music2, Joystick } from 'lucide-react'
import { useI18n } from '../i18n'
import { links } from '../config'
import { categories, fmt, getPosts, getProjects } from '../content'
type Cat = 'DEVLOG' | 'PROJECTS' | 'PERSONAL' | 'TECH' | 'EVENTS'
const icons = { Telegram: Send, Discord: MessageCircle, GitHub: Github, 'itch.io': Gamepad2, Steam: Joystick, YouTube: Youtube, TikTok: Music2, Email: Mail }
const Section = ({ id, no, title, children }: { id: string; no: string; title: string; children: ReactNode }) =>
  <section id={id} aria-labelledby={id + '-h'} className="reveal"><div className="head"><span aria-hidden>{no}</span><h2 id={id + '-h'}>{title}</h2></div>{children}</section>
export default function Home() {
  const { t, lang } = useI18n()
  const [cat, setCat] = useState('')
  const [copied, setCopied] = useState(false)
  const posts = getPosts(lang), projects = getProjects(lang)
  const list = posts.filter(p => !cat || p.category === cat)
  const active = Object.entries(links).filter(([, v]) => v && !v.startsWith('['))
  return <>
    <div className="hero">
      <div>
        <h1 data-text="KGYRX">KGYRX</h1>
        <p className="role">{t.role}</p>
        <p className="motto">{t.motto}</p>
        <p className="muted">{t.lead}</p>
        <div className="actions"><a className="btn solid" href="#projects">{t.toProjects}</a><a className="btn" href="#news">{t.toNews}</a></div>
      </div>
      <aside className="dossier" aria-label={t.status}>
        <div className="tab">{t.file}</div>
        <dl><dt>{t.status}</dt><dd>{t.statusV}</dd><dt>{t.current}</dt><dd>LOCALHOST</dd><dt>{t.place}</dt><dd>{t.placeV}</dd></dl>
      </aside>
    </div>
    <Section id="news" no="01" title={t.news.toUpperCase()}>
      <p className="muted">{t.newsSub}</p>
      <div className="filters">{['', ...categories].map(c => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)}>{c ? t[c as Cat] : t.all}</button>)}</div>
      <div className="feed">{list.map(p => <article key={p.slug}>
        <div className="meta"><time dateTime={p.date}>{fmt(p.date, lang)}</time><span>{t[p.category as Cat]}</span></div>
        <div>{p.image && <img src={p.image} alt="" loading="lazy" />}<h3>{p.title}</h3><p className="muted">{p.summary}</p></div>
        <a className="btn" href={'#/news/' + p.slug} aria-label={t.read + ': ' + p.title}>{t.read}</a>
      </article>)}{!list.length && <p className="muted">{t.empty}</p>}</div>
    </Section>
    <Section id="projects" no="02" title={t.projects.toUpperCase()}>
      <div className="gallery">{projects.map(p => <article className="project" key={p.id}>
        <Cover src={p.cover} />
        <div className="info"><span className="badge">{p.status}</span><h3>{p.title}</h3><p>{p.description}</p>
          <p className="muted">{p.genre}</p><ul className="tags">{p.tech.map(x => <li key={x}>{x}</li>)}</ul>
          <a className="btn solid" href={'#/project/' + p.id}>{t.more}</a></div>
      </article>)}</div>
    </Section>
    <Section id="about" no="03" title={t.about.toUpperCase()}>
      <div className="about"><div><p className="big">{t.me}</p>
        <p className="muted">{t.meMore}</p></div>
        <ul className="dirs">{t.dirs.split('|').map(d => <li key={d}>{d}</li>)}</ul></div>
    </Section>
    <Section id="contacts" no="04" title={t.contacts.toUpperCase()}>
      <p className="big">{t.contact}</p>
      {active.length ? <div className="actions">{active.map(([name, v]) => { const I = icons[name as keyof typeof icons]
        if (name === 'Discord' && !v.startsWith('http')) return <button className="btn" key={name} onClick={() => navigator.clipboard?.writeText(v).then(() => setCopied(true))}><I size={18} />Discord: {v} ({copied ? t.copied : t.copy})</button>
        return <a className="btn" key={name} href={name === 'Email' ? 'mailto:' + v : v} target="_blank" rel="noreferrer"><I size={18} />{name}</a> })}</div>
        : null}
    </Section>
  </>
}
export const Cover = ({ src }: { src: string }) => src ? <img className="cover" src={src} alt="LOCALHOST: ISP Simulator" /> :
  <div className="cover" role="img" aria-hidden="true">
    <svg viewBox="0 0 400 260"><path className="wire" d="M200 130L70 60M200 130L330 55M200 130L90 210M200 130L320 200H375" />
      {[[70,60],[330,55],[90,210],[320,200]].map(([x,y]) => <rect key={x} x={x-12} y={y-12} width="24" height="24" />)}
      <path className="hub" d="M200 98l32 32-32 32-32-32z" /></svg><span>127.0.0.1</span>
  </div>
