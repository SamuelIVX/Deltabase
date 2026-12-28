import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import PortfolioReplay from './PortfolioReplay';

const first = [{ date: '2025-03-01', adjclose: 200 }, { date: '2025-01-01', adjclose: 100 }];
const second = [
    { date: '2025-01-02T00:00:00.000Z', adjclose: 20 },
    { date: '2025-02-01', adjclose: 30 },
    { date: '2025-03-02', adjclose: 10 },
];

describe('two-asset historical replay', () => {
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
