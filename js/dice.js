const Dice = (() => {
    const DICE_FACES = ['⚀','⚁','⚂','⚃','⚄','⚅'];
    let currentBet = 'pass';
    let point = 0;
    let rolling = false;
    let betPlaced = false;
    let comeOut = true;

    function dieFace(n) { return DICE_FACES[n - 1]; }

    function log(msg, cls) {
        const logEl = document.getElementById('log');
        const div = document.createElement('div');
        div.className = cls || '';
        div.textContent = msg;
        logEl.insertBefore(div, logEl.firstChild);
    }

    function setBet(type) {
        currentBet = type;
        document.querySelectorAll('.dice-bet-btn').forEach(btn => {
            btn.className = 'dice-bet-btn' + (btn.dataset.bet === type ? ' selected' : '');
        });
    }

    function clearBet() {
        point = 0;
        comeOut = true;
        betPlaced = false;
        document.getElementById('point-display').style.display = 'none';
        document.getElementById('game-status').textContent = 'Place your bet and roll!';
        document.getElementById('dice-total').textContent = '';
        document.getElementById('die1').textContent = '⚀';
        document.getElementById('die2').textContent = '⚀';
    }

    function roll() {
        if (rolling) return;
        const bet = parseInt(document.getElementById('bet-input').value) || 25;
        if (!betPlaced && Wallet.get() < bet) {
            log('Insufficient balance!', 'loss');
            return;
        }

        if (!betPlaced) {
            Wallet.subtract(bet);
            Wallet.updateDisplay();
            betPlaced = true;
        }

        rolling = true;
        document.getElementById('roll-btn').disabled = true;

        const d1 = document.getElementById('die1');
        const d2 = document.getElementById('die2');
        d1.className = 'die rolling';
        d2.className = 'die rolling';

        let frames = 0;
        const interval = setInterval(() => {
            d1.textContent = dieFace(Math.ceil(Math.random() * 6));
            d2.textContent = dieFace(Math.ceil(Math.random() * 6));
            frames++;
            if (frames > 15) {
                clearInterval(interval);
                const v1 = Math.ceil(Math.random() * 6);
                const v2 = Math.ceil(Math.random() * 6);
                d1.textContent = dieFace(v1);
                d2.textContent = dieFace(v2);
                d1.className = 'die';
                d2.className = 'die';
                resolveRoll(v1 + v2, v1 === v2, v1, v2);
            }
        }, 80);
    }

    function resolveRoll(total, hard, d1, d2) {
        const bet = parseInt(document.getElementById('bet-input').value) || 25;
        document.getElementById('dice-total').textContent = total;

        log(`Rolled: ${d1} + ${d2} = ${total}`, 'info');

        let payout = 0;
        let status = '';

        if (currentBet === 'pass') {
            if (comeOut) {
                if (total === 7 || total === 11) {
                    payout = bet * 2;
                    status = `PASS WIN! ${total} on come out! +$${payout}`;
                    betPlaced = false;
                } else if ([2, 3, 12].includes(total)) {
                    status = `PASS LOSE. ${total} on come out.`;
                    betPlaced = false;
                } else {
                    point = total;
                    comeOut = false;
                    document.getElementById('point-display').style.display = 'block';
                    document.getElementById('point-value').textContent = point;
                    document.getElementById('game-status').textContent = `Point is ${point}. Roll again!`;
                    log(`Point set to ${point}`, 'info');
                }
            } else {
                if (total === point) {
                    payout = bet * 2;
                    status = `PASS WIN! Hit the point ${point}! +$${payout}`;
                    point = 0;
                    comeOut = true;
                    betPlaced = false;
                    document.getElementById('point-display').style.display = 'none';
                } else if (total === 7) {
                    status = `PASS LOSE. Seven out.`;
                    point = 0;
                    comeOut = true;
                    betPlaced = false;
                    document.getElementById('point-display').style.display = 'none';
                }
            }
        } else if (currentBet === 'dontpass') {
            if (comeOut) {
                if (total === 2 || total === 3) {
                    payout = bet * 2;
                    status = `DON'T PASS WIN! +$${payout}`;
                    betPlaced = false;
                } else if (total === 7 || total === 11) {
                    status = `DON'T PASS LOSE. ${total} on come out.`;
                    betPlaced = false;
                } else if (total === 12) {
                    status = `DON'T PASS PUSH. 12 on come out.`;
                    betPlaced = false;
                } else {
                    point = total;
                    comeOut = false;
                    document.getElementById('point-display').style.display = 'block';
                    document.getElementById('point-value').textContent = point;
                    document.getElementById('game-status').textContent = `Point is ${point}. Hoping for 7!`;
                }
            } else {
                if (total === 7) {
                    payout = bet * 2;
                    status = `DON'T PASS WIN! Seven out against point ${point}! +$${payout}`;
                    point = 0;
                    comeOut = true;
                    betPlaced = false;
                    document.getElementById('point-display').style.display = 'none';
                } else if (total === point) {
                    status = `DON'T PASS LOSE. Point ${point} hit.`;
                    point = 0;
                    comeOut = true;
                    betPlaced = false;
                    document.getElementById('point-display').style.display = 'none';
                }
            }
        } else if (currentBet === 'field') {
            if ([2, 12].includes(total)) {
                payout = bet * 3;
                status = `FIELD WIN! ${total} pays 3:1! +$${payout}`;
            } else if ([3, 4, 9, 10, 11].includes(total)) {
                payout = bet * 2;
                status = `FIELD WIN! +$${payout}`;
            } else {
                status = `FIELD LOSE. ${total}.`;
            }
            betPlaced = false;
        } else if (currentBet === 'any7') {
            if (total === 7) {
                payout = bet * 5;
                status = `ANY 7 WIN! +$${payout}`;
            } else {
                status = `ANY 7 LOSE. ${total}.`;
            }
            betPlaced = false;
        } else if (currentBet === 'hard8') {
            if (hard && total === 8) {
                payout = bet * 10;
                status = `HARD 8 WIN! ${d1}+${d2}! +$${payout}`;
            } else {
                status = `HARD 8 LOSE. ${total} ${hard ? '(hard)' : '(easy)'}.`;
            }
            betPlaced = false;
        } else if (currentBet === 'hard6') {
            if (hard && total === 6) {
                payout = bet * 10;
                status = `HARD 6 WIN! ${d1}+${d2}! +$${payout}`;
            } else {
                status = `HARD 6 LOSE. ${total} ${hard ? '(hard)' : '(easy)'}.`;
            }
            betPlaced = false;
        } else if (currentBet === 'hard4') {
            if (hard && total === 4) {
                payout = bet * 8;
                status = `HARD 4 WIN! ${d1}+${d2}! +$${payout}`;
            } else {
                status = `HARD 4 LOSE. ${total} ${hard ? '(hard)' : '(easy)'}.`;
            }
            betPlaced = false;
        } else if (currentBet === 'hard10') {
            if (hard && total === 10) {
                payout = bet * 8;
                status = `HARD 10 WIN! ${d1}+${d2}! +$${payout}`;
            } else {
                status = `HARD 10 LOSE. ${total} ${hard ? '(hard)' : '(easy)'}.`;
            }
            betPlaced = false;
        } else if (currentBet === 'big6') {
            if (total === 6) {
                payout = bet * 2;
                status = `BIG 6 WIN! +$${payout}`;
            } else if (total === 7) {
                status = `BIG 6 LOSE. Seven.`;
            }
            betPlaced = false;
        } else if (currentBet === 'big8') {
            if (total === 8) {
                payout = bet * 2;
                status = `BIG 8 WIN! +$${payout}`;
            } else if (total === 7) {
                status = `BIG 8 LOSE. Seven.`;
            }
            betPlaced = false;
        }

        if (payout > 0) {
            Wallet.add(payout);
            log(status, 'win');
        } else if (status) {
            log(status, 'loss');
        }

        if (betPlaced) {
            document.getElementById('game-status').textContent =
                `Point: ${point}. Roll again!`;
        } else {
            document.getElementById('game-status').textContent =
                payout > 0 ? `WIN $${payout}! Place next bet.` : status || 'Place your bet and roll!';
        }

        Wallet.updateDisplay();
        rolling = false;
        document.getElementById('roll-btn').disabled = false;
    }

    return { setBet, roll, clearBet };
})();
