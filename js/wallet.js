const Wallet = {
    KEY: 'vegas_balance',
    STATS_KEY: 'vegas_stats',
    BONUS_KEY: 'vegas_last_bonus',
    SOUND_KEY: 'vegas_sound',
    DEFAULT: 10000,
    DAILY_BONUS: 500,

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

    // Daily bonus
    canClaimBonus() {
        const last = localStorage.getItem(this.BONUS_KEY);
        if (!last) return true;
        const elapsed = Date.now() - parseInt(last);
        return elapsed >= 24 * 60 * 60 * 1000; // 24 hours
    },

    claimBonus() {
        if (!this.canClaimBonus()) return false;
        this.add(this.DAILY_BONUS);
        localStorage.setItem(this.BONUS_KEY, Date.now().toString());
        this.updateDisplay();
        return true;
    },

    getBonusTimeLeft() {
        const last = localStorage.getItem(this.BONUS_KEY);
        if (!last) return 0;
        const elapsed = Date.now() - parseInt(last);
        const remaining = 24 * 60 * 60 * 1000 - elapsed;
        return remaining > 0 ? remaining : 0;
    },

    // Stats tracking
    getStats() {
        const raw = localStorage.getItem(this.STATS_KEY);
        return raw ? JSON.parse(raw) : { won: 0, lost: 0, totalWon: 0, totalLost: 0, biggestWin: 0 };
    },

    addWin(amount) {
        const stats = this.getStats();
        stats.won++;
        stats.totalWon += amount;
        if (amount > stats.biggestWin) stats.biggestWin = amount;
        localStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
    },

    addLoss(amount) {
        const stats = this.getStats();
        stats.lost++;
        stats.totalLost += amount;
        localStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
    },

    // Sound toggle
    getSound() {
        return localStorage.getItem(this.SOUND_KEY) !== 'off';
    },

    toggleSound() {
        const current = this.getSound();
        localStorage.setItem(this.SOUND_KEY, current ? 'off' : 'on');
        return !current;
    },

    // Sound effects
    playSound(type) {
        if (!this.getSound()) return;
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.connect(gain);
            gain.connect(ctx.destination);
            gain.gain.value = 0.1;

            switch(type) {
                case 'win':
                    osc.frequency.value = 880;
                    osc.start();
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
                    osc.stop(ctx.currentTime + 0.3);
                    break;
                case 'lose':
                    osc.frequency.value = 220;
                    osc.start();
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
                    osc.stop(ctx.currentTime + 0.5);
                    break;
                case 'chip':
                    osc.frequency.value = 1200;
                    osc.start();
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
                    osc.stop(ctx.currentTime + 0.1);
                    break;
                case 'jackpot':
                    osc.frequency.value = 523;
                    osc.start();
                    osc.frequency.linearRampToValueAtTime(1047, ctx.currentTime + 0.5);
                    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
                    osc.stop(ctx.currentTime + 0.8);
                    break;
            }
        } catch(e) {}
    },

    init() {
        this.updateDisplay();
        const resetBtn = document.getElementById('reset-balance');
        if (resetBtn) resetBtn.addEventListener('click', () => this.reset());

        const bonusBtn = document.getElementById('claim-bonus');
        if (bonusBtn) {
            const updateBonusBtn = () => {
                if (this.canClaimBonus()) {
                    bonusBtn.textContent = 'CLAIM $500';
                    bonusBtn.disabled = false;
                    bonusBtn.style.opacity = '1';
                } else {
                    const left = this.getBonusTimeLeft();
                    const hrs = Math.floor(left / 3600000);
                    const mins = Math.floor((left % 3600000) / 60000);
                    bonusBtn.textContent = `${hrs}h ${mins}m`;
                    bonusBtn.disabled = true;
                    bonusBtn.style.opacity = '0.5';
                }
            };
            bonusBtn.addEventListener('click', () => {
                if (this.claimBonus()) {
                    this.playSound('chip');
                    updateBonusBtn();
                }
            });
            updateBonusBtn();
            setInterval(updateBonusBtn, 60000);
        }

        const soundBtn = document.getElementById('sound-toggle');
        if (soundBtn) {
            const updateSoundBtn = () => {
                soundBtn.textContent = this.getSound() ? '🔊' : '🔇';
            };
            soundBtn.addEventListener('click', () => {
                this.toggleSound();
                updateSoundBtn();
            });
            updateSoundBtn();
        }
    }
};

Wallet.init();
