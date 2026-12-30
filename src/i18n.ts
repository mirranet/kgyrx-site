import { createContext, useContext } from 'react'
const ru = {
  news: 'Новости', projects: 'Проекты', about: 'Обо мне', contacts: 'Контакты', menu: 'Меню', up: 'Наверх', lang: 'Язык',
  role: 'Независимая разработчица игр и программистка', motto: 'Строю миры, пишу код, создаю впечатления.',
  lead: 'Создаю игры, экспериментирую с технологиями и превращаю идеи в работающие проекты.',
  toProjects: 'МОИ ПРОЕКТЫ', toNews: 'ПОСЛЕДНИЕ НОВОСТИ', read: 'Читать далее', more: 'Подробнее', all: 'ВСЕ', back: 'Назад',
  file: 'ДОСЬЕ № KGX-01', status: 'СТАТУС', statusV: 'НЕЗАВИСИМАЯ РАЗРАБОТЧИЦА', current: 'ТЕКУЩИЙ ПРОЕКТ', place: 'МЕСТОПОЛОЖЕНИЕ', placeV: 'КАЗАХСТАН',
  newsSub: 'Последние события из моего цифрового мира.', empty: 'В этой категории пока нет записей.', missing: 'Запись не найдена',
  me: 'Я независимая разработчица видеоигр и программистка.',
  meMore: 'Интересуюсь программированием, игровой разработкой, информационной безопасностью, компьютерными технологиями и дизайном. Люблю экспериментировать, изучать новое и создавать собственные проекты.',
  dirs: 'РАЗРАБОТКА ИГР|ПРОГРАММИРОВАНИЕ|КИБЕРБЕЗОПАСНОСТЬ|СЕТЕВАЯ ИНЖЕНЕРИЯ|ТВОРЧЕСКИЕ ПРОЕКТЫ',
  contact: 'Есть идея, предложение или желание поработать вместе? Буду рада пообщаться.', copy: 'скопировать', copied: 'скопировано',
  genre: 'Жанр', engine: 'Движок', comments: 'Комментарии', noComments: 'Комментарии пока не подключены.',
  DEVLOG: 'РАЗРАБОТКА', PROJECTS: 'ПРОЕКТЫ', PERSONAL: 'ЛИЧНОЕ', TECH: 'ТЕХНОЛОГИИ', EVENTS: 'СОБЫТИЯ'
}
export type Dict = typeof ru
const kk: Dict = {
  news: 'Жаңалықтар', projects: 'Жобалар', about: 'Мен туралы', contacts: 'Байланыс', menu: 'Мәзір', up: 'Жоғары', lang: 'Тіл',
  role: 'Тәуелсіз ойын әзірлеуші және бағдарламашы', motto: 'Әлемдер құрамын, код жазамын, әсер сыйлаймын.',
  lead: 'Ойындар жасаймын, технологиялармен тәжірибе жасаймын және идеяларды жұмыс істейтін жобаларға айналдырамын.',
  toProjects: 'МЕНІҢ ЖОБАЛАРЫМ', toNews: 'СОҢҒЫ ЖАҢАЛЫҚТАР', read: 'Толығырақ оқу', more: 'Толығырақ', all: 'БАРЛЫҒЫ', back: 'Артқа',
  file: 'ІСҚАҒАЗ № KGX-01', status: 'МӘРТЕБЕ', statusV: 'ТӘУЕЛСІЗ ӘЗІРЛЕУШІ', current: 'АҒЫМДАҒЫ ЖОБА', place: 'ОРНАЛАСҚАН ЖЕРІ', placeV: 'ҚАЗАҚСТАН',
  newsSub: 'Менің цифрлық әлемімдегі соңғы оқиғалар.', empty: 'Бұл санатта әзірге жазба жоқ.', missing: 'Жазба табылмады',
  me: 'Мен тәуелсіз бейнеойын әзірлеуші және бағдарламашымын.',
  meMore: 'Бағдарламалау, ойын әзірлеу, ақпараттық қауіпсіздік, компьютерлік технологиялар және дизайн қызықтырады. Тәжірибе жасағанды, жаңаны үйренгенді және өз жобаларымды құрғанды ұнатамын.',
  dirs: 'ОЙЫН ӘЗІРЛЕУ|БАҒДАРЛАМАЛАУ|КИБЕРҚАУІПСІЗДІК|ЖЕЛІЛІК ИНЖЕНЕРИЯ|ШЫҒАРМАШЫЛЫҚ ЖОБАЛАР',
  contact: 'Идеяңыз, ұсынысыңыз немесе бірге жұмыс істегіңіз келе ме? Сөйлесуге қуаныштымын.', copy: 'көшіру', copied: 'көшірілді',
  genre: 'Жанры', engine: 'Қозғалтқыш', comments: 'Пікірлер', noComments: 'Пікірлер әзірге қосылмаған.',
  DEVLOG: 'ӘЗІРЛЕУ', PROJECTS: 'ЖОБАЛАР', PERSONAL: 'ЖЕКЕ', TECH: 'ТЕХНОЛОГИЯ', EVENTS: 'ОҚИҒАЛАР'
}
const en: Dict = {
  news: 'News', projects: 'Projects', about: 'About', contacts: 'Contacts', menu: 'Menu', up: 'Back to top', lang: 'Language',
  role: 'Independent Game Developer & Programmer', motto: 'Building worlds, writing code, creating experiences.',
  lead: 'I make games, experiment with technology and turn ideas into working projects.',
  toProjects: 'MY PROJECTS', toNews: 'LATEST NEWS', read: 'Read more', more: 'Details', all: 'ALL', back: 'Back',
  file: 'FILE № KGX-01', status: 'STATUS', statusV: 'INDEPENDENT DEVELOPER', current: 'CURRENT PROJECT', place: 'LOCATION', placeV: 'KAZAKHSTAN',
  newsSub: 'The latest from my digital world.', empty: 'No posts in this category yet.', missing: 'Post not found',
  me: 'I am an independent video game developer and programmer.',
  meMore: 'I am interested in programming, game development, information security, computer technology and design. I like to experiment, learn new things and build my own projects.',
  dirs: 'GAME DEVELOPMENT|PROGRAMMING|CYBERSECURITY|NETWORK ENGINEERING|CREATIVE PROJECTS',
  contact: 'Have an idea, an offer or want to work together? I would be glad to talk.', copy: 'copy', copied: 'copied',
  genre: 'Genre', engine: 'Engine', comments: 'Comments', noComments: 'Comments are not connected yet.',
  DEVLOG: 'DEVLOG', PROJECTS: 'PROJECTS', PERSONAL: 'PERSONAL', TECH: 'TECH', EVENTS: 'EVENTS'
}
export const dicts = { ru, kk, en }
export type Lang = keyof typeof dicts
export const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'ru', setLang: () => {} })
export function useI18n() { const c = useContext(Ctx); return { ...c, t: dicts[c.lang] } }
