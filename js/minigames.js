/**
 * 4 Complete Mini Games:
 * 1. Catch the Treats (Falling food & stars)
 * 2. Jumping Pet (Cloud platform jumper)
 * 3. Find the Treat (Cup shuffle shell game)
 * 4. Memory Match (Kawaii card pair matching)
 */
class MiniGameManager {
    constructor() {
        this.currentGame = null;
        this.animFrame = null;
    }

    startCatchGame(canvas) {
        this.stopCurrentGame();
        this.currentGame = new CatchMiniGame(canvas);
        this.currentGame.start();
    }

    startJumpGame(canvas) {
        this.stopCurrentGame();
        this.currentGame = new JumpMiniGame(canvas);
        this.currentGame.start();
    }

    startCupGame(container) {
        this.stopCurrentGame();
        this.currentGame = new CupShuffleGame(container);
        this.currentGame.start();
    }

    startMemoryGame(container) {
        this.stopCurrentGame();
        this.currentGame = new MemoryMatchGame(container);
        this.currentGame.start();
    }

    stopCurrentGame() {
        if (this.currentGame && typeof this.currentGame.cleanup === 'function') {
            this.currentGame.cleanup();
        }
        this.currentGame = null;
    }
}

// ==========================================
// 1. CATCH THE TREATS GAME
// ==========================================
class CatchMiniGame {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.score = 0;
        this.lives = 3;
        this.isRunning = false;
        this.items = [];
        this.lastSpawn = 0;
        this.basket = {
            x: canvas.width / 2 - 35,
            y: canvas.height - 48,
            width: 70,
            height: 38,
            speed: 7
        };
        this.treatTypes = [
            { emoji: '🐟', score: 10, prob: 0.25 },
            { emoji: '🥕', score: 10, prob: 0.25 },
            { emoji: '🧁', score: 20, prob: 0.2 },
            { emoji: '⭐', score: 30, prob: 0.15 },
            { emoji: '💣', score: -1, prob: 0.15 } // bomb
        ];

        this.handleTouchMove = this.handleTouchMove.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.lives = 3;
        this.items = [];
        this.lastSpawn = performance.now();

        this.canvas.addEventListener('touchmove', this.handleTouchMove, { passive: false });
        this.canvas.addEventListener('mousemove', this.handleMouseMove);

