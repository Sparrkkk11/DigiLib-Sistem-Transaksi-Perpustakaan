import test from 'node:test';
import assert from 'node:assert/strict';
import { getBorrowPlan } from '../src/utils/borrowPlan.js';

const start = new Date(2026, 9, 28, 10, 30);

test('rejects both Saturday and Sunday as return dates', () => {
    for (const days of [3, 4, 10, 11]) {
        const plan = getBorrowPlan(days, start);
        assert.equal(plan.isWeekend, true);
        assert.equal(plan.valid, false);
    }
});

test('allows a weekday after a weekend and accepts string input', () => {
    const plan = getBorrowPlan('5', start);
    assert.equal(plan.valid, true);
    assert.equal(plan.date.getDay(), 1);
    assert.equal(plan.date.getMonth(), 10);
    assert.equal(plan.date.getDate(), 2);
});

test('accepts the 1 and 14 day bounds when they fall on weekdays', () => {
    assert.equal(getBorrowPlan(1, start).valid, true);
    assert.equal(getBorrowPlan(14, start).valid, true);
});

test('blocks empty, fractional, out-of-range and invalid durations', () => {
    for (const value of ['', 0, -1, 15, 2.5, 'invalid', Infinity, NaN]) {
        const plan = getBorrowPlan(value, start);
        assert.equal(plan.valid, false);
        assert.equal(plan.date, null);
    }
});

test('does not change the starting date', () => {
    const before = start.getTime();
    getBorrowPlan(7, start);
    assert.equal(start.getTime(), before);
});

test('calculates calendar days correctly across a year boundary', () => {
    const plan = getBorrowPlan(1, new Date(2026, 11, 31));
    assert.equal(plan.valid, true);
    assert.equal(plan.date.getFullYear(), 2027);
    assert.equal(plan.date.getMonth(), 0);
    assert.equal(plan.date.getDate(), 1);
});
