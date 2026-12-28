import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import PortfolioReplay, { replay } from './PortfolioReplay';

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

    it('updates both endpoints and explains unavailable history', () => {
        const props = { first, second, a: 'AAA', b: 'BBB' };
        const { rerender } = render(<PortfolioReplay {...props} />);
        const slider = screen.getByRole('slider');
        fireEvent.change(slider, { target: { value: '100' } });
        expect(screen.getByRole('strong')).toHaveTextContent('$2,000.00');
        fireEvent.change(slider, { target: { value: '0' } });
        expect(screen.getByRole('strong')).toHaveTextContent('$500.00');
        rerender(<PortfolioReplay {...props} second={[]} />);
        expect(screen.queryByRole('slider')).toBeNull();
    });
});
