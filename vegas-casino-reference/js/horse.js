const Horse = (() => {
    const HORSES = [
        { name: 'Lightning Bolt', emoji: '⚡', baseSpeed: 0.8 },
        { name: 'Thunder Fist', emoji: '🌩️', baseSpeed: 0.7 },
        { name: 'Golden Arrow', emoji: '🌟', baseSpeed: 0.75 },
        { name: 'Dark Shadow', emoji: '🌙', baseSpeed: 0.65 },
        { name: 'Fire Storm', emoji: '🔥', baseSpeed: 0.6 },
        { name: 'Silver Wind', emoji: '🥈', baseSpeed: 0.55 },
    ];

    const ODDS = [3, 5, 4, 6, 7, 8];
    let selectedHorse = -1;
    let racing = false;
    let positions = [0, 0, 0, 0, 0, 0];

    function log(msg, cls) {
        const logEl = document.getElementById('log');
        const div = document.createElement('div');
        div.className = cls || '';
        div.textContent = msg;
        logEl.insertBefore(div, logEl.firstChild);
    }

    function select(idx) {
        if (racing) return;
        selectedHorse = idx;
        document.querySelectorAll('.horse-bet-btn').forEach((btn, i) => {
            btn.className = 'horse-bet-btn' + (i === idx ? ' selected' : '');
        });
        document.getElementById('bet-status').textContent =
            `Betting on #${idx + 1} ${HORSES[idx].name} at ${ODDS[idx]}:1`;
    }

    function randomBet() {
        if (racing) return;
        const idx = Math.floor(Math.random() * HORSES.length);
        select(idx);
    }

    function generateOdds() {
        for (let i = 0; i < HORSES.length; i++) {
            ODDS[i] = 2 + Math.floor(Math.random() * 8);
            document.getElementById('odds' + i).textContent = ODDS[i] + ':1';
        }
    }

    function race() {
        if (racing) return;
        if (selectedHorse < 0) {
            log('Select a horse first!', 'loss');
            return;
        }

        const bet = parseInt(document.getElementById('bet-input').value) || 50;
        if (Wallet.get() < bet) {
            log('Insufficient balance!', 'loss');
            return;
        }

        Wallet.subtract(bet);
        Wallet.updateDisplay();
        racing = true;

        positions = [0, 0, 0, 0, 0, 0];
        document.getElementById('race-result').style.display = 'none';

        const finishLine = 85;
        const emojis = document.querySelectorAll('.horse-emoji');
        const speeds = HORSES.map(h => h.baseSpeed + (Math.random() * 0.3 - 0.15));
        const boosts = HORSES.map(() => 0);
        let raceOver = false;
        let finishOrder = [];

        log(`Race started! Bet $${bet} on #${selectedHorse + 1} ${HORSES[selectedHorse].name}`, 'info');

        function tick() {
            if (raceOver) return;

            for (let i = 0; i < HORSES.length; i++) {
                if (positions[i] >= finishLine) continue;

                let speed = speeds[i] + (Math.random() * 0.8 - 0.3);

                if (i === selectedHorse && Math.random() < 0.1) {
                    speed += 0.5;
                }

                positions[i] += speed;

                if (positions[i] >= finishLine) {
                    positions[i] = finishLine;
                    finishOrder.push(i);
                }

                emojis[i].style.left = Math.min(positions[i], finishLine) + '%';
            }

            if (finishOrder.length >= HORSES.length || finishOrder.length > 0 && finishOrder[finishOrder.length - 1] !== undefined) {
                let allDone = true;
                for (let i = 0; i < HORSES.length; i++) {
                    if (positions[i] < finishLine) { allDone = false; break; }
                }
                if (allDone || finishOrder.length >= 1) {
                    for (let i = 0; i < HORSES.length; i++) {
                        if (positions[i] < finishLine && !finishOrder.includes(i)) {
                            finishOrder.push(i);
                            positions[i] = finishLine;
                            emojis[i].style.left = finishLine + '%';
                        }
                    }
                    raceOver = true;
                    endRace(finishOrder, bet);
                    return;
                }
            }

            requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
    }

    function endRace(order, bet) {
        const place = document.getElementById('place-select').value;
        const winner = order[0];
        const payoutOdds = ODDS[winner];

        let resultText = '';
        let payout = 0;

        if (place === 'win') {
            if (winner === selectedHorse) {
                payout = bet * payoutOdds + bet;
                resultText = `🏆 WIN! #${winner + 1} ${HORSES[winner].name} wins! +$${payout}`;
            } else {
                resultText = `❌ #${selectedHorse + 1} didn't win. #${winner + 1} wins.`;
            }
        } else if (place === 'place') {
            const idx = order.indexOf(selectedHorse);
            if (idx <= 1) {
                payout = Math.floor(bet * payoutOdds * 0.5) + bet;
                resultText = `🥈 PLACE! #${selectedHorse + 1} finished #${idx + 1}! +$${payout}`;
            } else {
                resultText = `❌ #${selectedHorse + 1} finished #${idx + 1}. Top 2 needed.`;
            }
        } else {
            const idx = order.indexOf(selectedHorse);
            if (idx <= 2) {
                payout = Math.floor(bet * payoutOdds * 0.3) + bet;
                resultText = `🥉 SHOW! #${selectedHorse + 1} finished #${idx + 1}! +$${payout}`;
            } else {
                resultText = `❌ #${selectedHorse + 1} finished #${idx + 1}. Top 3 needed.`;
            }
        }

        if (payout > 0) {
            Wallet.add(payout);
            log(resultText, 'win');
        } else {
            log(resultText, 'loss');
        }

        const resultEl = document.getElementById('race-result');
        resultEl.textContent = resultText;
        resultEl.style.display = 'block';

        Wallet.updateDisplay();
        racing = false;
        generateOdds();
    }

    function init() {
        generateOdds();
    }

    return { select, race, randomBet, init };
})();

Horse.init();