        const loop = (timestamp) => {
            if (!this.isRunning) return;
            this.update(timestamp);
            this.draw();
            this.animId = requestAnimationFrame(loop);
        };
        this.animId = requestAnimationFrame(loop);
    }

    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        this.basket.x = Math.max(0, Math.min(this.canvas.width - this.basket.width, clientX - this.basket.width / 2));
    }

    handleTouchMove(e) {
        e.preventDefault();
        if (!e.touches[0]) return;
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.touches[0].clientX - rect.left;
        this.basket.x = Math.max(0, Math.min(this.canvas.width - this.basket.width, clientX - this.basket.width / 2));
    }

    update(timestamp) {
        // Spawn item
        if (timestamp - this.lastSpawn > 750) {
            this.lastSpawn = timestamp;
            const rand = Math.random();
            let sum = 0;
            let chosen = this.treatTypes[0];
            for (const t of this.treatTypes) {
                sum += t.prob;
                if (rand <= sum) {
                    chosen = t;
                    break;
                }
            }

            this.items.push({
                x: 20 + Math.random() * (this.canvas.width - 50),
                y: -30,
                speed: 2.2 + Math.random() * 2.2,
                emoji: chosen.emoji,
                score: chosen.score
            });
        }

        // Update items
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            item.y += item.speed;

            // Collision with basket
            if (
                item.y + 20 >= this.basket.y &&
                item.y <= this.basket.y + this.basket.height &&
                item.x + 20 >= this.basket.x &&
                item.x <= this.basket.x + this.basket.width
            ) {
                if (item.score === -1) {
                    // Hit bomb
                    window.cuteAudio.playClick();
                    this.lives--;
                    if (this.lives <= 0) {
                        this.gameOver();
                        return;
                    }
                } else {
                    window.cuteAudio.playPop();
                    this.score += item.score;
                }
                this.items.splice(i, 1);
                continue;
            }

            // Missed item
            if (item.y > this.canvas.height) {
                this.items.splice(i, 1);
            }
        }
    }

    draw() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Background pastel gradient
        const grad = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        grad.addColorStop(0, '#FFF3F6');
        grad.addColorStop(1, '#E8F0FE');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw HUD inside canvas
        ctx.fillStyle = '#6B4E71';
        ctx.font = 'bold 15px Quicksand, sans-serif';
        ctx.fillText(`Score: ${this.score}`, 16, 24);
        ctx.fillText(`Lives: ${'❤️'.repeat(Math.max(0, this.lives))}`, this.canvas.width - 100, 24);

        // Draw Falling Treats
        ctx.font = '26px sans-serif';
        ctx.textAlign = 'center';
        for (const item of this.items) {
            ctx.fillText(item.emoji, item.x, item.y);
        }

        // Draw Kawaii Basket / Pet Bowl
        ctx.fillStyle = '#FFAAA6';
        ctx.beginPath();
        ctx.roundRect(this.basket.x, this.basket.y, this.basket.width, this.basket.height, [6, 6, 16, 16]);
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#FF8FA3';
        ctx.stroke();

        // Basket handle & label
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px Quicksand, sans-serif';
        ctx.fillText('🐾 CATCH', this.basket.x + this.basket.width / 2, this.basket.y + 22);
    }

    gameOver() {
        this.isRunning = false;
        window.cuteAudio.playLevelUp();

        // Calculate coins earned
        const coinsEarned = Math.max(10, Math.floor(this.score / 2));
        window.gameState.addCoins(coinsEarned);
        window.gameState.addXP(Math.floor(this.score / 3));

        if (this.score > (window.gameState.data.highScores.catch || 0)) {
            window.gameState.data.highScores.catch = this.score;
        }

        if (this.score >= 50) {
            window.gameState.unlockAchievement('minigame_pro');
        }
        window.gameState.saveState();
        window.appUI.updateHud();

        // Show Game Over Modal
        window.appUI.showMiniGameResult('Catch the Treats', this.score, coinsEarned, () => {
            this.start();
        });
    }

    cleanup() {
        this.isRunning = false;
        if (this.animId) cancelAnimationFrame(this.animId);
        this.canvas.removeEventListener('touchmove', this.handleTouchMove);
        this.canvas.removeEventListener('mousemove', this.handleMouseMove);
    }
}

// ==========================================
// 2. JUMPING PET (CLOUD JUMPER)
// ==========================================
class JumpMiniGame {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.score = 0;
        this.isRunning = false;
        this.player = {
            x: canvas.width / 2 - 16,
            y: canvas.height - 100,
            width: 34,
            height: 34,
            vx: 0,
            vy: -9,
            gravity: 0.32,
            jumpStrength: -9.5
        };
        this.platforms = [];
        this.coins = [];

