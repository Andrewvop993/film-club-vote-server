import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getServerUrl, setServerUrl, getVoterId } from '../src/storage.js';

// Мокаем localStorage
const localStorageMock = (() => {
    let store = {};
    return {
        getItem: vi.fn((key) => store[key] || null),
        setItem: vi.fn((key, value) => { store[key] = value.toString(); }),
        clear: vi.fn(() => { store = {}; }),
    };
})();

vi.stubGlobal('localStorage', localStorageMock);

describe('storage', () => {
    beforeEach(() => {
        localStorageMock.clear();
        vi.clearAllMocks();
    });

    it('сохраняет и возвращает адрес сервера', () => {
        setServerUrl('http://localhost:8005');
        expect(localStorageMock.setItem).toHaveBeenCalledWith('film-club-server-url', 'http://localhost:8005');
        expect(getServerUrl()).toBe('http://localhost:8005');
    });

    it('генерирует voterId, если его нет', () => {
        const id = getVoterId();
        expect(id).toBeDefined();
        expect(typeof id).toBe('string');
        expect(id.length).toBeGreaterThan(0);

        expect(getVoterId()).toBe(id);
    });
});