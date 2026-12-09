import { describe, it, expect, beforeEach } from 'vitest';
import { buildApp } from '../src/app.js';

async function setupWithFilms() {
    const app = buildApp({ isTest: true });
    await app.ready();
    await app.inject({ method: 'POST', url: '/sessions', payload: { title: 'S' } });
    await app.inject({ method: 'POST', url: '/sessions/1/films', payload: { title: 'A' } });
    await app.inject({ method: 'POST', url: '/sessions/1/films', payload: { title: 'B' } });
    return app;
}

describe('winner and results', () => {
    let app;
    beforeEach(async () => { app = await setupWithFilms(); });

    it('закрытие сессии возвращает победителя', async () => {
        await app.inject({ method: 'POST', url: '/sessions/1/films/1/rate', payload: { voterId: 'a', value: 3 } });
        await app.inject({ method: 'POST', url: '/sessions/1/films/2/rate', payload: { voterId: 'a', value: 5 } });
        const res = await app.inject({ method: 'POST', url: '/sessions/1/close' });
        expect(res.statusCode).toBe(200);
        const body = res.json();
        expect(body.status).toBe('closed');
        expect(body.winnerId).toBe(2);
    });

    it('GET /results совпадает с победителем', async () => {
        await app.inject({ method: 'POST', url: '/sessions/1/films/1/rate', payload: { voterId: 'a', value: 5 } });
        await app.inject({ method: 'POST', url: '/sessions/1/close' });
        const res = await app.inject({ method: 'GET', url: '/sessions/1/results' });
        expect(res.statusCode).toBe(200);
        const body = res.json();
        expect(body.winnerId).toBe(1);
        expect(body.winnerTitle).toBe('A');
    });

    it('409 при повторном закрытии', async () => {
        await app.inject({ method: 'POST', url: '/sessions/1/close' });
        const res = await app.inject({ method: 'POST', url: '/sessions/1/close' });
        expect(res.statusCode).toBe(409);
    });

    it('409 при запросе результатов до закрытия', async () => {
        const res = await app.inject({ method: 'GET', url: '/sessions/1/results' });
        expect(res.statusCode).toBe(409);
    });
});