        this.handleTouchMove = this.handleTouchMove.bind(this);
        this.handleMouseMove = this.handleMouseMove.bind(this);
    }

    start() {
        this.isRunning = true;
        this.score = 0;
        this.player.x = this.canvas.width / 2 - 16;
        this.player.y = this.canvas.height - 120;
        this.player.vy = -9;
        this.initPlatforms();

        this.canvas.addEventListener('touchmove', this.handleTouchMove, { passive: false });
        this.canvas.addEventListener('mousemove', this.handleMouseMove);

        const loop = () => {
            if (!this.isRunning) return;
            this.update();
            this.draw();
            this.animId = requestAnimationFrame(loop);
        };
        this.animId = requestAnimationFrame(loop);
    }

    initPlatforms() {
        this.platforms = [];
        this.coins = [];
        // Base ground platform
        this.platforms.push({ x: 0, y: this.canvas.height - 24, width: this.canvas.width, height: 24 });

        // Cloud platforms
        for (let y = this.canvas.height - 90; y > 0; y -= 60) {
            const width = 65 + Math.random() * 25;
            const x = Math.random() * (this.canvas.width - width);
            this.platforms.push({ x, y, width, height: 14 });

            if (Math.random() < 0.45) {
                this.coins.push({ x: x + width / 2, y: y - 18, collected: false });
            }
        }
    }

    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        this.player.x = Math.max(0, Math.min(this.canvas.width - this.player.width, clientX - this.player.width / 2));
    }

    handleTouchMove(e) {
        e.preventDefault();
        if (!e.touches[0]) return;
        const rect = this.canvas.getBoundingClientRect();
        const clientX = e.touches[0].clientX - rect.left;
        this.player.x = Math.max(0, Math.min(this.canvas.width - this.player.width, clientX - this.player.width / 2));
    }

    update() {
        const p = this.player;
        p.vy += p.gravity;
        p.y += p.vy;

        // Bounce on platforms when falling downward
        if (p.vy > 0) {
            for (const plat of this.platforms) {
                if (
                    p.x + p.width - 6 >= plat.x &&
                    p.x + 6 <= plat.x + plat.width &&
                    p.y + p.height >= plat.y &&
                    p.y + p.height <= plat.y + 16
                ) {
                    p.vy = p.jumpStrength;
                    window.cuteAudio.playPop();
                    break;
                }
            }
        }

        // Collect coins
        for (const c of this.coins) {
            if (!c.collected && Math.abs(p.x + p.width / 2 - c.x) < 22 && Math.abs(p.y + p.height / 2 - c.y) < 22) {
                c.collected = true;
                this.score += 20;
                window.cuteAudio.playCoin();
            }
        }

        // Camera scroll upward as player climbs
        if (p.y < this.canvas.height * 0.45) {
            const diff = (this.canvas.height * 0.45) - p.y;
            p.y = this.canvas.height * 0.45;
            this.score += Math.floor(diff / 2);

            for (const plat of this.platforms) {
                plat.y += diff;
            }
            for (const c of this.coins) {
                c.y += diff;
            }

            // Remove bottom platforms and spawn new ones top
            this.platforms = this.platforms.filter(plat => plat.y < this.canvas.height);
            this.coins = this.coins.filter(c => c.y < this.canvas.height);

            const highestPlatY = Math.min(...this.platforms.map(p => p.y));
            if (highestPlatY > 50) {
                const width = 60 + Math.random() * 25;
                const newY = highestPlatY - (55 + Math.random() * 20);
                const newX = Math.random() * (this.canvas.width - width);
                this.platforms.push({ x: newX, y: newY, width, height: 14 });

                if (Math.random() < 0.5) {
                    this.coins.push({ x: newX + width / 2, y: newY - 18, collected: false });
                }
            }
        }

        // Fall into abyss = Game Over
        if (p.y > this.canvas.height + 40) {
            this.gameOver();
        }
    }

    draw() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Sky gradient
        const grad = ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        grad.addColorStop(0, '#C7CEEA');
        grad.addColorStop(1, '#FFF2EB');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Score
        ctx.fillStyle = '#4A3525';
        ctx.font = 'bold 16px Quicksand, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Height: ${this.score}m`, 16, 26);

        // Draw Cloud Platforms
        for (const plat of this.platforms) {
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.roundRect(plat.x, plat.y, plat.width, plat.height, 10);
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = '#B5EAD7';
            ctx.stroke();
        }

        // Draw Golden Coins
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        for (const c of this.coins) {
            if (!c.collected) {
                ctx.fillText('⭐', c.x, c.y);
            }
        }

        // Draw Pet Jumper
        const p = this.player;
        const petEmoji = { cat: '🐱', dog: '🐶', rabbit: '🐰', hamster: '🐹', panda: '🐼' }[window.gameState.data.pet.type] || '🐱';
        ctx.font = '32px sans-serif';
        ctx.fillText(petEmoji, p.x + p.width / 2, p.y + p.height);
    }

    gameOver() {
        this.isRunning = false;
        window.cuteAudio.playLevelUp();

        const coinsEarned = Math.max(10, Math.floor(this.score / 5));
        window.gameState.addCoins(coinsEarned);
        window.gameState.addXP(Math.floor(this.score / 6));

        if (this.score > (window.gameState.data.highScores.jump || 0)) {
            window.gameState.data.highScores.jump = this.score;
        }

        if (this.score >= 50) {
            window.gameState.unlockAchievement('minigame_pro');
        }
        window.gameState.saveState();
        window.appUI.updateHud();

        window.appUI.showMiniGameResult('Jumping Pet', this.score, coinsEarned, () => {
            this.start();
        });
    }

    cleanup() {
        this.isRunning = false;
        if (this.animId) cancelAnimationFrame(this.animId);
        this.canvas.removeEventListener('touchmove', this.handleTouchMove);
        this.canvas.removeEventListener('mousemove', this.handleMouseMove);
    }
}

// ==========================================
// 3. FIND THE TREAT (CUP SHUFFLE GAME)
// ==========================================
class CupShuffleGame {
    constructor(container) {
        this.container = container;
        this.cups = [0, 1, 2];
        this.targetCup = 1;
        this.isShuffling = false;
        this.revealed = false;
        this.streak = 0;
    }

