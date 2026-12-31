const test = require('node:test');
const assert = require('node:assert/strict');
const { createYearConfig, resolveAnnual, calculateRemaining } = require('../js/time-utils.js');
const events = require('../js/events.js');

const now = new Date('2026-12-30T13:00:00');
const later = new Date('2027-03-19T16:30:00');

test('annual countdown celebrates briefly then rolls even when the tab stays open', () => {
    const annual = createYearConfig(now);
    assert.equal(resolveAnnual(annual, new Date('2027-01-01T00:00:03')), annual);
    const next = resolveAnnual(annual, new Date('2027-01-01T00:01:00'));
    assert.equal(next.title, '2028 新年倒计时');
    assert.equal(resolveAnnual(next, new Date('2029-08-28T12:12:00')).title, '2030 新年倒计时');
    const fixed = { ...annual, annual: false };
    assert.equal(resolveAnnual(fixed, later), fixed);
    assert.equal(calculateRemaining(1234, 1235).seconds, 1);
});

test('create, edit, switch, restore and remove have stable independent progress', () => {
    const first = events.saveEvent(events.restore(null), null, '  旅行  ', +later, +now);
    const second = events.saveEvent(first, null, '出发', +later + 10000, +now + 3000);
    assert.equal(first.items.length, 1);
    assert.notEqual(second.selected, first.selected);
    const edited = events.saveEvent(second, first.selected, '春游', +later + 9000, +now + 4000);
    assert.equal(edited.items[0].start, +now);
    assert.equal(edited.selected, first.selected);
    assert.equal(edited.items[0].title, '春游');
    const stored = events.restore(JSON.stringify(edited));
    assert.deepEqual(stored, edited);
    const custom = events.configFor(stored, createYearConfig(now));
    assert.equal(custom.yearProgress.startDate, +now);
    assert.equal(custom.targetDate, +later + 9000);
    assert.equal(resolveAnnual(custom, new Date('2030-01-01')), custom);
    const removed = events.removeEvent(stored, first.selected);
    assert.equal(removed.selected, null);
    assert.equal(removed.items.length, 1);
    assert.equal(removed.items[0].title, '出发');
});

test('corrupt, duplicate and oversized data are bounded; expired events survive', () => {
    assert.deepEqual(events.restore('{bad'), { items: [], selected: null });
    const item = { id: 1, title: '过去', start: 1, target: 100 };
    const items = [item, null, { ...item, title: '  ' }, item, { ...item, id: 2, target: 9e20 }];
    assert.deepEqual(events.restore(JSON.stringify({ items, selected: 9 })), { items: [item], selected: null });
    const many = Array.from({ length: 100 }, (_, i) => ({ ...item, id: i + 1 }));
    const full = events.restore(JSON.stringify({ items: many }));
    assert.equal(full.items.length, events.LIMIT);
    assert.throws(() => events.saveEvent(full, null, '额外', +later, +now));
});

test('reject blank names, missing edits, past and normalized dates', () => {
    const empty = events.restore(null);
    for (const [title, date] of [[' ', +later], ['x'.repeat(55), +later], ['结束', +now], ['错', NaN]]) {
        assert.throws(() => events.saveEvent(empty, null, title, date, +now));
    }
    assert.throws(() => events.saveEvent(empty, 18, '未知', +later, +now));
    assert.throws(() => events.parseLocal('2027-02-29T10:30'));
    assert.equal(events.parseLocal('2028-02-29T10:30'), +new Date('2028-02-29T10:30:00'));
    assert.equal(events.localInput(+later), '2027-03-19T16:30');
});
