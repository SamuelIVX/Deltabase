import { useState } from 'react';
import type { DCAResultItem } from '@/utils/simulateDCA';
import { replay } from '@/utils/replay';
import styles from './charts/charts.module.css';

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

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
