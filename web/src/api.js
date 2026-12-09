import { getServerUrl, getVoterId } from './storage.js';

function getBaseUrl() {
    let url = getServerUrl();
    if (!url) throw new Error('Адрес сервера не указан');
    // Убираем слэш в конце, если есть
    if (url.endsWith('/')) url = url.slice(0, -1);
    return url;
}

async function request(path, options = {}) {
    const url = `${getBaseUrl()}${path}`;

    // Базовые заголовки
    const headers = {};
    // Добавляем Content-Type только если есть body
    if (options.body) {
        headers['Content-Type'] = 'application/json';
    }

    const res = await fetch(url, {
        ...options,
        headers: { ...headers, ...options.headers },
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || `Ошибка сервера: ${res.status}`);
    }
    return res.json();
}

export const api = {
    getSessions: () => request('/sessions'),
    createSession: (title) => request('/sessions', {
        method: 'POST',
        body: JSON.stringify({ title }),
    }),
    getSession: (id) => request(`/sessions/${id}`),
    addFilm: (sessionId, title, year) => request(`/sessions/${sessionId}/films`, {
        method: 'POST',
        body: JSON.stringify({ title, year }),
    }),
    rateFilm: (sessionId, filmId, value) => request(`/sessions/${sessionId}/films/${filmId}/rate`, {
        method: 'POST',
        body: JSON.stringify({ voterId: getVoterId(), value }),
    }),
    closeSession: (id) => request(`/sessions/${id}/close`, { method: 'POST' }),
    getResults: (id) => request(`/sessions/${id}/results`),
};