# Vegas-Casino-site-2
Just another gambling site for fun this one was developed using multi-node AI ;3


https://noble3212.github.io/Vegas-Casino-site-2/

# 🎰 Vegas Casino

A free-to-play, local-only HTML casino with 12 games, jackpots, daily bonuses, and full wallet management. No real money involved — all data stored in your browser's localStorage.

> **National Problem Gambling Helpline: 1-800-522-4700** — Available 24/7, confidential, and free.

---

## 🎮 Games

| Game | Description |
|------|-------------|
| 🎰 **Slots** | 5-reel video slot with wilds, scatters, free spins (2x-4x multiplier), bonus game, and 3-tier progressive jackpot (Mini/Major/Grand) |
| 🃏 **Blackjack** | Classic blackjack with hit, stand, double down, and split |
| 🃏 **Blackjack High Roller** | Same rules, $500 minimum bet |
| 🎯 **Roulette** | American roulette (0 and 00) with inside/outside bets, repeat bet, and save/load favorites |
| 📌 **Plinko** | Drop ball with selectable rows (8-12) and risk levels (Low/Medium/High) |
| 🎲 **Craps** | Pass/Don't pass dice game with come out roll and point phase |
| 💣 **Mines** | 5x5 grid — find gems, avoid bombs, cash out anytime with dynamic multiplier |
| 🎡 **Wheel** | Spin the wheel — 7 segments from 1.5x to 20x |
| 🔢 **Keno** | Pick up to 10 numbers from 80, 20 drawn, payout based on matches |
| 🃏 **Baccarat** | Player vs Banker with standard drawing rules and 5% banker commission |
| 🏇 **Horse Racing** | Pick your horse to win |
| 🎲 **Dice** | Roll the bones |
| 🂡 **Video Poker** | Hold and draw poker |

---

## 💰 Features

- **Wallet** — Starts with $10,000, persists in localStorage
- **Daily Bonus** — Claim $500 every 24 hours
- **Progressive Jackpot** — Grand jackpot grows 0.1% of every slots bet
- **Sound Effects** — Web Audio API with mute toggle
- **Stats Tracking** — Wins, losses, biggest win tracked per session
- **Balance Bar** — Sticky balance display at top of every game
- **Large Number Formatting** — Displays K, M, B, T, Qa, Qi for huge balances
- **Broke Recovery** — Reset to $10,000 when you run out

---

## 🚀 How to Run

1. Open `index.html` in any browser
2. No server, no build, no dependencies required

```
# Or serve locally (optional)
python3 -m http.server 8000
# Then visit http://localhost:8000
```

---

## 📁 Project Structure

```
vegas-casino-reference/
├── index.html              # Lobby / home screen
├── css/
│   ├── vegas.css           # Global theme & layout
│   └── games.css           # Game-specific styles
├── js/
│   ├── wallet.js           # Wallet, balance, sound, stats
│   ├── slots.js            # Slots with jackpot system
│   ├── blackjack.js        # Blackjack game logic
│   ├── roulette.js         # American roulette
│   ├── plinko.js           # Plinko drop game
│   ├── craps.js            # Craps dice game
│   ├── mines.js            # Mines risk/reward game
│   ├── wheel.js            # Wheel of Fortune
│   ├── keno.js             # Keno number game
│   ├── baccarat.js         # Baccarat card game
│   ├── horse.js            # Horse racing
│   ├── dice.js             # Dice game
│   └── poker.js            # Video poker
├── games/
│   ├── slots.html
│   ├── blackjack.html
│   ├── blackjack-highroller.html
│   ├── roulette.html
│   ├── plinko.html
│   ├── craps.html
│   ├── mines.html
│   ├── wheel.html
│   ├── keno.html
│   ├── baccarat.html
│   ├── horse.html
│   ├── dice.html
│   └── poker.html
└── tests/
    └── test.html           # Automated test suite
```

---

## ⚠️ Disclaimer

This is a **free-to-play simulation** for entertainment purposes only. No real money can be won or lost. All game outcomes are determined by JavaScript random number generators running locally in your browser.

**If you or someone you know has a gambling problem, please contact the National Problem Gambling Helpline at 1-800-522-4700 or visit [www.ncpgambling.org](https://www.ncpgambling.org).**
