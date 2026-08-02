const Wallet = {
    KEY: 'vegas_balance',
    DEFAULT: 10000,

    get() {
        const v = localStorage.getItem(this.KEY);
        return v ? parseInt(v, 10) : this.DEFAULT;
    },

    set(amount) {
        localStorage.setItem(this.KEY, Math.max(0, amount));
        this.updateDisplay();
    },

    add(amount) { this.set(this.get() + amount); },
    subtract(amount) { this.set(this.get() - amount); },

    updateDisplay() {
        const el = document.getElementById('balance');
        if (el) el.textContent = '$' + this.get().toLocaleString();
    },

    reset() {
        this.set(this.DEFAULT);
    },

    init() {
        this.updateDisplay();
        const resetBtn = document.getElementById('reset-balance');
        if (resetBtn) resetBtn.addEventListener('click', () => this.reset());
    }
};

Wallet.init();
