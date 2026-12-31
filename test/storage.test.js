const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const CountdownTime = require('../js/time-utils.js');

test('blocked storage keeps the clock and manual theme switching usable', () => {
    const elements = new Map();
    const attributes = new Map();
    const document = {
        getElementById(id) {
            if (!elements.has(id)) elements.set(id, {
                style: { setProperty() {} }, parentElement: {}, classList: { toggle() {} },
                addEventListener(type, fn) { this[type] = fn; },
            });
            return elements.get(id);
        },
        documentElement: {
            setAttribute: (k, v) => attributes.set(k, v),
            removeAttribute: k => attributes.delete(k),
            getAttribute: k => attributes.get(k),
        },
        addEventListener(type, fn) { this[type] = fn; },
    };
    const context = { document, CountdownTime, CONFIG: CountdownTime.createYearConfig(),
        setInterval() {}, get localStorage() { throw new Error('blocked'); } };
    vm.runInNewContext(fs.readFileSync(require.resolve('../js/countdown.js'), 'utf8'), context);
    document.DOMContentLoaded();
    assert.match(elements.get('days').textContent, /^\d{2,3}$/);
    elements.get('theme-btn').click();
    assert.equal(attributes.get('data-theme'), 'light');
    elements.get('theme-btn').click();
    assert.equal(attributes.has('data-theme'), false);
});