    start() {
        this.render();
    }

    render() {
        this.container.innerHTML = `
            <div class="cup-game-wrapper">
                <div class="cup-hud">
                    <span class="cup-streak">Streak: <b>${this.streak}</b> 🔥</span>
                    <span class="cup-guide" id="cup-guide-text">Watch closely! Golden treat is hidden...</span>
                </div>
                <div class="cups-arena" id="cups-arena">
                    <div class="cup-item" data-index="0" id="cup-0">
                        <div class="cup-graphic">🍵</div>
                        <div class="cup-treat" id="cup-treat-0"></div>
                    </div>
                    <div class="cup-item" data-index="1" id="cup-1">
                        <div class="cup-graphic">🍵</div>
                        <div class="cup-treat" id="cup-treat-1"></div>
                    </div>
                    <div class="cup-item" data-index="2" id="cup-2">
                        <div class="cup-graphic">🍵</div>
                        <div class="cup-treat" id="cup-treat-2"></div>
                    </div>
                </div>
                <button class="cute-btn btn-primary" id="start-shuffle-btn">START SHUFFLE</button>
            </div>
        `;

        document.getElementById('start-shuffle-btn').addEventListener('click', () => {
            this.runShuffle();
        });

        // Add click on cups
        const cupEls = this.container.querySelectorAll('.cup-item');
        cupEls.forEach(el => {
            el.addEventListener('click', () => {
                if (this.isShuffling || this.revealed) return;
                const idx = parseInt(el.getAttribute('data-index'), 10);
                this.handlePick(idx);
            });
        });

        // Preview treat initially
        this.targetCup = Math.floor(Math.random() * 3);
        const treatEl = document.getElementById(`cup-treat-${this.targetCup}`);
        if (treatEl) treatEl.textContent = '🌟';
    }

    runShuffle() {
        if (this.isShuffling) return;
        this.isShuffling = true;
        this.revealed = false;

        const btn = document.getElementById('start-shuffle-btn');
        if (btn) btn.style.display = 'none';

        const guide = document.getElementById('cup-guide-text');
        if (guide) guide.textContent = 'Shuffling... Keep your eyes on it! 👀';

        // Hide treat inside cups
        for (let i = 0; i < 3; i++) {
            const treatEl = document.getElementById(`cup-treat-${i}`);
            if (treatEl) treatEl.style.opacity = '0';
        }

        let shuffles = 6;
        let count = 0;

        const interval = setInterval(() => {
            count++;
            window.cuteAudio.playPop();

            // Random swap two cups
            const i1 = Math.floor(Math.random() * 3);
            let i2 = (i1 + 1 + Math.floor(Math.random() * 2)) % 3;

            // Track target
            if (this.targetCup === i1) this.targetCup = i2;
            else if (this.targetCup === i2) this.targetCup = i1;

            // Visual swap animation
            const el1 = document.getElementById(`cup-${i1}`);
            const el2 = document.getElementById(`cup-${i2}`);
            if (el1 && el2) {
                el1.classList.add('shake');
                el2.classList.add('shake');
                setTimeout(() => {
                    el1.classList.remove('shake');
                    el2.classList.remove('shake');
                }, 150);
            }

            if (count >= shuffles) {
                clearInterval(interval);
                this.isShuffling = false;
                if (guide) guide.textContent = 'Where is the Golden Star? Tap a cup! 👆';
            }
        }, 360);
    }

    handlePick(pickedIndex) {
        this.revealed = true;
        // Reveal target cup
        const treatEl = document.getElementById(`cup-treat-${this.targetCup}`);
        if (treatEl) {
            treatEl.textContent = '🌟';
            treatEl.style.opacity = '1';
        }

        const pickedEl = document.getElementById(`cup-${pickedIndex}`);
        if (pickedEl) pickedEl.classList.add('lift');

        const guide = document.getElementById('cup-guide-text');

        if (pickedIndex === this.targetCup) {
            // Correct!
            window.cuteAudio.playLevelUp();
            this.streak++;
            const coinsEarned = 30 + this.streak * 10;
            window.gameState.addCoins(coinsEarned);
            window.gameState.addXP(20);
            window.gameState.saveState();
            window.appUI.updateHud();

            if (guide) guide.textContent = `Correct! 🎉 You won ${coinsEarned} Coins!`;
            window.appUI.showToast(`Jackpot! +${coinsEarned} Coins 🪙`);
        } else {
            // Wrong!
            window.cuteAudio.playClick();
            this.streak = 0;
            if (guide) guide.textContent = `Oh no! The star was in cup #${this.targetCup + 1}! Try again!`;
        }

        setTimeout(() => {
            const btn = document.getElementById('start-shuffle-btn');
            if (btn) {
                btn.style.display = 'block';
                btn.textContent = 'PLAY AGAIN';
            }
        }, 1500);
    }

