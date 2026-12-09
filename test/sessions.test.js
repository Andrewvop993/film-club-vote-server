import { describe, it, expect, beforeEach } from 'vitest';
import { buildApp } from '../src/app.js';

describe('sessions routes', () => {
    let app;

    beforeEach(async () => {
        app = buildApp({ isTest: true });
        await app.ready();
    });

    it('создаёт сессию и возвращает 201', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/sessions',
            payload: { title: 'Пятничный киноклуб' },
        });
        expect(res.statusCode).toBe(201);
        const body = res.json();
        expect(body.title).toBe('Пятничный киноклуб');
        expect(body.status).toBe('open');
        expect(body.films).toEqual([]);
    });

    it('отдаёт 400 при пустом title', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/sessions',
            payload: { title: '' },
        });
        expect(res.statusCode).toBe(400);
    });

    it('список сессий и получение по id', async () => {
        await app.inject({ method: 'POST', url: '/sessions', payload: { title: 'A' } });
        const list = await app.inject({ method: 'GET', url: '/sessions' });
        expect(list.statusCode).toBe(200);
        expect(list.json()).toHaveLength(1);

        const one = await app.inject({ method: 'GET', url: '/sessions/1' });
        expect(one.statusCode).toBe(200);
        expect(one.json().title).toBe('A');
    });

    it('404 на несуществующую сессию', async () => {
        const res = await app.inject({ method: 'GET', url: '/sessions/999' });
        expect(res.statusCode).toBe(404);
    });

    it('добавляет фильм в открытую сессию', async () => {
        await app.inject({ method: 'POST', url: '/sessions', payload: { title: 'A' } });
        const res = await app.inject({
            method: 'POST',
            url: '/sessions/1/films',
            payload: { title: 'Сталкер', year: 1979 },
        });
        expect(res.statusCode).toBe(201);
        const body = res.json();
        expect(body.films).toHaveLength(1);
        expect(body.films[0].title).toBe('Сталкер');
        expect(body.films[0].averageRating).toBe(0);
    });

    it('409 при добавлении фильма в закрытую сессию', async () => {
        await app.inject({ method: 'POST', url: '/sessions', payload: { title: 'A' } });
        await app.inject({ method: 'POST', url: '/sessions/1/close' });
        const res = await app.inject({
            method: 'POST',
            url: '/sessions/1/films',
            payload: { title: 'Поздний' },
        });
        expect(res.statusCode).toBe(409);
    });
});