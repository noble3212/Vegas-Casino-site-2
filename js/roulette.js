const Roulette = (() => {
    const NUMBERS = [
        0, '00', 1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,
        19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36
    ];

    const RED = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
    const BLACK = [2,4,6,8,10,11,13,15,17,20,22,24,26,28,29,31,33,35];

    let bets = [];
    let spinning = false;
    let history = [];
    let lastBets = [];
    let favoriteBets = JSON.parse(localStorage.getItem('roulette_favorites') || '[]');

    function getColor(num) {
        if (num === 0 || num === '00') return 'green';
        return RED.includes(num) ? 'red' : 'black';
    }

    function buildGrid() {
        const grid = document.getElementById('roulette-grid');
        let html = '<div class="grid-row zero-row">';
        html += '<div class="grid-cell zero" data-num="0" onclick="Roulette.placeBet(0,\'straight\')">0</div>';
        html += '<div class="grid-cell zero" data-num="00" onclick="Roulette.placeBet(\'00\',\'straight\')">00</div>';
        html += '</div>';

        for (let row = 0; row < 12; row++) {
            html += '<div class="grid-row">';
            for (let col = 0; col < 3; col++) {
                const num = (row * 3) + col + 1;
                const color = getColor(num);
                html += `<div class="grid-cell ${color}" data-num="${num}" onclick="Roulette.placeBet(${num},'straight')">${num}</div>`;
            }
            html += '</div>';
        }

        // Outside bets
        html += '<div class="outside-row">';
        html += '<div class="outside-cell" onclick="Roulette.placeBet(\'1to18\',\'outside\')">1-18</div>';
        html += '<div class="outside-cell" onclick="Roulette.placeBet(\'even\',\'outside\')">EVEN</div>';
        html += '<div class="outside-cell red" onclick="Roulette.placeBet(\'red\',\'outside\')">RED</div>';
        html += '<div class="outside-cell black" onclick="Roulette.placeBet(\'black\',\'outside\')">BLACK</div>';
        html += '<div class="outside-cell" onclick="Roulette.placeBet(\'odd\',\'outside\')">ODD</div>';
        html += '<div class="outside-cell" onclick="Roulette.placeBet(\'19to36\',\'outside\')">19-36</div>';
        html += '</div>';

        html += '<div class="outside-row">';
        html += '<div class="outside-cell col" onclick="Roulette.placeBet(\'col1\',\'column\')">2:1</div>';
        html += '<div class="outside-cell col" onclick="Roulette.placeBet(\'col2\',\'column\')">2:1</div>';
        html += '<div class="outside-cell col" onclick="Roulette.placeBet(\'col3\',\'column\')">2:1</div>';
        html += '</div>';

        html += '<div class="outside-row">';
        html += '<div class="outside-cell dozen" onclick="Roulette.placeBet(\'dozen1\',\'dozen\')">1st 12</div>';
        html += '<div class="outside-cell dozen" onclick="Roulette.placeBet(\'dozen2\',\'dozen\')">2nd 12</div>';
        html += '<div class="outside-cell dozen" onclick="Roulette.placeBet(\'dozen3\',\'dozen\')">3rd 12</div>';
        html += '</div>';

        grid.innerHTML = html;
    }

    function placeBet(num, type) {
        if (spinning) return;
        const amount = parseInt(document.getElementById('bet-input').value) || 25;
        if (Wallet.get() < amount) {
            log('Insufficient balance!', 'loss');
            return;
        }

        bets.push({ num, type, amount });
        Wallet.subtract(amount);
        Wallet.updateDisplay();
        Wallet.playSound('chip');
        log(`Bet: $${amount} on ${num}`, 'info');
    }

    function clearBets() {
        if (spinning) return;
        let refund = 0;
        for (const b of bets) refund += b.amount;
        if (refund > 0) Wallet.add(refund);
        bets = [];
        Wallet.updateDisplay();
        log('Bets cleared', 'info');
    }

    function calculatePayout(result, bet) {
        const num = result;
        const betNum = bet.num;

        if (bet.type === 'straight') {
            return num === betNum ? bet.amount * 36 : 0;
        }

        if (bet.type === 'outside') {
            switch(betNum) {
                case 'red': return RED.includes(num) ? bet.amount * 2 : 0;
                case 'black': return BLACK.includes(num) ? bet.amount * 2 : 0;
                case 'odd': return (num !== 0 && num !== '00' && num % 2 === 1) ? bet.amount * 2 : 0;
                case 'even': return (num !== 0 && num !== '00' && num % 2 === 0) ? bet.amount * 2 : 0;
                case '1to18': return (num >= 1 && num <= 18) ? bet.amount * 2 : 0;
                case '19to36': return (num >= 19 && num <= 36) ? bet.amount * 2 : 0;
            }
        }

        if (bet.type === 'column') {
            const col = parseInt(betNum.replace('col', ''));
            if (num !== 0 && num !== '00' && ((num - 1) % 3) + 1 === col) {
                return bet.amount * 3;
            }
            return 0;
        }

        if (bet.type === 'dozen') {
            const dozen = parseInt(betNum.replace('dozen', ''));
            const min = (dozen - 1) * 12 + 1;
            const max = dozen * 12;
            if (num >= min && num <= max) return bet.amount * 3;
            return 0;
        }

        return 0;
    }

    function spin() {
        if (spinning || bets.length === 0) return;

        spinning = true;
        document.getElementById('spin-btn').disabled = true;

        const resultIdx = Math.floor(Math.random() * NUMBERS.length);
        const result = NUMBERS[resultIdx];

        // Animate wheel
        const wheelInner = document.getElementById('wheel-inner');
        const rotations = 5 + Math.random() * 3;
        const targetDeg = 360 * rotations - (resultIdx * (360 / NUMBERS.length));
        wheelInner.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
        wheelInner.style.transform = `rotate(${targetDeg}deg)`;

        setTimeout(() => {
            let totalPayout = 0;
            let totalBet = 0;

            for (const bet of bets) {
                totalBet += bet.amount;
                const payout = calculatePayout(result, bet);
                totalPayout += payout;
            }

            if (totalPayout > 0) {
                Wallet.add(totalPayout);
                Wallet.addWin(totalPayout);
                Wallet.playSound('win');
                log(`WIN: $${totalPayout} on ${result}!`, 'win');
            } else {
                Wallet.playSound('lose');
                log(`LOSE: $${totalBet} on ${result}`, 'loss');
            }

            // Update history
            history.unshift(result);
            if (history.length > 10) history.pop();
            updateHistory();

            // Show result
            document.getElementById('last-number').textContent = result;
            document.getElementById('last-number').className = `last-number ${getColor(result)}`;

            // Save last bets for repeat
            lastBets = bets.map(b => ({ ...b }));
            bets = [];
            Wallet.updateDisplay();
            spinning = false;
            document.getElementById('spin-btn').disabled = false;
        }, 4200);
    }

    function updateHistory() {
        const histEl = document.getElementById('history');
        histEl.innerHTML = history.map(n => `<span class="${getColor(n)}">${n}</span>`).join('');
    }

    function log(msg, cls) {
        const logEl = document.getElementById('log');
        const div = document.createElement('div');
        div.className = cls || '';
        div.textContent = msg;
        logEl.insertBefore(div, logEl.firstChild);
    }

    function repeatLast() {
        if (spinning || lastBets.length === 0) return;
        let totalNeeded = 0;
        for (const b of lastBets) totalNeeded += b.amount;
        if (Wallet.get() < totalNeeded) {
            log('Insufficient balance for repeat bet!', 'loss');
            return;
        }
        for (const b of lastBets) {
            bets.push({ ...b });
            Wallet.subtract(b.amount);
        }
        Wallet.updateDisplay();
        log(`Repeated ${lastBets.length} bets ($${totalNeeded})`, 'info');
    }

    function saveFavorite() {
        if (bets.length === 0) {
            log('Place bets first to save!', 'loss');
            return;
        }
        favoriteBets = bets.map(b => ({ ...b }));
        localStorage.setItem('roulette_favorites', JSON.stringify(favoriteBets));
        log(`Saved ${bets.length} bets as favorite`, 'win');
    }

    function loadFavorite() {
        if (spinning || favoriteBets.length === 0) {
            log('No favorite bets saved!', 'loss');
            return;
        }
        let totalNeeded = 0;
        for (const b of favoriteBets) totalNeeded += b.amount;
        if (Wallet.get() < totalNeeded) {
            log('Insufficient balance for favorite bets!', 'loss');
            return;
        }
        clearBets();
        for (const b of favoriteBets) {
            bets.push({ ...b });
            Wallet.subtract(b.amount);
        }
        Wallet.updateDisplay();
        log(`Loaded ${favoriteBets.length} favorite bets ($${totalNeeded})`, 'info');
    }

    function init() {
        buildGrid();
    }

    return { placeBet, clearBets, spin, repeatLast, saveFavorite, loadFavorite, init };
})();

Roulette.init();
