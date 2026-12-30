import { ReactNode, useEffect, useState } from 'react'
import { ArrowUp, Menu, X } from 'lucide-react'
import { Lang, useI18n } from '../i18n'
import Particles from './Particles'
export default function Layout({ children }: { children: ReactNode }) {
  const { t, lang, setLang } = useI18n()
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  useEffect(() => { const f = () => setUp(scrollY > 600); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  return <>
    <Particles />
    <header className="nav">
      <a className="logo" href="#top">KG<b>Y</b>RX</a>
      <div className="langs" role="group" aria-label={t.lang}>{([['ru', 'РУС'], ['kk', 'ҚАЗ'], ['en', 'ENG']] as [Lang, string][]).map(([l, n]) => <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{n}</button>)}</div>
      <button className="burger" aria-label={t.menu} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      <nav className={open ? 'open' : ''}>{(['news', 'projects', 'about', 'contacts'] as const).map(id => <a key={id} href={'#' + id} onClick={() => setOpen(false)}>{t[id]}</a>)}</nav>
    </header>
    <main id="top">{children}</main>
    {up && <button className="up" aria-label={t.up} onClick={() => scrollTo({ top: 0 })}><ArrowUp /></button>}
  </>
}
