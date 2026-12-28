import { describe, expect, it } from 'vitest';
import { replay } from './replay';

const first = [{ date: '2025-03-01', adjclose: 200 }, { date: '2025-01-01', adjclose: 100 }];
const second = [
    { date: '2025-01-02T00:00:00.000Z', adjclose: 20 },
    { date: '2025-02-01', adjclose: 30 },
    { date: '2025-03-02', adjclose: 10 },
];

describe('two-asset historical replay', () => {
    it('aligns shared months and preserves individual observation dates without sorting inputs', () => {
        expect(replay(first, second, 50)).toEqual([
            { left: '2025-01-01', right: '2025-01-02', value: 1000 },
            { left: '2025-03-01', right: '2025-03-02', value: 1250 },
        ]);
        expect(first[0].adjclose).toBe(200);
        expect(replay(first, first, 75)?.[1].value).toBe(2000);
    });

    it('refuses duplicate months, invalid dates, missing overlap or unusable prices', () => {
        for (const row of [
            { date: '2025-01-31', adjclose: 10 }, { date: '2025-02-30', adjclose: 10 },
            ...[NaN, 0, -1, Infinity, ' '].map(adjclose => ({ date: '2025-02-01', adjclose })),
        ]) expect(replay([...first, row], second, 50)).toBeNull();
        expect(replay(first, second.slice(1), 50)).toBeNull();
        expect(replay(first, second, 101)).toBeNull();
    });

    it('handles both allocation limits, string prices and invalid windows', () => {
        expect(replay(first, second, 100)?.[1].value).toBe(2000);
        expect(replay(first, second, 0)?.[1].value).toBe(500);
        expect(replay(first, second.map(row => ({ ...row, adjclose: String(row.adjclose) })), 25)?.[1].value).toBe(875);
        expect(replay(first, [], 50)).toBeNull();
        expect(replay(first, second, -1)).toBeNull();
        expect(replay(first, second, 1.5)).toBeNull();
        expect(replay(first, [{date: 'invalid', adjclose: 100}], 50)).toBeNull();
        expect(replay(first, [{date: '2025-01-01', adjclose: Number.MIN_VALUE}, second[2]], 50)).toBeNull();
    });
});
