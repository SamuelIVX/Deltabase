import { useState } from 'react';
import type { DCAResultItem } from '@/utils/simulateDCA';
import styles from './charts/charts.module.css';

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function monthly(rows: DCAResultItem[]) {
    const quotes = new Map<string, { date: string; price: number }>();
    for (const { date, adjclose } of rows) {
        const price = Number(adjclose);
        const day = date.slice(0, 10);
        const month = day.slice(0, 7);
        if (!/^\d{4}-\d\d-\d\d(?:T\d\d:\d\d:\d\d(?:\.\d+)?Z)?$/.test(date)
            || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== day
            || !Number.isFinite(price) || price <= 0 || quotes.has(month)) return null;
        quotes.set(month, { date: day, price });
    }
    return quotes;
}

/** Value a fixed $1,000 split at each pair of observed monthly adjusted closes. */
export function replay(first: DCAResultItem[], second: DCAResultItem[], percent: number) {
    const a = monthly(first);
    const b = monthly(second);
    if (!a || !b || !Number.isInteger(percent) || percent < 0 || percent > 100) return null;
    const months = [...a.keys()].filter(month => b.has(month)).sort();
    if (months.length < 2) return null;
    const startA = a.get(months[0])!.price;
    const startB = b.get(months[0])!.price;
    const values = months.map(month => {
        const left = a.get(month)!;
        const right = b.get(month)!;
        const value = percent * 10 * (left.price / startA) + (100 - percent) * 10 * (right.price / startB);
        return { left: left.date, right: right.date, value };
    });
    return values.every(row => Number.isFinite(row.value)) ? values : null;
}

type Props = { first: DCAResultItem[]; second: DCAResultItem[]; a: string; b: string };

/** Independent buy-and-hold comparison using the chart's existing monthly data. */
export default function PortfolioReplay({ first, second, a, b }: Props) {
    const [percent, setPercent] = useState(50);
    const values = replay(first, second, percent);
    if (!values) return <p>Replay needs valid monthly prices and at least two shared months.</p>;
    const last = values[values.length - 1];
    return (
        <section className={styles.replay}>
            <h3 className={styles.chartHeading}>Historical buy-and-hold replay</h3>
            <p>Split $1,000 once using fractional shares. No monthly purchases, fees or rebalancing.</p>
            <label>
                {a} {percent}% · {b} {100 - percent}%
                <input type="range" min="0" max="100" value={percent}
                    aria-valuetext={`${percent}% ${a}, ${100 - percent}% ${b}`}
                    onChange={event => setPercent(event.currentTarget.valueAsNumber)} />
            </label>
            <p>{values[0].left.slice(0, 7)} to {last.left.slice(0, 7)} · Ending value{' '}
                <strong aria-live="polite">{dollars.format(last.value)}</strong>
            </p>
            <details>
                <summary>View {values.length} shared months</summary>
                <p>Adjusted prices may come from different dates within a month. Missing months are skipped.</p>
                <table>
                    <thead><tr><th>{a} date</th><th>{b} date</th><th>Value</th></tr></thead>
                    <tbody>{values.map(row => (
                        <tr key={row.left}><td>{row.left}</td><td>{row.right}</td><td>{dollars.format(row.value)}</td></tr>
                    ))}</tbody>
                </table>
            </details>
        </section>
    );
}
