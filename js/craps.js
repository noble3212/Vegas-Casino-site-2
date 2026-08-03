const Craps = (() => {
    const DICE_FACES = ['⚀','⚁','⚂','⚃','⚄','⚅'];
    let phase = 'comeout';
    let point = 0;
    let bet = 0;
    let betType = 'pass';

    function rollDice() {
        const d1 = Math.floor(Math.random() * 6) + 1;
        const d2 = Math.floor(Math.random() * 6) + 1;
        return { d1, d2, total: d1 + d2 };
    }

    function animateDice(d1, d2, callback) {
        const die1El = document.getElementById('die1');
        const die2El = document.getElementById('die2');
        die1El.classList.add('rolling');
        die2El.classList.add('rolling');

        let frame = 0;
        const interval = setInterval(() => {
            frame++;
            die1El.textContent = DICE_FACES[Math.floor(Math.random() * 6)];
            die2El.textContent = DICE_FACES[Math.floor(Math.random() * 6)];
            if (frame >= 15) {
                clearInterval(interval);
                die1El.classList.remove('rolling');
                die2El.classList.remove('rolling');
                die1El.textContent = DICE_FACES[d1 - 1];
                die2El.textContent = DICE_FACES[d2 - 1];
                callback();
            }
        }, 60);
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

    function updateDisplay() {
        document.getElementById('craps-phase').textContent =
            phase === 'comeout' ? 'COME OUT ROLL' : `POINT: ${point}`;
        document.getElementById('craps-point').textContent =
            phase === 'point' ? `Make ${point} before 7!` : '';
    }

    function roll() {
        if (phase === 'idle') return;
        bet = parseInt(document.getElementById('bet-input').value) || 25;
        if (Wallet.get() < bet) {
            log('Insufficient balance!', 'loss');
            if (Wallet.get() < 5) showBrokeOverlay();
            return;
        }

        if (phase === 'comeout') {
            Wallet.subtract(bet);
            Wallet.updateDisplay();
        }

        document.getElementById('roll-btn').disabled = true;
        document.getElementById('craps-result').textContent = '';

        const result = rollDice();
        animateDice(result.d1, result.d2, () => {
            processRoll(result);
            document.getElementById('roll-btn').disabled = false;
        });
    }

    function processRoll(result) {
        const { d1, d2, total } = result;
        log(`Rolled: ${d1}+${d2} = ${total}`, 'info');

        if (phase === 'comeout') {
            if (total === 7 || total === 11) {
                const win = bet * 2;
                Wallet.add(win);
                Wallet.addWin(bet);
                Wallet.playSound('win');
                log(`Pass wins! ${total}! +$${bet}`, 'win');
                showResult(`PASS LINE WINS! +$${bet}`, 'win');
                phase = 'comeout';
            } else if (total === 2 || total === 3 || total === 12) {
                Wallet.addLoss(bet);
                Wallet.playSound('lose');
                log(`Craps! ${total} - You lose $${bet}`, 'loss');
                showResult(`CRAPS ${total}! LOSE $${bet}`, 'lose');
                phase = 'comeout';
            } else {
                point = total;
                phase = 'point';
                log(`Point is ${point}`, 'info');
                showResult(`Point: ${point} — Roll ${point} before 7!`, '');
            }
        } else {
            if (total === point) {
                const win = bet * 2;
                Wallet.add(win);
                Wallet.addWin(bet);
                Wallet.playSound('win');
                log(`Hit the point ${point}! +$${bet}`, 'win');
                showResult(`POINT HIT! +$${bet}`, 'win');
                phase = 'comeout';
                point = 0;
            } else if (total === 7) {
                Wallet.addLoss(bet);
                Wallet.playSound('lose');
                log(`Seven out! - $${bet}`, 'loss');
                showResult(`SEVEN OUT! LOSE $${bet}`, 'lose');
                phase = 'comeout';
                point = 0;
            } else {
                log(`No decision. Roll again.`, 'info');
                showResult(`Roll again — need ${point} or 7`, '');
            }
        }

        Wallet.updateDisplay();
        updateDisplay();
    }

    function showResult(text, cls) {
        const el = document.getElementById('craps-result');
        el.textContent = text;
        el.className = 'bj-result ' + (cls || '');
    }

    function init() {
        updateDisplay();
    }

    return { roll, resetBalance, init };
})();

Craps.init();
