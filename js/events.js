(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.CountdownEvents = api;
}(globalThis, function () {
    const LIMIT = 20;
    const validTime = t => Number.isInteger(t) && Number.isFinite(+new Date(t));
    const validTitle = s => typeof s === 'string' && s.trim().length > 0 && s.trim().length <= 36;

    function localInput(timestamp) {
        const d = new Date(timestamp);
        const pad = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function parseLocal(value) {
        const timestamp = Date.parse(value);
        if (!validTime(timestamp) || localInput(timestamp) !== value || new Date(timestamp).getFullYear() > 9999) {
            throw new Error('请选择有效的本地日期与时间。');
        }
        return timestamp;
    }

    function restore(raw) {
        const items = [];
        let saved;
        try { saved = JSON.parse(raw); } catch { /* malformed data */ }
        if (!Array.isArray(saved?.items)) return { items, selected: null };
        for (const entry of saved.items) {
            if (items.length === LIMIT) break;
            const { id, title, start, target } = entry || {};
            if (!Number.isSafeInteger(id) || id < 1 || items.some(item => item.id === id)) continue;
            if (!validTitle(title) || !validTime(start) || !validTime(target) || start >= target) continue;
            if (new Date(target).getFullYear() > 9999) continue;
            items.push({ id, title: title.trim(), start, target });
        }
        const selected = items.some(item => item.id === saved.selected) ? saved.selected : null;
        return { items, selected };
    }

    function saveEvent(state, id, title, target, now) {
        if (!validTitle(title)) throw new Error('请输入 1 至 36 个字符的名称。');
        if (!validTime(target) || !validTime(now) || target <= now || new Date(target).getFullYear() > 9999) {
            throw new Error('目标时间需要晚于现在，最晚为 9999 年。');
        }
        const items = state.items.slice();
        if (id === null) {
            if (items.length >= LIMIT) throw new Error(`最多保存 ${LIMIT} 个目标，请先移除旧目标。`);
            id = 1;
            while (items.some(item => item.id === id)) id++;
            items.push({ id, title: title.trim(), start: now, target });
        } else {
            const index = items.findIndex(item => item.id === id);
            if (index < 0) throw new Error('找不到该目标，请重新选择。');
            const old = items[index];
            const start = old.target > now ? Math.min(now, old.start) : now;
            items[index] = { id, title: title.trim(), start, target };
        }
        return { items, selected: id };
    }

    function removeEvent(state, id) {
        return { items: state.items.filter(item => item.id !== id),
            selected: state.selected === id ? null : state.selected };
    }

    function configFor(state, annual) {
        const item = state.items.find(entry => entry.id === state.selected);
        if (!item) return annual;
        return {
            ...annual, annual: false, title: item.title, targetDate: item.target,
            message: '目标进度', completedMessage: '已到达目标时间',
            yearProgress: { startDate: item.start, endDate: item.target },
        };
    }

    return { LIMIT, restore, localInput, parseLocal, saveEvent, removeEvent, configFor };
}));
