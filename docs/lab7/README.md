# ЛР7. Развёртывание приложения «Квитанция по квартплате»

Ветка `lab7-utilities-pwa` содержит два режима сборки. На [GitHub Pages](https://bar223.github.io/utilities-frontend/) приложение использует локальную коллекцию, картинки и видео. В локальной сети браузер обращается к Go API и MinIO через HTTPS-прокси Vite.

## GitHub Pages и локальная проверка PWA

```powershell
npm ci
npm test
npm run build:pages
npm run preview:pages
```

Адрес локального просмотра — `http://127.0.0.1:4173/utilities-frontend/`. Ветка публикуется через Actions после выбора **GitHub Actions** в **Settings → Pages → Build and deployment → Source**. Сборка лежит в `dist-pages`.

PWA регистрирует Service Worker только в режиме Pages. После первого полного открытия доступны оболочка, фильтрация, карточки и изображения без сети. MP4 воспроизводятся при доступности сети. Авторизация и запись доступны в сборке с подключённым сервером.

## HTTPS в локальной сети

В `utilities-backend` запустить Docker Desktop, выполнить `docker compose up -d --wait`, затем `go run ./cmd/migrate` и `go run ./cmd/utilities`. Последнюю команду оставить работающей. В `utilities-frontend` выполнить:

```powershell
npm ci
npm run build
ipconfig
npm run cert:lan -- 10.180.118.144
npm run serve:lan
```

Подставить текущий IPv4 Wi-Fi. Команда выпуска требует OpenSSL (в Windows подходит OpenSSL из Git for Windows). Сервер доступен на ноутбуке по `https://localhost:3443/` и в той же сети по `https://<IPv4>:3443/`. При смене IPv4 перевыпустить сертификат и перезапустить сервер.

Для доверенного HTTPS на устройстве импортировать только публичный `.lan-tls/ca.crt` как локальный корневой сертификат. Закрытые ключи остаются на ноутбуке, каталог исключён из Git. В Windows сертификат можно импортировать в хранилище текущего пользователя «Доверенные корневые центры сертификации». На iOS после установки профиля включить полное доверие корневому сертификату в настройках. В Android открыть установки сертификатов и выбрать «Сертификат центра сертификации». В управляемой сети или на управляемом телефоне доступные настройки могут отличаться.

Проверка с ноутбука через сертификат:

```powershell
curl.exe --noproxy '*' --ssl-no-revoke --cacert .lan-tls/ca.crt https://localhost:3443/api/utilities
```

Телефон и ноутбук должны находиться в одной сети Wi-Fi без изоляции клиентов. Если ноутбук открывает сайт, а телефон не подключается, проверить, допускает ли брандмауэр входящее соединение TCP 3443 из этой Wi-Fi сети.

Для остановки закрыть процессы через Ctrl+C. При необходимости остановить контейнеры через `docker compose stop` в бэкенде.

## Файлы для защиты

- `public/manifest.webmanifest`, `src/main.tsx` и `scripts/service-worker.js` — установка и офлайн-режим.
- `vite.config.ts`, `scripts/create-lan-cert.mjs`, `scripts/serve-lan.mjs` — разделение сборок, HTTPS и два маршрута прокси.
- `src/app/styles.css` — сетка плитки с колонками от 300 px, перестроение карточек в 640 и 960 px, адаптивность ленты и добавления.
- `src/app/store.ts` и `src/features/tariff-filter/TariffFilter.tsx` — сохранение применённого фильтра в Redux при переходе к услуге и обратно.
- [Проект StarUML](utilities-lab7.mdj) — схема «Развёртывание — ЛР7» и схемы из предыдущей версии проекта.
