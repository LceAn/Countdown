class Countdown {
    constructor(config) {
        this.el = Object.fromEntries(['title', 'subtitle', 'days', 'hours', 'minutes', 'seconds',
            'message', 'progress-container', 'progress-fill', 'progress-percent', 'theme-btn']
            .map(id => [id, document.getElementById(id)]));
        let theme = config.defaultTheme;
        try { theme = localStorage.getItem('countdown-theme') || theme; } catch { /* private mode */ }
        this.setTheme(theme);
        this.el['theme-btn'].addEventListener('click', () => {
            const next = this.light ? 'gradient' : 'light';
            this.setTheme(next);
            try { localStorage.setItem('countdown-theme', next); } catch { /* keep in memory */ }
        });
        this.configure(config);
        this.update();
        setInterval(() => this.update(), 1000);
        document.addEventListener('visibilitychange', () => this.update());
    }

    setTheme(theme) {
        this.light = theme === 'light';
        if (this.light) document.documentElement.setAttribute('data-theme', 'light');
        else document.documentElement.removeAttribute('data-theme');
        this.el['theme-btn'].title = this.light ? '切换为夜色' : '切换为晨光';
    }

    configure(config) {
        this.config = config;
        this.el.title.textContent = config.title;
        this.el.subtitle.textContent = new Date(config.targetDate).toLocaleString('zh-CN', {
            year: 'numeric', month: 'long', day: 'numeric', weekday: 'short',
            hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
        });
        this.el.seconds.parentElement.hidden = !config.showSeconds;
        this.el['progress-container'].hidden = !config.showProgress;
        this.completed = null;
    }

    update() {
        const now = new Date();
        const config = CountdownTime.resolveAnnual(this.config, now);
        if (config !== this.config) this.configure(config);
        const remaining = CountdownTime.calculateRemaining(now, config.targetDate);
        for (const key of ['days', 'hours', 'minutes', 'seconds']) {
            const value = String(remaining[key]).padStart(2, '0');
            if (this.el[key].textContent !== value) this.el[key].textContent = value;
        }
        this.el.days.style.setProperty('--digits', this.el.days.textContent.length);
        if (this.completed !== remaining.completed) {
            this.completed = remaining.completed;
            this.el.message.textContent = this.completed ? config.completedMessage : config.message;
            this.el.title.classList.toggle('complete', this.completed);
        }
        const progress = config.yearProgress;
        const percent = this.completed ? 100 : CountdownTime.calculateProgress(now, progress.startDate, progress.endDate);
        const text = this.completed ? '100%' : `${Math.min(99.99, percent).toFixed(2)}%`;
        if (text !== this.el['progress-percent'].textContent) {
            this.el['progress-fill'].style.width = text;
            this.el['progress-percent'].textContent = text;
        }
    }
}

let clock;
document.addEventListener('DOMContentLoaded', () => { clock = new Countdown(CONFIG); });
