const Plinko = (() => {
    const MULTIPLIERS = {
        low: {
            8: [5.6, 2.1, 1.1, 1, 0.5, 1, 1.1, 2.1, 5.6],
            9: [5.6, 2, 1.6, 1, 0.7, 0.7, 1, 1.6, 2, 5.6],
            10: [8.9, 3, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 3, 8.9],
            11: [8.4, 3, 1.9, 1.3, 1, 0.7, 0.7, 1, 1.3, 1.9, 3, 8.4],
            12: [10, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 10]
        },
        medium: {
            8: [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13],
            9: [18, 4, 1.7, 0.9, 0.5, 0.5, 0.9, 1.7, 4, 18],
            10: [22, 5, 2, 1.4, 0.6, 0.4, 0.6, 1.4, 2, 5, 22],
            11: [24, 6, 3, 1.8, 0.7, 0.5, 0.5, 0.7, 1.8, 3, 6, 24],
            12: [33, 11, 4, 2, 1.1, 0.6, 0.3, 0.6, 1.1, 2, 4, 11, 33]
        },
        high: {
            8: [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29],
            9: [43, 7, 2, 0.6, 0.2, 0.2, 0.6, 2, 7, 43],
            10: [76, 10, 3, 0.9, 0.3, 0.2, 0.3, 0.9, 3, 10, 76],
            11: [120, 14, 5.2, 1.4, 0.4, 0.2, 0.2, 0.4, 1.4, 5.2, 14, 120],
            12: [170, 24, 8.1, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 8.1, 24, 170]
        }
    };

    let board = [];
    let rows = 10;
    let dropping = false;

    function getMultipliers() {
        const risk = document.getElementById('risk-select').value;
        return MULTIPLIERS[risk][rows];
    }

    function updateMultipliers() {
        const multipliers = getMultipliers();
        const slotsEl = document.getElementById('plinko-slots');
        slotsEl.innerHTML = multipliers.map((m, i) => 
            `<div class="plinko-slot ${getSlotColor(m)}">${m}x</div>`
        ).join('');
    }

    function getSlotColor(mult) {
        if (mult >= 10) return 'jackpot';
        if (mult >= 5) return 'high';
        if (mult >= 2) return 'medium';
        return 'low';
    }

    function updateBoard() {
        rows = parseInt(document.getElementById('rows-select').value);
        buildBoard();
        updateMultipliers();
    }

    function buildBoard() {
        const boardEl = document.getElementById('plinko-board');
        let html = '';

        for (let r = 0; r < rows; r++) {
            const pegs = r + 3;
            html += '<div class="plinko-row">';
            for (let p = 0; p < pegs; p++) {
                html += '<div class="plinko-peg"></div>';
            }
            html += '</div>';
        }

        boardEl.innerHTML = html;
        board = [];
    }

    function drop() {
        if (dropping) return;
        const bet = parseInt(document.getElementById('bet-input').value) || 25;
        if (Wallet.get() < bet) {
            log('Insufficient balance!', 'loss');
            return;
        }

        Wallet.subtract(bet);
        Wallet.updateDisplay();
        dropping = true;

        const multipliers = getMultipliers();
        const slotsCount = multipliers.length;

        // Simulate ball path
        let position = Math.floor(slotsCount / 2);
        const path = [position];

        for (let r = 0; r < rows; r++) {
            // Ball goes left or right
            if (Math.random() < 0.5) {
                position = Math.min(position + 1, slotsCount - 1);
            } else {
                position = Math.max(position - 1, 0);
            }
            path.push(position);
        }

        // Animate ball
        animateBall(path, () => {
            const multiplier = multipliers[position];
            const win = Math.floor(bet * multiplier);

            if (win > 0) {
                Wallet.add(win);
                Wallet.addWin(win);
                Wallet.playSound(multiplier >= 5 ? 'jackpot' : 'win');
                log(`Ball landed: ${multiplier}x = $${win}!`, multiplier >= 2 ? 'win' : 'info');
            } else {
                Wallet.playSound('lose');
                log(`Ball landed: ${multiplier}x`, 'loss');
            }

            Wallet.updateDisplay();
            dropping = false;
        });
    }

    function animateBall(path, callback) {
        const pegs = document.querySelectorAll('.plinko-peg');
        const rows = document.querySelectorAll('.plinko-row');

        let step = 0;
        const interval = setInterval(() => {
            if (step >= path.length) {
                clearInterval(interval);
                callback();
                return;
            }

            // Highlight current position
            pegs.forEach(p => p.style.background = '');
            if (step < rows.length) {
                const rowPegs = rows[step].querySelectorAll('.plinko-peg');
                const pos = path[step];
                if (pos < rowPegs.length) {
                    rowPegs[pos].style.background = 'var(--gold)';
                    rowPegs[pos].style.boxShadow = '0 0 10px var(--gold)';
                }
            }

            step++;
        }, 100);
    }

    function dropMulti(count) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => drop(), i * 500);
        }
    }

    function log(msg, cls) {
        const logEl = document.getElementById('log');
        const div = document.createElement('div');
        div.className = cls || '';
        div.textContent = msg;
        logEl.insertBefore(div, logEl.firstChild);
    }

    function init() {
        buildBoard();
        updateMultipliers();
        document.getElementById('bet-input').addEventListener('change', () => {
            document.getElementById('drop-cost').textContent = document.getElementById('bet-input').value;
        });
    }

    return { drop, dropMulti, updateBoard, updateMultipliers, init };
})();

Plinko.init();
