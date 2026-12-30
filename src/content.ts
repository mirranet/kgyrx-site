import data from './content/projects.json'
import type { Lang } from './i18n'
export const categories = ['DEVLOG', 'PROJECTS', 'PERSONAL', 'TECH', 'EVENTS']
export type Post = { slug: string; title: string; date: string; category: string; summary: string; image: string; body: string }
const files = import.meta.glob('./content/news/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const all: Post[] = Object.entries(files).map(([path, raw]) => {
  const [, head = '', ...rest] = raw.replace(/\r/g, '').split(/^---$/m)
  const meta = Object.fromEntries(head.trim().split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1).trim()] }))
  return { ...meta, slug: path.split('/').pop()!.replace('.md', ''), body: rest.join('---').trim() } as Post
}).sort((a, b) => b.date.localeCompare(a.date))
export const getPosts = (lang: Lang) => all.filter(p => !/\.(kk|en)$/.test(p.slug)).map(p => ({ ...p, ...all.find(x => x.slug === p.slug + '.' + lang), slug: p.slug }))
export const getProjects = (lang: Lang) => data.map(p => ({ ...p, ...p.i18n[lang] }))
export const fmt = (d: string, lang: Lang) => new Date(d + 'T12:00').toLocaleDateString({ ru: 'ru-RU', kk: 'kk-KZ', en: 'en-GB' }[lang], { day: 'numeric', month: 'long', year: 'numeric' })
