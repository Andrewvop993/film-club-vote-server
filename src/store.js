import { pickWinner, serializeSession } from './domain.js';

export class NotFoundError extends Error {
    constructor(message) {
        super(message);
        this.name = 'NotFoundError';
    }
}

export class ValidationError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ValidationError';
    }
}

export class ConflictError extends Error {
    constructor(message) {
        super(message);
        this.name = 'ConflictError';
    }
}

export function createStore() {
    const sessions = new Map();
    let sessionSeq = 0;
    let filmSeq = 0;

    function getSessionOrThrow(id) {
        const session = sessions.get(id);
        if (!session) throw new NotFoundError(`Сессия ${id} не найдена`);
        return session;
    }

    return {
        listSessions() {
            return [...sessions.values()].map(serializeSession);
        },

        createSession({ title }) {
            if (!title || typeof title !== 'string' || !title.trim()) {
                throw new ValidationError('Поле title обязательно');
            }
            sessionSeq += 1;
            const session = {
                id: sessionSeq,
                title: title.trim(),
                status: 'open',
                createdAt: new Date().toISOString(),
                closedAt: null,
                winnerId: null,
                films: [],
            };
            sessions.set(session.id, session);
            return serializeSession(session);
        },

        getSession(id) {
            return serializeSession(getSessionOrThrow(id));
        },

        addFilm(sessionId, { title, year }) {
            const session = getSessionOrThrow(sessionId);
            if (session.status !== 'open') {
                throw new ConflictError('Нельзя добавлять фильмы в закрытую сессию');
            }
            if (!title || typeof title !== 'string' || !title.trim()) {
                throw new ValidationError('Поле title обязательно');
            }
            if (year != null && (!Number.isInteger(year) || year < 1888 || year > 2100)) {
                throw new ValidationError('Поле year должно быть целым числом 1888..2100');
            }
            filmSeq += 1;
            const film = {
                id: filmSeq,
                title: title.trim(),
                year: year ?? null,
                ratings: {},
            };
            session.films.push(film);
            return serializeSession(session);
        },

        rateFilm(sessionId, filmId, { voterId, value }) {
            const session = getSessionOrThrow(sessionId);
            if (session.status !== 'open') {
                throw new ConflictError('Голосовать можно только в открытой сессии');
            }
            if (!voterId || typeof voterId !== 'string' || !voterId.trim()) {
                throw new ValidationError('Поле voterId обязательно');
            }
            if (!Number.isInteger(value) || value < 1 || value > 10) {
                throw new ValidationError('Оценка должна быть целым числом от 1 до 10');
            }
            const film = session.films.find((f) => f.id === filmId);
            if (!film) throw new NotFoundError(`Фильм ${filmId} не найден`);
            film.ratings[voterId.trim()] = value;
            return serializeSession(session);
        },

        closeSession(sessionId) {
            const session = getSessionOrThrow(sessionId);
            if (session.status === 'closed') {
                throw new ConflictError('Сессия уже закрыта');
            }
            const winner = pickWinner(session.films);
            session.status = 'closed';
            session.closedAt = new Date().toISOString();
            session.winnerId = winner ? winner.id : null;
            return serializeSession(session);
        },

        getResults(sessionId) {
            const session = getSessionOrThrow(sessionId);
            if (session.status !== 'closed') {
                throw new ConflictError('Результаты доступны только после закрытия сессии');
            }
            const winner = session.films.find((f) => f.id === session.winnerId) ?? null;
            return {
                sessionId: session.id,
                winnerId: session.winnerId,
                winnerTitle: winner ? winner.title : null,
                films: serializeSession(session).films,
            };
        },
    };
}