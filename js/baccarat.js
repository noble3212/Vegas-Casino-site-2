const Baccarat = (() => {
    const SUITS = ['♠','♥','♦','♣'];
    const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
    let shoe = [];

    function createShoe() {
        shoe = [];
        for (let d = 0; d < 6; d++) {
            for (const s of SUITS) {
                for (const r of RANKS) {
                    shoe.push({ rank: r, suit: s });
                }
            }
        }
        shuffle();
    }

    function shuffle() {
        for (let i = shoe.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shoe[i], shoe[j]] = [shoe[j], shoe[i]];
        }
    }

    function draw() {
        if (shoe.length < 20) createShoe();
        return shoe.pop();
    }

    function cardValue(card) {
        if (['10','J','Q','K'].includes(card.rank)) return 0;
        return parseInt(card.rank);
    }

    function handValue(hand) {
        let val = 0;
        for (const c of hand) val += cardValue(c);
        return val % 10;
    }

    function cardHTML(card, hidden) {
        if (hidden) {
            return `<div class="card back"><div class="card-back-pattern"></div></div>`;
        }
        const isRed = ['♥','♦'].includes(card.suit);
        return `<div class="card ${isRed ? 'red' : 'black'}">
            <span class="rank">${card.rank}</span>
            <span class="suit">${card.suit}</span>
        </div>`;
    }

    function deal() {
        const bet = parseInt(document.getElementById('bet-input').value) || 25;
        if (Wallet.get() < bet) {
            log('Insufficient balance!', 'loss');
            if (Wallet.get() < 5) showBrokeOverlay();
            return;
        }

        Wallet.subtract(bet);
        Wallet.updateDisplay();

        const playerHand = [draw(), draw()];
        const bankerHand = [draw(), draw()];

        let pv = handValue(playerHand);
        let bv = handValue(bankerHand);

        if (pv <= 5) {
            playerHand.push(draw());
            pv = handValue(playerHand);
        }

        if (bv <= 5) {
            bankerHand.push(draw());
            bv = handValue(bankerHand);
        }

        renderHands(playerHand, bankerHand);

        let result;
        if (pv > bv) {
            result = 'player';
        } else if (bv > pv) {
            result = 'banker';
        } else {
            result = 'tie';
        }

        let win = 0;
        let resultText;
        if (result === 'tie') {
            win = bet;
            resultText = `TIE! ${pv}-${bv} — Bet returned`;
            Wallet.add(bet);
        } else if (result === 'player') {
            win = bet * 2;
            resultText = `PLAYER WINS! ${pv}-${bv} +$${bet}`;
            Wallet.add(win);
            Wallet.addWin(bet);
            Wallet.playSound('win');
        } else {
            const commission = Math.floor(bet * 0.05);
            win = bet + (bet - commission);
            resultText = `BANKER WINS! ${bv}-${pv} +$${bet - commission}`;
            Wallet.add(win);
            Wallet.addWin(bet - commission);
            Wallet.playSound('win');
        }

        if (result === 'tie') {
            Wallet.playSound('chip');
        }

        const resultEl = document.getElementById('bac-result');
        resultEl.textContent = resultText;
        resultEl.className = 'bj-result ' + (result === 'tie' ? 'push' : 'win');
        log(resultText, result === 'tie' ? 'info' : 'win');

        Wallet.updateDisplay();
        document.getElementById('deal-btn').style.display = '';
    }

    function renderHands(playerHand, bankerHand) {
        const pc = document.getElementById('player-cards');
        const bc = document.getElementById('banker-cards');
        const ps = document.getElementById('player-score');
        const bs = document.getElementById('banker-score');

        pc.innerHTML = playerHand.map(c => cardHTML(c, false)).join('');
        bc.innerHTML = bankerHand.map(c => cardHTML(c, false)).join('');
        ps.textContent = handValue(playerHand);
        bs.textContent = handValue(bankerHand);

        document.getElementById('bac-result').textContent = '';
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
        createShoe();
    }

    return { deal, resetBalance, init };
})();

Baccarat.init();
