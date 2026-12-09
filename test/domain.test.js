import { describe, it, expect } from 'vitest';
import { averageRating, ratingCount, pickWinner } from '../src/domain.js';

const film = (id, ratings = {}) => ({ id, title: `F${id}`, year: null, ratings });

describe('averageRating', () => {
  it('возвращает 0 без оценок', () => {
    expect(averageRating(film(1))).toBe(0);
  });

  it('считает среднее по оценкам', () => {
    expect(averageRating(film(1, { a: 5, b: 3 }))).toBe(4);
  });

  it('округляет до двух знаков', () => {
    expect(averageRating(film(1, { a: 5, b: 4, c: 4 }))).toBe(4.33);
  });
});

describe('ratingCount', () => {
  it('считает число оценок', () => {
    expect(ratingCount(film(1, { a: 1, b: 2 }))).toBe(2);
    expect(ratingCount(film(1))).toBe(0);
  });
});

describe('pickWinner', () => {
  it('возвращает null для пустого списка', () => {
    expect(pickWinner([])).toBeNull();
  });

  it('выбирает фильм с наибольшим средним', () => {
    const a = film(1, { x: 3 });
    const b = film(2, { x: 5 });
    expect(pickWinner([a, b]).id).toBe(2);
  });

  it('при равенстве среднего выбирает больше оценок', () => {
    const a = film(1, { x: 5 });
    const b = film(2, { x: 5, y: 5 });
    expect(pickWinner([a, b]).id).toBe(2);
  });

  it('при полном равенстве выбирает меньший id', () => {
    const a = film(7, { x: 4 });
    const b = film(3, { x: 4 });
    expect(pickWinner([a, b]).id).toBe(3);
  });
});