const Slots = (() => {
    const SYMBOLS = ['🍒','🍋','🍊','🍇','💎','7️⃣','🔔','⭐',' BAR'];
    const WEIGHTS = [25, 20, 18, 15, 10, 7, 5, 4, 3];
    const REELS = 5;
    const ROWS = 3;
    const VISIBLE = ROWS;

    const PAYTABLE = [
        { sym: '7️⃣',   pays: [0,0,0,50,200,1000] },
        { sym: '💎',   pays: [0,0,0,40,150,750] },
        { sym: '⭐',   pays: [0,0,0,30,100,500] },
        { sym: '🔔',   pays: [0,0,0,25,75,300] },
        { sym: '🍇',   pays: [0,0,5,20,50,200] },
        { sym: '🍊',   pays: [0,0,5,15,40,150] },
        { sym: '🍋',   pays: [0,0,5,10,30,100] },
        { sym: '🍒',   pays: [0,0,3,8,25,75] },
        { sym: ' BAR', pays: [0,0,2,5,15,50] },
    ];

    const WILD = '🃏';
    const SCATTER = '💰';
    const BONUS = '🎯';
    const WILD_SUBS = [WILD, '7️⃣', '💎', '⭐'];

    let grid = [];
    let spinning = false;
    let freeSpins = 0;
    let freeSpinMult = 1;
    let totalWon = 0;

    function weightedRandom() {
        const total = WEIGHTS.reduce((a,b) => a+b, 0);
        let r = Math.random() * total;
        for (let i = 0; i < SYMBOLS.length; i++) {
            r -= WEIGHTS[i];
            if (r <= 0) return SYMBOLS[i];
        }
        return SYMBOLS[0];
    }

    function generateGrid() {
        grid = [];
        for (let r = 0; r < REELS; r++) {
            grid[r] = [];
            for (let row = 0; row < ROWS; row++) {
                if (Math.random() < 0.02) grid[r][row] = SCATTER;
                else if (Math.random() < 0.015) grid[r][row] = BONUS;
                else if (Math.random() < 0.03) grid[r][row] = WILD;
                else grid[r][row] = weightedRandom();
            }
        }
    }

    function getSymbolAt(reel, row) {
        return grid[reel] ? grid[reel][row] : null;
    }

    function substitute(sym) {
        if (WILD_SUBS.includes(sym)) return sym;
        return sym;
    }

    function evaluatePaylines(lines) {
        const paylines = [];
        const patterns = generateLinePatterns(lines);
        let totalWin = 0;

        for (let i = 0; i < patterns.length; i++) {
            const pattern = patterns[i];
            const lineSymbols = pattern.map((row, col) => getSymbolAt(col, row));

            const result = evaluateLine(lineSymbols);
            if (result.win) {
                const payEntry = PAYTABLE.find(p => p.sym === result.symbol);
                const basePay = payEntry ? payEntry.pays[Math.min(result.count, 5)] : 0;
                const lineBet = parseInt(document.getElementById('bet-input').value) || 10;
                const win = basePay * lineBet;
                if (win > 0) {
                    totalWin += win;
                    paylines.push({
                        line: i + 1,
                        symbol: result.symbol,
                        count: result.count,
                        win: win,
                        pattern: pattern
                    });
                }
            }
        }
        return { totalWin, paylines };
    }

    function evaluateLine(symbols) {
        let first = null;
        let count = 0;

        for (let i = 0; i < symbols.length; i++) {
            const s = symbols[i];
            if (s === SCATTER || s === BONUS) continue;
            if (s === WILD) {
                if (!first) continue;
                count++;
                continue;
            }
            if (!first) {
                first = s;
                count = 1;
            } else if (s === first) {
                count++;
            } else {
                break;
            }
        }

        if (!first) {
            first = WILD;
            count = symbols.filter(s => s === WILD).length;
        }

        if (count >= 3 && first) {
            return { win: true, symbol: first, count };
        }
        return { win: false };
    }

    function countScatters() {
        let count = 0;
        for (let r = 0; r < REELS; r++)
            for (let row = 0; row < ROWS; row++)
                if (grid[r][row] === SCATTER) count++;
        return count;
    }

    function countBonuses() {
        let count = 0;
        for (let r = 0; r < REELS; r++)
            for (let row = 0; row < ROWS; row++)
                if (grid[r][row] === BONUS) count++;
        return count;
    }

    function generateLinePatterns(count) {
        const patterns = [];
        const mid = 1;
        const allPatterns = [
            [1,1,1,1,1],
            [0,0,0,0,0],
            [2,2,2,2,2],
            [0,1,2,1,0],
            [2,1,0,1,2],
            [0,0,1,2,2],
            [2,2,1,0,0],
            [1,0,0,0,1],
            [1,2,2,2,1],
            [0,1,1,1,0],
            [2,1,1,1,2],
            [1,0,1,0,1],
            [1,2,1,2,1],
            [0,0,0,1,2],
            [2,1,0,0,0],
            [0,2,2,2,0],
            [2,0,0,0,2],
            [0,1,0,1,0],
            [2,1,2,1,2],
            [1,1,0,1,1],
            [1,1,2,1,1],
            [0,2,0,2,0],
            [2,0,2,0,2],
            [1,0,2,0,1],
            [1,2,0,2,1],
            [0,1,2,1,0],
            [2,1,0,1,2],
            [0,2,1,2,0],
            [2,0,1,0,2],
            [1,0,1,2,1],
            [1,2,1,0,1],
            [0,0,1,0,0],
            [2,2,1,2,2],
            [1,1,0,0,0],
            [1,1,2,2,2],
            [0,0,2,0,0],
            [2,2,0,2,2],
            [0,2,2,0,0],
            [2,0,0,2,2],
            [0,0,2,2,0],
            [2,2,0,0,2],
            [1,0,0,1,1],
            [1,2,2,1,1],
            [1,1,0,2,1],
            [1,1,2,0,1],
            [0,1,1,1,0],
            [2,1,1,1,2],
            [0,2,0,0,0],
            [2,0,2,2,2],
        ];

        for (let i = 0; i < Math.min(count, allPatterns.length); i++) {
            patterns.push(allPatterns[i]);
        }
        return patterns;
    }

    function renderGrid() {
        for (let r = 0; r < REELS; r++) {
            const strip = document.getElementById('strip' + r);
            strip.innerHTML = '';
            strip.style.transform = 'translateY(0)';
            for (let row = 0; row < ROWS; row++) {
                const div = document.createElement('div');
                div.className = 'reel-symbol';
                div.textContent = grid[r][row];
                strip.appendChild(div);
            }
        }
    }

    function animateReels(callback) {
        const strips = [];
        for (let r = 0; r < REELS; r++) {
            strips.push(document.getElementById('strip' + r));
        }

        const symbolHeight = 200;
        let spinData = strips.map(() => ({ pos: 0, speed: 15 + Math.random() * 10, target: 0, done: false }));
        let frame = 0;

        function tick() {
            frame++;
            let allDone = true;

            for (let r = 0; r < REELS; r++) {
                const sd = spinData[r];
                const delay = r * 8;

                if (frame < delay) { allDone = false; continue; }

                if (!sd.done) {
                    sd.pos += sd.speed;
                    sd.speed *= 0.98;

                    if (sd.speed < 2) {
                        sd.done = true;
                        sd.pos = 0;
                    } else {
                        allDone = false;
                    }
                }

                const offset = sd.done ? 0 : -(sd.pos % (symbolHeight * 3));
                strips[r].style.transform = `translateY(${offset}px)`;
            }

            if (allDone) {
                renderGrid();
                callback();
            } else {
                requestAnimationFrame(tick);
            }
        }

        for (let r = 0; r < REELS; r++) {
            const strip = strips[r];
            strip.innerHTML = '';
            strip.style.transition = 'none';
            for (let i = 0; i < 15; i++) {
                const div = document.createElement('div');
                div.className = 'reel-symbol';
                div.textContent = weightedRandom();
                strip.appendChild(div);
            }
        }

        requestAnimationFrame(tick);
    }

    function log(msg, cls) {
        const logEl = document.getElementById('log');
        const div = document.createElement('div');
        div.className = cls || '';
        div.textContent = msg;
        logEl.insertBefore(div, logEl.firstChild);
        if (logEl.children.length > 50) logEl.removeChild(logEl.lastChild);
    }

    function updateInfo() {
        const bet = parseInt(document.getElementById('bet-input').value) || 10;
        const lines = parseInt(document.getElementById('lines-input').value) || 20;
        document.getElementById('current-bet').textContent = bet;
        document.getElementById('current-lines').textContent = lines;
        document.getElementById('total-bet').textContent = bet * lines;
        document.getElementById('bonus-cost').textContent = bet * lines * 25;
    }

    function showPaytable() {
        let html = '<table><tr><th>Symbol</th><th>x3</th><th>x4</th><th>x5</th></tr>';
        for (const p of PAYTABLE) {
            html += `<tr><td>${p.sym}</td><td>${p.pays[3]}</td><td>${p.pays[4]}</td><td>${p.pays[5]}</td></tr>`;
        }
        html += `<tr><td>${WILD} (Wild)</td><td colspan="3">Substitutes any except Scatter/Bonus</td></tr>`;
        html += `<tr><td>${SCATTER} (Scatter)</td><td colspan="3">3+ triggers Free Spins (any position)</td></tr>`;
        html += `<tr><td>${BONUS}</td><td colspan="3">3+ triggers Bonus Game</td></tr>`;
        html += '</table>';
        document.getElementById('paytable').innerHTML = html;
    }

    function spin() {
        if (spinning) return;
        const bet = parseInt(document.getElementById('bet-input').value) || 10;
        const lines = parseInt(document.getElementById('lines-input').value) || 20;
        const totalBet = bet * lines;

        if (freeSpins <= 0 && Wallet.get() < totalBet) {
            log('Insufficient balance!', 'loss');
            return;
        }

        spinning = true;
        document.getElementById('spin-btn').disabled = true;
        document.getElementById('win-display').style.display = 'none';
        document.getElementById('bonus-banner').style.display = 'none';

        if (freeSpins <= 0) {
            Wallet.subtract(totalBet);
        } else {
            freeSpins--;
            document.getElementById('free-spins-count').textContent = freeSpins;
            if (freeSpins <= 0) {
                document.getElementById('free-spins-banner').style.display = 'none';
                freeSpinMult = 1;
            }
        }

        log(freeSpins > 0 ? `Free Spin (${freeSpins} left)` : `Spin: $${totalBet}`, 'info');

        generateGrid();

        animateReels(() => {
            const result = evaluatePaylines(lines);
            const scatters = countScatters();
            const bonuses = countBonuses();

            let winAmount = result.totalWin * freeSpinMult;

            if (result.totalWin > 0) {
                Wallet.add(winAmount);
                log(`Line wins: $${winAmount} (${freeSpinMult > 1 ? freeSpinMult + 'x mult! ' : ''}${result.paylines.length} lines hit)`, 'win');
                for (const pl of result.paylines) {
                    log(`  Line ${pl.line}: ${pl.symbol} x${pl.count} = $${pl.win}`, 'win');
                }
            }

            if (scatters >= 3) {
                const fs = scatters === 3 ? 10 : scatters === 4 ? 15 : 25;
                freeSpins += fs;
                freeSpinMult = Math.max(freeSpinMult, scatters >= 5 ? 3 : scatters >= 4 ? 2 : 1);
                document.getElementById('free-spins-banner').style.display = 'block';
                document.getElementById('free-spins-count').textContent = freeSpins;
                document.getElementById('free-spins-mult').textContent = freeSpinMult;
                log(`SCATTER! ${scatters}x ${SCATTER} - ${fs} Free Spins!`, 'win');
                showBonusBanner(`FREE SPINS! ${fs} spins at ${freeSpinMult}x!`);
            }

            if (bonuses >= 3) {
                triggerBonusGame(bonuses);
            }

            if (winAmount > 0) {
                const winEl = document.getElementById('win-display');
                winEl.textContent = `WIN $${winAmount.toLocaleString()}`;
                winEl.style.display = 'block';
            }

            if (result.totalWin === 0 && scatters < 3 && bonuses < 3) {
                log('No win', 'loss');
            }

            totalWon += winAmount;
            spinning = false;
            document.getElementById('spin-btn').disabled = false;
            Wallet.updateDisplay();
        });
    }

    function triggerBonusGame(scatterCount) {
        const bet = parseInt(document.getElementById('bet-input').value) || 10;
        const lines = parseInt(document.getElementById('lines-input').value) || 20;
        const mult = scatterCount >= 5 ? 500 : scatterCount >= 4 ? 100 : 50;
        const bonusWin = bet * lines * mult;
        Wallet.add(bonusWin);
        log(`BONUS GAME! ${scatterCount}x ${BONUS} = $${bonusWin}!`, 'win');
        showBonusBanner(`BONUS WIN: $${bonusWin.toLocaleString()}!`);
    }

    function showBonusBanner(text) {
        const banner = document.getElementById('bonus-banner');
        banner.textContent = text;
        banner.style.display = 'block';
    }

    function buyBonus() {
        if (spinning) return;
        const bet = parseInt(document.getElementById('bet-input').value) || 10;
        const lines = parseInt(document.getElementById('lines-input').value) || 20;
        const cost = bet * lines * 25;

        if (Wallet.get() < cost) {
            log('Insufficient balance for Bonus Buy!', 'loss');
            return;
        }

        Wallet.subtract(cost);
        log(`Bonus Buy: -$${cost}`, 'info');
        Wallet.updateDisplay();

        spinning = true;
        document.getElementById('spin-btn').disabled = true;

        for (let r = 0; r < REELS; r++) {
            grid[r] = [];
            for (let row = 0; row < ROWS; row++) {
                const rnd = Math.random();
                if (rnd < 0.08) grid[r][row] = SCATTER;
                else if (rnd < 0.12) grid[r][row] = BONUS;
                else if (rnd < 0.15) grid[r][row] = WILD;
                else grid[r][row] = weightedRandom();
            }
        }

        let guaranteed = 0;
        for (let r = 0; r < REELS; r++) {
            for (let row = 0; row < ROWS; row++) {
                if (grid[r][row] === SCATTER) guaranteed++;
            }
        }
        if (guaranteed < 3) {
            const needed = 3 - guaranteed;
            let placed = 0;
            for (let r = 0; r < REELS && placed < needed; r++) {
                for (let row = 0; row < ROWS && placed < needed; row++) {
                    if (grid[r][row] !== SCATTER && grid[r][row] !== BONUS) {
                        grid[r][row] = SCATTER;
                        placed++;
                    }
                }
            }
        }

        animateReels(() => {
            const scatters = countScatters();
            const fs = scatters >= 5 ? 25 : scatters >= 4 ? 15 : 10;
            freeSpins += fs;
            freeSpinMult = scatters >= 5 ? 3 : scatters >= 4 ? 2 : 1;
            document.getElementById('free-spins-banner').style.display = 'block';
            document.getElementById('free-spins-count').textContent = freeSpins;
            document.getElementById('free-spins-mult').textContent = freeSpinMult;
            log(`Bonus Buy triggered! ${fs} Free Spins at ${freeSpinMult}x!`, 'win');
            showBonusBanner(`BONUS: ${fs} FREE SPINS at ${freeSpinMult}x!`);
            spinning = false;
            document.getElementById('spin-btn').disabled = false;
        });
    }

    function init() {
        showPaytable();
        updateInfo();
        document.getElementById('bet-input').addEventListener('change', updateInfo);
        document.getElementById('lines-input').addEventListener('change', updateInfo);
        generateGrid();
        renderGrid();
    }

    return { spin, buyBonus, init };
})();

Slots.init();
