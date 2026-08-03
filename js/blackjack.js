const Blackjack = (() => {
    const SUITS = ['♠','♥','♦','♣'];
    const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

    let shoe = [];
    let playerHands = [[]];
    let dealerHand = [];
    let currentHand = 0;
    let bet = 0;
    let bets = [];
    let gameOver = false;
    let dealt = false;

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
        if (['J','Q','K'].includes(card.rank)) return 10;
        if (card.rank === 'A') return 11;
        return parseInt(card.rank);
    }

    function handValue(hand) {
        let val = 0, aces = 0;
        for (const c of hand) {
            val += cardValue(c);
            if (c.rank === 'A') aces++;
        }
        while (val > 21 && aces > 0) {
            val -= 10;
            aces--;
        }
        return val;
    }

    function isBlackjack(hand) {
        return hand.length === 2 && handValue(hand) === 21;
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

    function renderHands(hideDealer) {
        const dc = document.getElementById('dealer-cards');
        const pc = document.getElementById('player-cards');
        const ds = document.getElementById('dealer-score');
        const ps = document.getElementById('player-score');

        dc.innerHTML = dealerHand.map((c, i) => cardHTML(c, hideDealer && i === 0)).join('');

        const handIdx = Math.min(currentHand, playerHands.length - 1);
        const hand = playerHands[handIdx];
        pc.innerHTML = hand.map(c => cardHTML(c, false)).join('');

        if (hideDealer) {
            ds.textContent = cardValue(dealerHand[1]);
        } else {
            ds.textContent = handValue(dealerHand);
        }
        ps.textContent = handValue(hand);
    }

    function showButtons(state) {
        document.getElementById('deal-btn').style.display = state === 'idle' ? '' : 'none';
        document.getElementById('hit-btn').style.display = state === 'playing' ? '' : 'none';
        document.getElementById('stand-btn').style.display = state === 'playing' ? '' : 'none';

        const hand = playerHands[currentHand];
        const canDouble = state === 'playing' && hand.length === 2 && Wallet.get() >= bets[currentHand];
        document.getElementById('double-btn').style.display = canDouble ? '' : 'none';

        const canSplit = state === 'playing' && hand.length === 2 &&
            cardValue(hand[0]) === cardValue(hand[1]) &&
            playerHands.length < 4 &&
            Wallet.get() >= bets[currentHand];
        document.getElementById('split-btn').style.display = canSplit ? '' : 'none';
    }

    function log(msg, cls) {
        const logEl = document.getElementById('log');
        const div = document.createElement('div');
        div.className = cls || '';
        div.textContent = msg;
        logEl.insertBefore(div, logEl.firstChild);
    }

    function deal() {
        bet = parseInt(document.getElementById('bet-input').value) || 25;
        if (bet > Wallet.get()) {
            log('Insufficient balance!', 'loss');
            if (Wallet.get() < 5) showBrokeOverlay();
            return;
        }

        if (shoe.length < 20) createShoe();

        gameOver = false;
        dealt = true;
        currentHand = 0;
        playerHands = [[]];
        bets = [bet];
        dealerHand = [];

        Wallet.subtract(bet);
        Wallet.updateDisplay();

        playerHands[0].push(draw(), draw());
        dealerHand.push(draw(), draw());

        document.getElementById('bj-result').textContent = '';
        document.getElementById('broke-overlay').style.display = 'none';
        log(`Deal: $${bet}`, 'info');

        renderHands(true);

        if (isBlackjack(playerHands[0])) {
            if (isBlackjack(dealerHand)) {
                endHand('push', 'Both Blackjack - Push!');
            } else {
                endHand('blackjack', 'BLACKJACK! 3:2 Pay!');
            }
            return;
        }

        if (isBlackjack(dealerHand)) {
            renderHands(false);
            endHand('lose', 'Dealer Blackjack!');
            return;
        }

        showButtons('playing');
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

    function hit() {
        if (gameOver) return;
        const hand = playerHands[currentHand];
        hand.push(draw());
        renderHands(false);

        if (handValue(hand) > 21) {
            log(`Hand ${currentHand + 1}: Bust!`, 'loss');
            nextHand();
        } else if (handValue(hand) === 21) {
            stand();
        } else {
            showButtons('playing');
        }
    }

    function stand() {
        if (gameOver) return;
        log(`Hand ${currentHand + 1}: Stand at ${handValue(playerHands[currentHand])}`, 'info');
        nextHand();
    }

    function doubleDown() {
        if (gameOver) return;
        const hand = playerHands[currentHand];
        Wallet.subtract(bets[currentHand]);
        bets[currentHand] *= 2;
        Wallet.updateDisplay();

        hand.push(draw());
        renderHands(false);
        log(`Double down! Bet now $${bets[currentHand]}`, 'info');

        if (handValue(hand) > 21) {
            log(`Bust!`, 'loss');
        }
        nextHand();
    }

    function split() {
        if (gameOver) return;
        const hand = playerHands[currentHand];
        if (hand.length !== 2) return;

        Wallet.subtract(bets[currentHand]);
        bets.push(bets[currentHand]);
        Wallet.updateDisplay();

        const card = hand.pop();
        playerHands.splice(currentHand + 1, 0, [card]);
        hand.push(draw());
        playerHands[currentHand + 1].push(draw());

        log(`Split! Now ${playerHands.length} hands`, 'info');
        renderHands(false);
        showButtons('playing');
    }

    function nextHand() {
        currentHand++;
        if (currentHand >= playerHands.length) {
            dealerPlay();
        } else {
            renderHands(false);
            showButtons('playing');
        }
    }

    function dealerPlay() {
        renderHands(false);

        while (handValue(dealerHand) < 17) {
            dealerHand.push(draw());
            log(`Dealer draws: ${dealerHand[dealerHand.length-1].rank}${dealerHand[dealerHand.length-1].suit}`, 'info');
        }

        const dv = handValue(dealerHand);
        const dealerBust = dv > 21;
        log(`Dealer stands at ${dv}${dealerBust ? ' (BUST)' : ''}`, dealerBust ? 'win' : '');

        let totalPayout = 0;
        let totalBet = 0;
        let results = [];

        for (let i = 0; i < playerHands.length; i++) {
            const pv = handValue(playerHands[i]);
            const b = bets[i];
            totalBet += b;
            let result, payout;

            if (pv > 21) {
                result = 'lose';
                payout = 0;
                results.push(`Hand ${i+1}: Bust - Loss $${b}`);
            } else if (dealerBust) {
                result = 'win';
                payout = b * 2;
                results.push(`Hand ${i+1}: Win $${b}!`);
            } else if (pv > dv) {
                result = 'win';
                payout = b * 2;
                results.push(`Hand ${i+1}: Win $${b}!`);
            } else if (pv < dv) {
                result = 'lose';
                payout = 0;
                results.push(`Hand ${i+1}: Loss $${b}`);
            } else {
                result = 'push';
                payout = b;
                results.push(`Hand ${i+1}: Push`);
            }
            totalPayout += payout;
        }

        if (totalPayout > 0) Wallet.add(totalPayout);
        const net = totalPayout - totalBet;
        if (net > 0) Wallet.addWin(net);
        else if (net < 0) Wallet.addLoss(Math.abs(net));
        Wallet.updateDisplay();

        for (const r of results) log(r, net >= 0 ? 'win' : 'loss');

        let resultText;
        if (playerHands.length > 1) {
            resultText = net > 0 ? `WIN $${net}!` : net < 0 ? `LOSE $${Math.abs(net)}` : 'PUSH';
        } else {
            const pv = handValue(playerHands[0]);
            if (isBlackjack(playerHands[0]) && playerHands.length === 1) {
                resultText = `BLACKJACK! WIN $${totalPayout - bets[0]}!`;
            } else if (pv > 21) {
                resultText = `BUST! LOSE $${bets[0]}`;
            } else if (dealerBust || pv > handValue(dealerHand)) {
                resultText = `WIN $${totalPayout - bets[0]}!`;
            } else if (pv < handValue(dealerHand)) {
                resultText = `LOSE $${bets[0]}`;
            } else {
                resultText = 'PUSH';
            }
        }

        const resultEl = document.getElementById('bj-result');
        resultEl.textContent = resultText;
        resultEl.className = 'bj-result ' + (net > 0 ? 'win' : net < 0 ? 'lose' : 'push');

        gameOver = true;
        showButtons('idle');
    }

    function endHand(type, message) {
        let payout = 0;
        const b = bets[0];

        if (type === 'blackjack') {
            payout = Math.floor(b * 2.5);
        } else if (type === 'push') {
            payout = b;
        }

        if (payout > 0) Wallet.add(payout);
        const net = payout - b;
        if (net > 0) Wallet.addWin(net);
        else if (net < 0) Wallet.addLoss(Math.abs(net));
        Wallet.updateDisplay();

        const resultEl = document.getElementById('bj-result');
        resultEl.textContent = message;
        resultEl.className = 'bj-result ' + (type === 'lose' ? 'lose' : 'win');
        log(message, type === 'lose' ? 'loss' : 'win');

        gameOver = true;
        showButtons('idle');
    }

    function init() {
        createShoe();
    }

    return { deal, hit, stand, doubleDown, split, resetBalance, init };
})();

Blackjack.init();