    cleanup() {}
}

// ==========================================
// 4. MEMORY MATCH GAME
// ==========================================
class MemoryMatchGame {
    constructor(container) {
        this.container = container;
        this.icons = ['🐱', '🐶', '🐰', '🐟', '🥕', '👑'];
        this.cards = [];
        this.flipped = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.isLocked = false;
    }

    start() {
        this.matchedPairs = 0;
        this.moves = 0;
        this.flipped = [];
        this.isLocked = false;

        // Create 6 pairs (12 cards total) and shuffle
        const deck = [...this.icons, ...this.icons];
        deck.sort(() => Math.random() - 0.5);

        this.cards = deck.map((icon, id) => ({
            id,
            icon,
            isFlipped: false,
            isMatched: false
        }));

        this.render();
    }

    render() {
        this.container.innerHTML = `
            <div class="memory-game-wrapper">
                <div class="memory-hud">
                    <span>Moves: <b id="mem-moves">${this.moves}</b></span>
                    <span>Matched: <b id="mem-matched">${this.matchedPairs}/6</b></span>
                </div>
                <div class="memory-grid">
                    ${this.cards.map(c => `
                        <div class="memory-card" data-id="${c.id}" id="mem-card-${c.id}">
                            <div class="card-inner">
                                <div class="card-front">❓</div>
                                <div class="card-back">${c.icon}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        this.container.querySelectorAll('.memory-card').forEach(cardEl => {
            cardEl.addEventListener('click', () => {
                const id = parseInt(cardEl.getAttribute('data-id'), 10);
                this.handleCardClick(id);
            });
        });
    }

    handleCardClick(id) {
        if (this.isLocked) return;
        const card = this.cards[id];
        if (card.isFlipped || card.isMatched) return;

        window.cuteAudio.playClick();
        card.isFlipped = true;
        this.flipped.push(card);

        const cardEl = document.getElementById(`mem-card-${id}`);
        if (cardEl) cardEl.classList.add('flipped');

        if (this.flipped.length === 2) {
            this.moves++;
            const movesEl = document.getElementById('mem-moves');
            if (movesEl) movesEl.textContent = this.moves;

            this.checkMatch();
        }
    }

    checkMatch() {
        const [c1, c2] = this.flipped;
        this.isLocked = true;

        if (c1.icon === c2.icon) {
            // Match found!
            window.cuteAudio.playSparkle();
            c1.isMatched = true;
            c2.isMatched = true;
            this.matchedPairs++;

            const matchedEl = document.getElementById('mem-matched');
            if (matchedEl) matchedEl.textContent = `${this.matchedPairs}/6`;

            this.flipped = [];
            this.isLocked = false;

            if (this.matchedPairs === 6) {
                this.gameWin();
            }
        } else {
            // Not a match, flip back
            setTimeout(() => {
                c1.isFlipped = false;
                c2.isFlipped = false;
                const el1 = document.getElementById(`mem-card-${c1.id}`);
                const el2 = document.getElementById(`mem-card-${c2.id}`);
                if (el1) el1.classList.remove('flipped');
                if (el2) el2.classList.remove('flipped');

                this.flipped = [];
                this.isLocked = false;
            }, 900);
        }
    }

    gameWin() {
        window.cuteAudio.playLevelUp();
        const coinsEarned = Math.max(30, 80 - this.moves * 3);
        window.gameState.addCoins(coinsEarned);
        window.gameState.addXP(30);

        if (coinsEarned > (window.gameState.data.highScores.memory || 0)) {
            window.gameState.data.highScores.memory = coinsEarned;
        }

        window.gameState.saveState();
        window.appUI.updateHud();

        window.appUI.showMiniGameResult('Memory Match', `${this.moves} Moves`, coinsEarned, () => {
            this.start();
        });
    }

    cleanup() {}
}

window.miniGameManager = new MiniGameManager();
