import './style.css';
import { getServerUrl, setServerUrl } from './storage.js';
import { api } from './api.js';

const app = document.getElementById('app');

// --- Модальные окна ---
function showModal(title, contentHtml, onConfirm, confirmText = 'Сохранить') {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
    <div class="modal">
      <h3>${title}</h3>
      <div>${contentHtml}</div>
      <div class="modal-actions">
        <button class="secondary" id="modal-cancel">Отмена</button>
        ${onConfirm ? `<button id="modal-ok">${confirmText}</button>` : ''}
      </div>
    </div>
  `;
    document.body.appendChild(overlay);

    if (document.getElementById('modal-cancel')) {
        document.getElementById('modal-cancel').onclick = () => overlay.remove();
    }

    if (onConfirm) {
        document.getElementById('modal-ok').onclick = () => {
            const result = onConfirm();
            if (result !== false) overlay.remove();
        };
    }
}

// --- Экраны ---
function renderConnectScreen(error = '') {
    const savedUrl = getServerUrl();
    const defaultUrl = savedUrl && savedUrl.startsWith('http') ? savedUrl : 'http://localhost:8005';

    app.innerHTML = `
    <div class="container" style="max-width: 500px; margin-top: 10vh;">
      <h1 style="text-align: center; margin-bottom: 2rem;">Киноклуб</h1>
      <div class="card">
        <p>Введите адрес сервера для подключения:</p>
        <input type="text" id="server-url" placeholder="http://localhost:8005" value="${defaultUrl}" />
        <button id="connect-btn" style="width: 100%;">Подключить</button>
        ${error ? `<p class="error" style="text-align: center;">${error}</p>` : ''}
      </div>
    </div>
  `;

    document.getElementById('connect-btn').addEventListener('click', async () => {
        const url = document.getElementById('server-url').value.trim();
        if (!url) return;
        try {
            setServerUrl(url);
            await api.getSessions();
            renderApp();
        } catch (e) {
            renderConnectScreen(`Не удалось подключиться: ${e.message}`);
        }
    });
}

function renderApp() {
    app.innerHTML = `
    <div class="container">
      <div class="flex justify-between" style="margin-bottom: 2rem;">
        <h1>Киноклуб</h1>
        <button class="secondary" id="disconnect-btn">Отключиться</button>
      </div>
      <div class="card">
        <h3>Создать новую сессию</h3>
        <div class="flex">
          <input type="text" id="session-title" placeholder="Название (например: Пятничный показ)" style="margin-bottom: 0;" />
          <button id="create-session-btn">Создать</button>
        </div>
        <p id="error-msg" class="error"></p>
      </div>
      <div id="sessions-list"></div>
    </div>
  `;

    document.getElementById('disconnect-btn').addEventListener('click', () => {
        setServerUrl('');
        renderConnectScreen();
    });

    document.getElementById('create-session-btn').addEventListener('click', async () => {
        const title = document.getElementById('session-title').value.trim();
        if (!title) return;
        try {
            await api.createSession(title);
            document.getElementById('session-title').value = '';
            document.getElementById('error-msg').textContent = '';
            await loadSessions();
        } catch (e) {
            document.getElementById('error-msg').textContent = e.message;
        }
    });

    loadSessions();
}

async function loadSessions() {
    const list = document.getElementById('sessions-list');
    if (!list) return;
    try {
        const sessions = await api.getSessions();
        if (sessions.length === 0) {
            list.innerHTML = '<p style="text-align: center; color: var(--text-muted);">Пока нет ни одной сессии.</p>';
            return;
        }

        list.innerHTML = sessions.map(s => `
      <div class="card flex justify-between">
        <div>
          <h3 style="margin-bottom: 0.25rem;">${s.title}</h3>
          <span class="film-meta">${s.status === 'closed' ? 'Завершена' : 'Идёт голосование'}</span>
        </div>
        <button class="session-btn" data-id="${s.id}">${s.status === 'closed' ? 'Результаты' : 'Открыть'}</button>
      </div>
    `).join('');

        document.querySelectorAll('.session-btn').forEach(btn => {
            btn.addEventListener('click', () => renderSession(Number(btn.dataset.id)));
        });
    } catch (e) {
        list.innerHTML = `<p class="error">Ошибка загрузки: ${e.message}</p>`;
    }
}

async function renderSession(sessionId) {
    try {
        const session = await api.getSession(sessionId);
        const isClosed = session.status === 'closed';
        const winner = session.films.find(f => f.id === session.winnerId);

        app.innerHTML = `
      <div class="container">
        <div class="flex justify-between" style="margin-bottom: 2rem;">
          <button class="secondary" id="back-btn">← Назад</button>
          <h2>${session.title}</h2>
          <div style="width: 100px;"></div>
        </div>

        ${isClosed && winner ? `
          <div class="winner-banner">
            <p>🏆 Победитель</p>
            <h2>${winner.title}</h2>
            <p>Средняя оценка: ${winner.averageRating}</p>
          </div>
        ` : ''}
        
        ${!isClosed ? `
          <div class="card">
            <h3>Добавить фильм</h3>
            <div class="flex">
              <input type="text" id="film-title" placeholder="Название фильма" style="margin-bottom: 0;" />
              <input type="number" id="film-year" placeholder="Год" style="max-width: 120px; margin-bottom: 0;" />
              <button id="add-film-btn">Добавить</button>
            </div>
            <p id="film-error" class="error"></p>
          </div>
        ` : ''}

        <div id="films-list" class="mt-4">
          ${session.films.length === 0 ? '<p style="text-align: center; color: var(--text-muted);">Пока нет фильмов.</p>' : session.films.map(film => `
            <div class="film-card">
              <div class="film-info">
                <h3>${film.title} ${film.year ? `<span style="font-weight: normal; color: var(--text-muted);">(${film.year})</span>` : ''}</h3>
                <div class="film-meta">Голосов: ${film.ratingCount}</div>
              </div>
              <div class="flex">
                <div class="rating-badge">${film.averageRating || 0}</div>
                ${!isClosed ? `
                  <select class="rate-select" data-id="${film.id}" style="width: auto; margin-bottom: 0; padding: 0.5rem;">
                    <option value="">Оценить</option>
                    ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => `<option value="${v}">${v}</option>`).join('')}
                  </select>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        ${!isClosed ? `
          <div style="margin-top: 2rem; text-align: center;">
            <button class="danger" id="close-session-btn" style="width: 100%;">Завершить голосование</button>
          </div>
        ` : ''}
      </div>
    `;

        document.getElementById('back-btn').addEventListener('click', renderApp);

        if (!isClosed) {
            document.getElementById('add-film-btn').addEventListener('click', async () => {
                const title = document.getElementById('film-title').value.trim();
                const yearInput = document.getElementById('film-year').value;
                const year = yearInput ? parseInt(yearInput, 10) : undefined;
                if (!title) return;

                try {
                    await api.addFilm(sessionId, title, year);
                    renderSession(sessionId);
                } catch (e) {
                    document.getElementById('film-error').textContent = e.message;
                }
            });

            document.querySelectorAll('.rate-select').forEach(select => {
                select.addEventListener('change', async (e) => {
                    const value = parseInt(e.target.value, 10);
                    if (!value) return;
                    const filmId = Number(e.target.dataset.id);
                    try {
                        await api.rateFilm(sessionId, filmId, value);
                        renderSession(sessionId);
                    } catch (err) {
                        alert(err.message);
                        e.target.value = '';
                    }
                });
            });

            document.getElementById('close-session-btn').addEventListener('click', () => {
                showModal('Завершение голосования', 'Вы уверены, что хотите завершить голосование? Изменить оценки будет нельзя.', async () => {
                    try {
                        await api.closeSession(sessionId);
                        renderSession(sessionId);
                    } catch (err) {
                        alert(err.message);
                    }
                }, 'Завершить');
            });
        }
    } catch (e) {
        app.innerHTML = `<div class="container"><p class="error">Ошибка: ${e.message}</p><button class="secondary" onclick="location.reload()">Назад</button></div>`;
    }
}

// Точка входа: всегда показываем экран подключения при загрузке
renderConnectScreen();