const Mines = (() => {
    const GRID_SIZE = 5;
    let grid = [];
    let revealed = [];
    let mines = [];
    let bet = 0;
    let bombs = 5;
    let gemsFound = 0;
    let gameOver = true;
    let currentMult = 1;

    function calcMultiplier(gems, totalBombs) {
        const safe = GRID_SIZE * GRID_SIZE - totalBombs;
        let mult = 1;
        for (let i = 0; i < gems; i++) {
            mult *= (safe - i) > 0 ? (GRID_SIZE * GRID_SIZE - i) / (safe - i) : 1;
        }
        return Math.floor(mult * 100) / 100;
    }

    function buildGrid() {
        const gridEl = document.getElementById('mines-grid');
        gridEl.style.gridTemplateColumns = `repeat(${GRID_SIZE}, 1fr)`;
        gridEl.innerHTML = '';
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                const cell = document.createElement('div');
                cell.className = 'mines-cell';
                cell.dataset.idx = r * GRID_SIZE + c;
                cell.onclick = () => revealCell(parseInt(cell.dataset.idx));
                gridEl.appendChild(cell);
            }
        }
    }

    function updateInfo() {
        document.getElementById('current-bet').textContent = bet;
        document.getElementById('gem-count').textContent = gemsFound;
        document.getElementById('current-mult').textContent = currentMult.toFixed(2);
        document.getElementById('potential-win').textContent = Math.floor(bet * currentMult);
    }

    function start() {
        if (!gameOver) return;
        bet = parseInt(document.getElementById('bet-input').value) || 25;
        bombs = parseInt(document.getElementById('bombs-input').value) || 5;
        if (bombs < 1 || bombs > 24) bombs = 5;

        if (Wallet.get() < bet) {
            log('Insufficient balance!', 'loss');
            if (Wallet.get() < 5) showBrokeOverlay();
            return;
        }

        Wallet.subtract(bet);
        Wallet.updateDisplay();

        grid = Array(GRID_SIZE * GRID_SIZE).fill('gem');
        revealed = Array(GRID_SIZE * GRID_SIZE).fill(false);
        mines = [];
        gemsFound = 0;
        gameOver = false;
        currentMult = 1;

        const safe = GRID_SIZE * GRID_SIZE - bombs;
        const positions = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => i);
        for (let i = positions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [positions[i], positions[j]] = [positions[j], positions[i]];
        }
        for (let i = 0; i < bombs; i++) {
            grid[positions[i]] = 'mine';
            mines.push(positions[i]);
        }

        buildGrid();
        updateInfo();
        document.getElementById('mines-result').textContent = '';
        document.getElementById('mines-start-btn').style.display = 'none';
        document.getElementById('mines-cashout-btn').style.display = '';
        document.getElementById('broke-overlay').style.display = 'none';
        log(`Started: $${bet} with ${bombs} bombs`, 'info');
    }

    function revealCell(idx) {
        if (gameOver || revealed[idx]) return;
        revealed[idx] = true;

        const cell = document.querySelectorAll('.mines-cell')[idx];

        if (grid[idx] === 'mine') {
            cell.classList.add('mine');
            cell.textContent = '💣';
            gameOver = true;
            Wallet.addLoss(bet);
            Wallet.playSound('lose');
            log(`BOOM! Hit a mine. Lost $${bet}`, 'loss');
            document.getElementById('mines-result').textContent = `BOOM! LOSE $${bet}`;
            document.getElementById('mines-result').className = 'bj-result lose';
            document.getElementById('mines-cashout-btn').style.display = 'none';
            document.getElementById('mines-start-btn').style.display = '';
            revealAll();
        } else {
            cell.classList.add('gem');
            cell.textContent = '💎';
            gemsFound++;
            currentMult = calcMultiplier(gemsFound, bombs);
            updateInfo();
            Wallet.playSound('chip');
            log(`Gem #${gemsFound}! Mult: ${currentMult.toFixed(2)}x`, 'win');

            if (gemsFound === GRID_SIZE * GRID_SIZE - bombs) {
                cashout();
            }
        }
    }

    function cashout() {
        if (gameOver || gemsFound === 0) return;
        const win = Math.floor(bet * currentMult);
        Wallet.add(win);
        Wallet.addWin(win - bet);
        Wallet.playSound('win');
        log(`Cashed out: ${currentMult.toFixed(2)}x = $${win}!`, 'win');
        document.getElementById('mines-result').textContent = `CASH OUT! $${win} (${currentMult.toFixed(2)}x)`;
        document.getElementById('mines-result').className = 'bj-result win';
        gameOver = true;
        document.getElementById('mines-cashout-btn').style.display = 'none';
        document.getElementById('mines-start-btn').style.display = '';
        revealAll();
        Wallet.updateDisplay();
    }

    function revealAll() {
        const cells = document.querySelectorAll('.mines-cell');
        for (let i = 0; i < grid.length; i++) {
            if (!revealed[i]) {
                revealed[i] = true;
                if (grid[i] === 'mine') {
                    cells[i].classList.add('mine');
                    cells[i].textContent = '💣';
                } else {
                    cells[i].classList.add('safe');
                    cells[i].textContent = '💎';
                }
            }
        }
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
        updateInfo();
    }

    return { start, cashout, resetBalance, init };
})();

Mines.init();
