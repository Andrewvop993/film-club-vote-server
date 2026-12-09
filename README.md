# Film Club Vote Web

Панель для анонимного рейтингового голосования за фильмы в киноклубе. Позволяет создавать сессии, добавлять фильмы и ставить оценки от 1 до 10.

[Открыть панель](https://andrewvop993.github.io/film-club-vote-server/) · [Сервер](https://github.com/Andrewvop993/film-club-vote-server) · [Документация API](https://andrewvop993.github.io/film-club-vote-server/docs/)

## Как начать

Образ сервера — `ghcr.io/andrewvop993/film-club-vote-server:latest`.

1. Запустите контейнер с Docker.

    ```bash
    docker run --rm -p 8005:8005 ghcr.io/andrewvop993/film-club-vote-server:latest
2. Откройте панель ведущего на том же компьютере.

3. Введите http://127.0.0.1:8005 и нажмите Подключить. Адрес сохранится в браузере после успешного подключения.

4. Создайте сессию (например, «Пятничный показ»), добавьте фильмы и оцените их от 1 до 10.

## Локальная разработка
Нужен Node.js 22.12 или новее.

    ``` bash
    # В корне проекта (сервер)
    npm ci
    npm run dev

    # В папке web (фронтенд)
    cd web
    npm ci
    npm run dev
   
Сборка фронтенда находится в web/dist/.
На Pull Request GitHub Actions запускает отдельные проверки Tests и ESLint для сервера и фронтенда. Публикация из main собирает приложение и отправляет web/dist в GitHub Pages, а также публикует Docker-образ в ghcr.io.
