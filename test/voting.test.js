import { describe, it, expect, beforeEach } from 'vitest';
import { buildApp } from '../src/app.js';

async function setup() {
    const app = buildApp({ isTest: true });
    await app.ready();
    await app.inject({ method: 'POST', url: '/sessions', payload: { title: 'S' } });
    await app.inject({
        method: 'POST',
        url: '/sessions/1/films',
        payload: { title: 'Фильм' },
    });
    return app;
}

const rate = (app, payload) => app.inject({
    method: 'POST',
    url: '/sessions/1/films/1/rate',
    payload,
});

describe('voting', () => {
    let app;
    beforeEach(async () => { app = await setup(); });

    it('принимает оценку 1..10', async () => {
        for (const value of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
            const res = await rate(app, { voterId: `v${value}`, value });
            expect(res.statusCode).toBe(200);
        }
        const body = (await app.inject({ method: 'GET', url: '/sessions/1' })).json();
        expect(body.films[0].ratingCount).toBe(10);
        expect(body.films[0].averageRating).toBe(5.5);
    });

    it('отклоняет оценки вне 1..10 и дроби', async () => {
        for (const value of [0, 11, 2.5]) {
            const res = await rate(app, { voterId: 'v', value });
            expect(res.statusCode).toBe(400);
        }
    });

    it('перезаписывает голос того же voterId', async () => {
        await rate(app, { voterId: 'same', value: 2 });
        await rate(app, { voterId: 'same', value: 5 });
        const body = (await app.inject({ method: 'GET', url: '/sessions/1' })).json();
        expect(body.films[0].ratingCount).toBe(1);
        expect(body.films[0].averageRating).toBe(5);
    });

    it('409 при голосовании в закрытой сессии', async () => {
        await app.inject({ method: 'POST', url: '/sessions/1/close' });
        const res = await rate(app, { voterId: 'v', value: 4 });
        expect(res.statusCode).toBe(409);
    });

    it('404 на несуществующий фильм', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/sessions/1/films/999/rate',
            payload: { voterId: 'v', value: 3 },
        });
        expect(res.statusCode).toBe(404);
    });
});