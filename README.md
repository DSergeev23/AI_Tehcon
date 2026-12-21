# AI TehCon

Публичный сайт AI TehCon: витрина услуг и готовых решений по AI-автоматизации бизнеса и интеграциям с 1С.

## Стек

- React 18;
- Vite;
- React Router;
- Tailwind CSS;
- Framer Motion;
- React Helmet Async.

Сайт является React/Vite-приложением. Контактная форма обрабатывается серверным PHP-скриптом, который размещается вместе со статической сборкой на виртуальном хостинге Timeweb.

## Адреса страниц и HTTP 404

Список страниц для основной карты сайта и генерации HTML находится в `scripts/site-pages.mjs`. Сборка проверяет наличие каждой страницы, уникальность заголовков и соответствие canonical адресу в карте. Новости формируются отдельно при публикации.

На Timeweb App Platform правила `.htaccess` не применяются. После публикации сборки с `partners/index.html`, `404.html` и переходами со старых адресов каталога отключите **SPA Fallback** в разделе «App Platform → приложение → Настройки → Настройки веб-сервера → Настроить» ([документация Timeweb](https://timeweb.cloud/docs/apps/reverse-proxy)). Иначе неизвестные адреса будут возвращать главную с HTTP 200.

После настройки проверьте, что `/partners/` отдаёт HTTP 200 с собственным canonical, а `/test-404-seo-xyz/` возвращает HTTP 404 с `noindex`. Для старых адресов каталога при публикации создаются HTML-переходы. Серверные редиректы 301 имеют приоритет, если они настроены в панели.

## Локальная разработка

Требуется Node.js 24 и npm.

```bash
npm ci
npm run dev
```

Production-сборка и локальный preview:

```bash
npm run build
npm run preview
```

## Проверка

```bash
npm run lint
npm run typecheck
npm run build
```

## Deployment

Production размещается на Timeweb.

GitHub Actions workflow `.github/workflows/deploy-timeweb.yml` вручную запускает проверки, собирает `dist/` и загружает его по FTP в `public_html/`.

Для workflow нужны GitHub Environment secrets:

- `FTP_HOST`;
- `FTP_USERNAME`;
- `FTP_PASSWORD`.

Не коммитьте `.env`, credentials, FTP-доступы и содержимое `dist/`.

## Контактная форма

Форма отправляет JSON на `/api/contact.php`. Скрипт использует почтовый агент Timeweb через PHP `mail()` и отправляет заявки на `hello@ai-tehcon.ru`.

Перед публикацией убедитесь в панели Timeweb, что ящик `hello@ai-tehcon.ru` создан и домен имеет корректные SPF, DKIM и DMARC-записи. Пароль ящика в проекте не используется и не хранится.

Локальный Vite-сервер PHP не выполняет: полноценную проверку отправки нужно проводить после публикации на Timeweb.

## Внешние сервисы

- Google Analytics — web analytics;
- Yandex Metrika — web analytics.

Изменения формы, аналитики, SEO, маршрутов и deployment требуют отдельной проверки перед публикацией.
