# KGYRX
React + TypeScript + Vite, сервер Express, база PostgreSQL (Neon).

## Локальный запуск (Node.js 22)
1. `npm install`
2. Скопируйте `.env.example` в `.env`, впишите `DATABASE_URL` и `SESSION_SECRET`.
3. В первом терминале `npm run server`, во втором `npm run dev`.

Для разработки заведите в Neon отдельную ветку (Branch) и используйте её адрес, чтобы не трогать боевую базу.

## 1. GitHub
Создайте на github.com пустой репозиторий (без README и .gitignore). Затем в папке проекта:

    git init
    git add .
    git status
    git commit -m "KGYRX site"
    git branch -M main
    git remote add origin https://github.com/ВАШ_ЛОГИН/ИМЯ.git
    git push -u origin main

Перед commit проверьте по `git status`, что там нет `.env`, `server/data`, `node_modules`.

## 2. Neon
neon.com → New Project (регион в Европе) → Connect → скопируйте строку подключения.
Замените `sslmode=require` на `sslmode=verify-full`. Таблицы создадутся сами при первом запуске.

## 3. Перенос старых данных (если есть server/data/site.db)
Сделайте копию файла, впишите в `.env` адрес боевой базы Neon и выполните `npm run migrate:sqlite`
(другой путь: `npm run migrate:sqlite -- путь\к\site.db`). Исходный файл не изменяется, повторный запуск не создаёт дублей.

## 4. Render
New → Web Service → подключите репозиторий.

| Поле | Значение |
|---|---|
| Runtime | Node |
| Region | Тот же, что у Neon, или ближайший |
| Build Command | `npm ci --include=dev && npm run build` |
| Start Command | `npm start` |
| Instance Type | Free |
| Health Check Path (Advanced) | `/healthz` |

## 5. Переменные окружения на Render
- `DATABASE_URL`: строка из Neon.
- `SESSION_SECRET`: случайная строка (команда есть в `.env.example`). Смена значения разлогинит всех.

`PORT` и `RENDER` Render задаёт сам.

## 6. Первый запуск
1. В Logs должно появиться «База готова».
2. Откройте сайт, новость, отправьте гостевой комментарий.
3. Зарегистрируйтесь. На компьютере с боевым `DATABASE_URL` в `.env`: `npm run admin -- ВашНик`.
4. Откройте `https://ваш-сайт.onrender.com/api/admin/ip`. `secure` должен быть `true`, а `ip` совпадать с вашим внешним IP.
   Если IP чужой, добавьте переменную `TRUST_PROXY=2` (при необходимости 3) и проверьте снова.
5. Проверьте выход, вход, одобрение и удаление комментария.
6. Верните в `.env` адрес ветки для разработки.

## Ограничения бесплатных тарифов
Render засыпает после 15 минут без запросов и просыпается около минуты; 750 часов в месяц; консоли нет.
Neon: 1 ГБ, 100 CU-часов и 5 ГБ трафика в месяц, засыпает после 5 минут простоя. При исчерпании лимитов сервис приостанавливается.
Условия меняются: проверяйте render.com/docs/free и neon.com/pricing.

## Контент
Новости: `src/content/news/имя.md`, переводы `имя.kk.md` и `имя.en.md`. Проекты: `src/content/projects.json`.
Ссылки: `src/config.ts`. Тексты: `src/i18n.ts`. После изменений: commit и push, Render соберёт сайт заново.
