import type { DCAResultItem } from "./simulateDCA";

function monthly(rows: DCAResultItem[]) {
    const quotes = new Map<string, { date: string; price: number }>();
    for (const { date, adjclose } of rows) {
        if (typeof date !== "string" || (typeof adjclose !== "number" && typeof adjclose !== "string")) return null;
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
