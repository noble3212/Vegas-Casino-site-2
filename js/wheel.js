const Fortune = (() => {
    const SEGMENTS = [
        { symbol: '💎', mult: 20, color: '#9b59b6', weight: 1 },
        { symbol: '7️⃣', mult: 10, color: '#e74c3c', weight: 2 },
        { symbol: '⭐', mult: 5, color: '#f39c12', weight: 3 },
        { symbol: '🔔', mult: 3, color: '#3498db', weight: 4 },
        { symbol: '🍋', mult: 2, color: '#f1c40f', weight: 5 },
        { symbol: '🍒', mult: 1.5, color: '#e74c3c', weight: 5 },
        { symbol: '💥', mult: 0, color: '#555', weight: 4 },
    ];

    let spinning = false;
    let wheelSegments = [];

    function buildWheel() {
        wheelSegments = [];
        for (const seg of SEGMENTS) {
            for (let i = 0; i < seg.weight; i++) {
                wheelSegments.push(seg);
            }
        }
    }

    function drawWheel() {
        const canvas = document.getElementById('wheel-canvas');
        const ctx = canvas.getContext('2d');
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const radius = cx - 5;
        const segAngle = (2 * Math.PI) / wheelSegments.length;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < wheelSegments.length; i++) {
            const startAngle = i * segAngle;
            const endAngle = startAngle + segAngle;
            const seg = wheelSegments[i];

            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.arc(cx, cy, radius, startAngle, endAngle);
            ctx.closePath();
            ctx.fillStyle = seg.color;
            ctx.fill();
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(startAngle + segAngle / 2);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fff';
            ctx.font = '14px sans-serif';
            ctx.fillText(seg.symbol, radius * 0.65, 4);
            ctx.restore();
        }

        ctx.beginPath();
        ctx.arc(cx, cy, 15, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffd700';
        ctx.fill();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    function spin() {
        if (spinning) return;
        const bet = parseInt(document.getElementById('bet-input').value) || 25;
        if (Wallet.get() < bet) {
            log('Insufficient balance!', 'loss');
            if (Wallet.get() < 5) showBrokeOverlay();
            return;
        }

        Wallet.subtract(bet);
        Wallet.updateDisplay();
        spinning = true;
        document.getElementById('spin-btn').disabled = true;
        document.getElementById('wheel-result').textContent = '';

        const idx = Math.floor(Math.random() * wheelSegments.length);
        const segAngle = 360 / wheelSegments.length;
        const rotations = 5 + Math.random() * 3;
        const targetDeg = 360 * rotations - (idx * segAngle);

        const canvas = document.getElementById('wheel-canvas');
        canvas.style.transition = 'transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)';
        canvas.style.transform = `rotate(${targetDeg}deg)`;

        setTimeout(() => {
            const seg = wheelSegments[idx];
            const win = Math.floor(bet * seg.mult);

            if (win > 0) {
                Wallet.add(win);
                Wallet.addWin(win - bet);
                Wallet.playSound(seg.mult >= 5 ? 'jackpot' : 'win');
                log(`${seg.symbol} ${seg.mult}x = $${win}!`, 'win');
            } else {
                Wallet.addLoss(bet);
                Wallet.playSound('lose');
                log(`${seg.symbol} - Lost $${bet}`, 'loss');
            }

            const resultEl = document.getElementById('wheel-result');
            resultEl.textContent = win > 0 ? `${seg.symbol} WIN $${win}!` : `${seg.symbol} LOSE $${bet}`;
            resultEl.className = 'bj-result ' + (win > 0 ? 'win' : 'lose');

            Wallet.updateDisplay();
            spinning = false;
            document.getElementById('spin-btn').disabled = false;
        }, 4200);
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
        buildWheel();
        drawWheel();
    }

    return { spin, resetBalance, init };
})();

Fortune.init();
