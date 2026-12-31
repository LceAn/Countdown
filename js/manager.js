document.addEventListener('DOMContentLoaded', () => {
    const events = CountdownEvents;
    const key = 'countdown-events-v1';
    const get = id => document.getElementById(id);
    const editor = get('editor');
    const selector = get('event-select');
    const input = get('event-name');
    const target = get('event-date');
    const edit = get('edit-event');
    let raw;
    let editing = null;
    try { raw = localStorage.getItem(key); } catch { get('temporary').hidden = false; }
    let state = events.restore(raw);

    function render() {
        const original = CountdownTime.resolveAnnual(CONFIG, new Date());
        const options = [new Option(original.annual ? '新年倒计时' : original.title, '')];
        for (const item of state.items) {
            options.push(new Option(`${item.title} · ${events.localInput(item.target).slice(0, 10)}`, String(item.id)));
        }
        selector.replaceChildren(...options);
        selector.value = state.selected === null ? '' : String(state.selected);
        selector.disabled = state.items.length === 0;
        edit.hidden = state.selected === null;
        get('count').textContent = String(state.items.length + 1).padStart(2, '0');
        clock.configure(events.configFor(state, original));
        clock.update();
    }

    function commit(next) {
        state = next;
        try {
            localStorage.setItem(key, JSON.stringify(state));
            get('temporary').hidden = true;
        } catch {
            get('temporary').hidden = false;
        }
        render();
    }

    function openEditor(item) {
        editing = item?.id ?? null;
        get('editor-title').textContent = item ? '编辑倒计时' : '新建倒计时';
        get('delete-event').hidden = !item;
        get('event-error').textContent = '';
        input.value = item?.title || '';
        const proposed = new Date();
        proposed.setDate(proposed.getDate() + 1);
        proposed.setHours(9, 0, 0, 0);
        target.value = events.localInput(item?.target ?? +proposed);
        editor.showModal();
        input.focus();
    }

    selector.addEventListener('change', () => commit({ ...state, selected: Number(selector.value) || null }));
    get('new-event').addEventListener('click', () => openEditor(null));
    edit.addEventListener('click', () => openEditor(state.items.find(item => item.id === state.selected)));
    get('cancel').addEventListener('click', () => editor.close());
    get('event-form').addEventListener('submit', e => {
        e.preventDefault();
        try {
            const next = events.saveEvent(state, editing, input.value, events.parseLocal(target.value), Date.now());
            commit(next);
            editor.close();
            edit.focus();
        } catch (error) {
            get('event-error').textContent = error.message;
        }
    });
    get('delete-event').addEventListener('click', () => {
        if (!confirm('确认删除这个倒计时？')) return;
        commit(events.removeEvent(state, editing));
        editor.close();
        get('new-event').focus();
    });
    render();
});
