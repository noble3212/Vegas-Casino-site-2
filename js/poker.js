const Poker = (() => {
    const SUITS = ['♠','♥','♦','♣'];
    const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
    const HAND_NAMES = [
        'Nothing', 'Pair', 'Two Pair', 'Three of a Kind', 'Straight',
        'Flush', 'Full House', 'Four of a Kind', 'Straight Flush', 'Royal Flush'
    ];
    const PAYOUTS = [0, 1, 2, 3, 4, 6, 9, 25, 50, 800];

    let deck = [];
    let hand = [];
    let held = [false, false, false, false, false];
    let phase = 'idle';

    function createDeck() {
        deck = [];
        for (const s of SUITS) {
            for (const r of RANKS) {
                deck.push({ rank: r, suit: s });
            }
        }
    }

    function shuffle() {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
    }

    function draw() {
        if (deck.length === 0) { createDeck(); shuffle(); }
        return deck.pop();
    }

    function rankValue(rank) { return RANKS.indexOf(rank); }

    function evaluateHand(cards) {
        const sorted = [...cards].sort((a, b) => rankValue(a.rank) - rankValue(b.rank));
        const isFlush = cards.every(c => c.suit === cards[0].suit);
        const ranks = sorted.map(c => rankValue(c.rank));
        const isStraight = ranks.every((r, i) => i === 0 || r === ranks[i-1] + 1) ||
            (ranks[0] === 0 && ranks[1] === 1 && ranks[2] === 2 && ranks[3] === 3 && ranks[4] === 12);

        const counts = {};
        for (const c of cards) {
            counts[c.rank] = (counts[c.rank] || 0) + 1;
        }
        const groups = Object.entries(counts).sort((a, b) => b[1] - a[1] || rankValue(b[0]) - rankValue(a[0]));

        if (isFlush && isStraight) {
            if (ranks[0] === 0 && ranks[4] === 12) return 8;
            return 7;
        }
        if (groups[0][1] === 4) return 6;
        if (groups[0][1] === 3 && groups[1][1] === 2) return 5;
        if (isFlush) return 4;
        if (isStraight) return 3;
        if (groups[0][1] === 3) return 2;
        if (groups[0][1] === 2 && groups[1][1] === 2) return 1;
        if (groups[0][1] === 2) return 0;

        return -1;
    }

    function cardHTML(card) {
        if (!card) return '<div class="poker-card"></div>';
        const isRed = ['♥','♦'].includes(card.suit);
        const held_idx = hand.indexOf(card);
        const isHeld = held_idx >= 0 && held[held_idx];
        return `<div class="poker-card ${isRed ? 'red' : ''} ${isHeld ? 'held' : ''}" onclick="Poker.toggleHold(${held_idx})">
            <span class="rank">${card.rank}</span>
            <span class="suit">${card.suit}</span>
            ${isHeld ? '<span class="hold-label">HELD</span>' : ''}
        </div>`;
    }

    function render() {
        document.getElementById('hand').innerHTML = hand.map(c => cardHTML(c)).join('');
    }

    function log(msg, cls) {
        const logEl = document.getElementById('log');
        const div = document.createElement('div');
        div.className = cls || '';
        div.textContent = msg;
        logEl.insertBefore(div, logEl.firstChild);
    }

    function deal() {
        const bet = parseInt(document.getElementById('bet-input').value) || 25;
        if (Wallet.get() < bet) {
            log('Insufficient balance!', 'loss');
            return;
        }

        Wallet.subtract(bet);
        Wallet.updateDisplay();

        createDeck();
        shuffle();
        hand = [draw(), draw(), draw(), draw(), draw()];
        held = [false, false, false, false, false];
        phase = 'hold';

        document.getElementById('poker-result').textContent = '';
        document.getElementById('deal-btn').style.display = 'none';
        document.getElementById('draw-btn').style.display = '';

        render();
        log(`Deal: $${bet}`, 'info');
    }

    function toggleHold(idx) {
        if (phase !== 'hold' || idx < 0) return;
        held[idx] = !held[idx];
        render();
    }

    function drawCards() {
        const bet = parseInt(document.getElementById('bet-input').value) || 25;

        for (let i = 0; i < 5; i++) {
            if (!held[i]) {
                hand[i] = draw();
            }
        }

        const result = evaluateHand(hand);
        const resultIdx = result >= 0 ? result + 1 : 0;
        const payout = result >= 0 ? bet * PAYOUTS[resultIdx] : 0;

        if (payout > 0) {
            Wallet.add(payout);
        }

        const handName = HAND_NAMES[resultIdx] || 'Nothing';
        const resultEl = document.getElementById('poker-result');
        resultEl.textContent = payout > 0 ? `${handName}! WIN $${payout}!` : handName;
        resultEl.style.color = payout > 0 ? 'var(--neon-green)' : 'var(--neon-red)';

        log(`${handName}${payout > 0 ? ` - Win $${payout}!` : ''}`, payout > 0 ? 'win' : 'loss');

        Wallet.updateDisplay();
        phase = 'idle';
        document.getElementById('deal-btn').style.display = '';
        document.getElementById('draw-btn').style.display = 'none';
        render();
    }

    function buildPaytable() {
        let html = '<table><tr><th>Hand</th><th>Payout</th></tr>';
        for (let i = HAND_NAMES.length - 1; i >= 0; i--) {
            html += `<tr><td>${HAND_NAMES[i]}</td><td>${PAYOUTS[i]}x</td></tr>`;
        }
        html += '</table>';
        document.getElementById('paytable').innerHTML = html;
    }

    function init() {
        buildPaytable();
    }

    return { deal, draw: drawCards, toggleHold, init };
})();

Poker.init();
