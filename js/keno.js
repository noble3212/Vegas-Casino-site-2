const Keno = (() => {
    const GRID_SIZE = 8;
    const MAX_PICKS = 10;
    const DRAW_COUNT = 20;

    const PAYOUTS = {
        1: { 1: 3 },
        2: { 1: 1, 2: 5 },
        3: { 1: 0, 2: 2, 3: 12 },
        4: { 1: 0, 2: 1, 3: 5, 4: 30 },
        5: { 1: 0, 2: 0, 3: 3, 4: 15, 5: 75 },
        6: { 1: 0, 2: 0, 3: 2, 4: 8, 5: 40, 6: 150 },
        7: { 1: 0, 2: 0, 3: 1, 4: 5, 5: 20, 6: 80, 7: 300 },
        8: { 1: 0, 2: 0, 3: 0, 4: 3, 5: 12, 6: 40, 7: 150, 8: 500 },
        9: { 1: 0, 2: 0, 3: 0, 4: 2, 5: 8, 6: 25, 7: 80, 8: 250, 9: 750 },
        10: { 1: 0, 2: 0, 3: 0, 4: 1, 5: 5, 6: 15, 7: 50, 8: 150, 9: 500, 10: 1000 },
    };

    let picks = [];
    let drawn = [];
    let playing = false;

    function buildGrid() {
        const gridEl = document.getElementById('keno-grid');
        gridEl.innerHTML = '';
        for (let n = 1; n <= 80; n++) {
            const cell = document.createElement('div');
            cell.className = 'keno-cell';
            cell.textContent = n;
            cell.dataset.num = n;
            cell.onclick = () => togglePick(n);
            gridEl.appendChild(cell);
        }
    }

    function togglePick(num) {
        if (playing) return;
        const idx = picks.indexOf(num);
        if (idx >= 0) {
            picks.splice(idx, 1);
        } else if (picks.length < MAX_PICKS) {
            picks.push(num);
        }
        updateDisplay();
    }

    function clearPicks() {
        if (playing) return;
        picks = [];
        updateDisplay();
    }

    function quickPick() {
        if (playing) return;
        picks = [];
        const nums = Array.from({ length: 80 }, (_, i) => i + 1);
        for (let i = nums.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [nums[i], nums[j]] = [nums[j], nums[i]];
        }
        for (let i = 0; i < MAX_PICKS; i++) picks.push(nums[i]);
        updateDisplay();
    }

    function updateDisplay() {
        document.getElementById('current-bet').textContent =
            parseInt(document.getElementById('bet-input').value) || 25;
        document.getElementById('picked-count').textContent = picks.length;
        document.getElementById('hit-count').textContent = 0;

        document.querySelectorAll('.keno-cell').forEach(cell => {
            const n = parseInt(cell.dataset.num);
            cell.classList.toggle('picked', picks.includes(n));
            cell.classList.remove('drawn', 'hit');
        });
    }

    function buildPaytable() {
        let html = '<table><tr><th>Picks</th><th>3 Hits</th><th>4 Hits</th><th>5 Hits</th><th>6+ Hits</th></tr>';
        for (let p = 1; p <= 10; p++) {
            const pay = PAYOUTS[p];
            html += `<tr><td>${p}</td>`;
            for (let h = 3; h <= 6; h++) {
                const val = pay[h] || pay[Math.min(h, Object.keys(pay).pop())] || 0;
                html += `<td>${val > 0 ? val + 'x' : '-'}</td>`;
            }
            html += '</tr>';
        }
        html += '</table>';
        document.getElementById('keno-paytable').innerHTML = html;
    }

    function play() {
        if (playing || picks.length === 0) {
            log('Pick at least 1 number!', 'loss');
            return;
        }

        const bet = parseInt(document.getElementById('bet-input').value) || 25;
        if (Wallet.get() < bet) {
            log('Insufficient balance!', 'loss');
            if (Wallet.get() < 5) showBrokeOverlay();
            return;
        }

        Wallet.subtract(bet);
        Wallet.updateDisplay();
        playing = true;
        document.getElementById('play-btn').disabled = true;

        drawn = [];
        const allNums = Array.from({ length: 80 }, (_, i) => i + 1);
        for (let i = allNums.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allNums[i], allNums[j]] = [allNums[j], allNums[i]];
        }
        for (let i = 0; i < DRAW_COUNT; i++) drawn.push(allNums[i]);

        animateDraw(bet, 0);
    }

    function animateDraw(bet, step) {
        if (step >= DRAW_COUNT) {
            finishGame(bet);
            return;
        }

        const num = drawn[step];
        const cell = document.querySelector(`.keno-cell[data-num="${num}"]`);
        cell.classList.add('drawn');

        if (picks.includes(num)) {
            cell.classList.add('hit');
            Wallet.playSound('chip');
        }

        document.getElementById('keno-drawn').innerHTML =
            drawn.slice(0, step + 1).map(n =>
                `<span class="keno-drawn-num ${picks.includes(n) ? 'hit' : ''}">${n}</span>`
            ).join('');

        setTimeout(() => animateDraw(bet, step +1), 150);
    }

    function finishGame(bet) {
        let hits = 0;
        for (const n of drawn) {
            if (picks.includes(n)) hits++;
        }

        const pickCount = picks.length;
        const payTable = PAYOUTS[pickCount];
        const mult = payTable[hits] || 0;
        const win = Math.floor(bet * mult);

        document.getElementById('hit-count').textContent = hits;

        if (win > 0) {
            Wallet.add(win);
            Wallet.addWin(win - bet);
            Wallet.playSound('jackpot');
            log(`${hits} hits! ${mult}x = $${win}!`, 'win');
        } else {
            Wallet.addLoss(bet);
            Wallet.playSound('lose');
            log(`${hits} hits. No payout. Lost $${bet}`, 'loss');
        }

        const resultEl = document.getElementById('keno-result');
        resultEl.textContent = win > 0 ? `${hits} HITS! WIN $${win}!` : `${hits} hits — No win`;
        resultEl.className = 'bj-result ' + (win > 0 ? 'win' : 'lose');

        Wallet.updateDisplay();
        playing = false;
        document.getElementById('play-btn').disabled = false;
    }

    function showBrokeOverlay() {
        document.getElementById('broke-overlay').style.display = 'flex';
    }

    function resetBalance() {
        Wallet.reset();
        Wallet.updateDisplay();
        document.getElementById('broke-overlay').style.display = 'none';
        log('Balance reset to $10,000!', 'win');
    }

    function log(msg, cls) {
        const logEl = document.getElementById('log');
        const div = document.createElement('div');
        div.className = cls || '';
        div.textContent = msg;
        logEl.insertBefore(div, logEl.firstChild);
    }

    function init() {
        buildGrid();
        buildPaytable();
        updateDisplay();
    }

    return { play, clearPicks, quickPick, resetBalance, init };
})();

Keno.init();
