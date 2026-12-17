/**
 * Interactive Pet Care System
 * Controls Feeding, Bathing, Playing, Sleeping, and direct petting interactions
 */
class PetCareSystem {
    constructor() {
        this.activeTool = null;
        this.bathState = {
            bubbles: 0,
            targetBubbles: 8,
            isWashed: false
        };
        this.foods = {
            milk: { name: 'Fresh Milk', icon: '🥛', hunger: 20, happy: 10, xp: 8, coins: 5 },
            fish: { name: 'Tasty Fish', icon: '🐟', hunger: 30, happy: 15, xp: 12, coins: 8 },
            carrot: { name: 'Sweet Carrot', icon: '🥕', hunger: 20, happy: 10, xp: 8, coins: 5 },
            meat: { name: 'Juicy Meat', icon: '🍖', hunger: 35, happy: 18, xp: 15, coins: 10 },
            cupcake: { name: 'Berry Cupcake', icon: '🧁', hunger: 25, happy: 25, xp: 12, coins: 8 },
            apple: { name: 'Crunchy Apple', icon: '🍎', hunger: 18, happy: 10, xp: 8, coins: 5 },
            boba: { name: 'Boba Milk Tea', icon: '🧋', hunger: 22, happy: 28, xp: 15, coins: 10 },
            icecream: { name: 'Rainbow Ice Cream', icon: '🍦', hunger: 25, happy: 30, xp: 15, coins: 10 }
        };
    }

    // Direct Petting on the Pet Avatar
    petTheAnimal(e) {
        if (window.gameState.data.isSleeping) {
            this.showFloatingText(e.clientX, e.clientY, 'Shh... Pet is sleeping! 💤', '#B388FF');
            return;
        }

        window.cuteAudio.playPetVoice(window.gameState.data.pet.type);
        window.cuteAudio.playPop();

        // Animate pet bounce
        const petContainer = document.querySelector('.pet-stage');
        if (petContainer) {
            petContainer.classList.remove('bounce-pet');
            void petContainer.offsetWidth; // trigger reflow
            petContainer.classList.add('bounce-pet');
        }

        // Add small happiness
        window.gameState.modifyStat('happiness', 3);
        const xpRes = window.gameState.addXP(3);
        if (xpRes.leveledUp) {
            window.appUI.showLevelUpModal(xpRes.newLevel, xpRes.bonusCoins);
        }

        // Spawn hearts
        this.spawnHeartsAt(e.clientX || (window.innerWidth / 2), (e.clientY || (window.innerHeight / 2)) - 40);
        this.showFloatingText(e.clientX, e.clientY, '+3 Happiness ❤️', '#FF6B8B');
        
        // Expression happy for a moment
        this.setTemporaryExpression('happy', 1600);
    }

    // --- FEED SYSTEM ---
    feedPet(foodKey, event) {
        if (window.gameState.data.isSleeping) {
            window.appUI.showToast('Wake up your pet before feeding! 💤');
            return;
        }

        const count = window.gameState.data.inventory.food[foodKey] || 0;
        if (count <= 0) {
            window.appUI.showToast('You are out of ' + (this.foods[foodKey]?.name || 'food') + '! Buy more at the Shop 🛒');
            window.cuteAudio.playClick();
            return;
        }

        const food = this.foods[foodKey];
        if (!food) return;

        // Decrement inventory
        window.gameState.data.inventory.food[foodKey]--;
        window.cuteAudio.playEat();

        // Animate Food Flying into Pet mouth
        this.animateFoodToPet(food.icon, event);

        // Pet chewing state
        this.setTemporaryExpression('eating', 1500);

        setTimeout(() => {
            const hDelta = window.gameState.modifyStat('hunger', food.hunger);
            const pDelta = window.gameState.modifyStat('happiness', food.happy);
            window.gameState.addCoins(food.coins);
            const xpRes = window.gameState.addXP(food.xp);

            const ach = window.gameState.unlockAchievement('first_feed');
            if (ach.unlocked) {
                window.appUI.showToast(`🏆 Achievement Unlocked: ${ach.title}! (+${ach.reward} Coins)`);
                window.cuteAudio.playSparkle();
            }

            if (xpRes.leveledUp) {
                window.appUI.showLevelUpModal(xpRes.newLevel, xpRes.bonusCoins);
            }

            // Floating feedback
            const petStage = document.querySelector('.pet-stage');
            const rect = petStage ? petStage.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2 };
            this.showFloatingText(rect.left + 50, rect.top + 40, `+${food.hunger} Hunger 😋`, '#48CAE4');
            this.showFloatingText(rect.left + 90, rect.top + 70, `+${food.coins} Coins 🪙`, '#FFD166');

            window.cuteAudio.playCoin();
            window.appUI.renderFeedDrawer();
            window.appUI.updateHud();
        }, 600);
    }

    animateFoodToPet(icon, event) {
        const foodEl = document.createElement('div');
        foodEl.className = 'flying-food-item';
        foodEl.textContent = icon;

        const startX = event ? (event.clientX || event.pageX || 150) : 150;
        const startY = event ? (event.clientY || event.pageY || 400) : 400;

        const petStage = document.querySelector('.pet-stage');
        const targetRect = petStage ? petStage.getBoundingClientRect() : { left: 160, top: 220, width: 120, height: 120 };
        const endX = targetRect.left + targetRect.width / 2;
        const endY = targetRect.top + targetRect.height / 2;

        foodEl.style.left = `${startX}px`;
        foodEl.style.top = `${startY}px`;
        document.body.appendChild(foodEl);

        setTimeout(() => {
            foodEl.style.transform = `translate(${endX - startX}px, ${endY - startY}px) scale(1.4)`;
            foodEl.style.opacity = '0';
        }, 20);

        setTimeout(() => {
            if (foodEl.parentNode) foodEl.parentNode.removeChild(foodEl);
        }, 600);
    }

    // --- BATH SYSTEM ---
    applyBathTool(toolName) {
        if (window.gameState.data.isSleeping) {
            window.appUI.showToast('Wake up your pet first! 💤');
            return;
        }

        const petStage = document.querySelector('.pet-stage');
        if (!petStage) return;
        const rect = petStage.getBoundingClientRect();

        if (toolName === 'sponge') {
            // Lather bubbles
            window.cuteAudio.playBubble();
            this.setTemporaryExpression('bathing', 1800);

            for (let i = 0; i < 5; i++) {
                this.spawnBubble(
                    rect.left + 30 + Math.random() * (rect.width - 60),
                    rect.top + 40 + Math.random() * (rect.height - 80)
                );
            }
            this.bathState.bubbles = Math.min(this.bathState.targetBubbles, this.bathState.bubbles + 3);
            this.showFloatingText(rect.left + 70, rect.top + 30, 'Lathering Soap! 🧼', '#80ED99');
            window.appUI.showToast('Now rinse with Shower! 🚿');
        } 
        else if (toolName === 'shower') {
            // Rinse bubbles
            window.cuteAudio.playSplash();
            this.setTemporaryExpression('happy', 2000);

            // Shower drops animation
            this.spawnWaterDrops(rect.left + rect.width / 2, rect.top + 20);

            // Remove bubbles
            const bubbles = document.querySelectorAll('.bath-bubble');
            bubbles.forEach((b, idx) => {
                setTimeout(() => {
                    b.classList.add('pop');
                    setTimeout(() => b.remove(), 200);
                }, idx * 60);
            });

            this.bathState.bubbles = 0;
            this.bathState.isWashed = true;
            this.showFloatingText(rect.left + 70, rect.top + 30, 'Rinsing clean! 🚿', '#48CAE4');
            window.appUI.showToast('Dry with Soft Towel! 🧻');
        } 
        else if (toolName === 'towel') {
            // Dry pet and finish
            window.cuteAudio.playSparkle();
            window.cuteAudio.playPetVoice(window.gameState.data.pet.type);

            this.spawnSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2);

            window.gameState.modifyStat('hygiene', 40);
            window.gameState.modifyStat('happiness', 15);
            window.gameState.addCoins(15);
            const xpRes = window.gameState.addXP(15);

            const ach = window.gameState.unlockAchievement('bubble_bath');
            if (ach.unlocked) {
                window.appUI.showToast(`🏆 Achievement Unlocked: ${ach.title}! (+${ach.reward} Coins)`);
            }

            if (xpRes.leveledUp) {
                window.appUI.showLevelUpModal(xpRes.newLevel, xpRes.bonusCoins);
            }

            this.showFloatingText(rect.left + 60, rect.top + 20, '100% Squeaky Clean! ✨', '#FFB703');
            this.setTemporaryExpression('happy', 2200);
            window.appUI.updateHud();
        }
    }

    spawnBubble(x, y) {
        const bubble = document.createElement('div');
        bubble.className = 'bath-bubble';
        const size = 18 + Math.random() * 24;
        bubble.style.width = `${size}px`;
        bubble.style.height = `${size}px`;
        bubble.style.left = `${x}px`;
        bubble.style.top = `${y}px`;
        document.body.appendChild(bubble);

        bubble.addEventListener('click', () => {
            window.cuteAudio.playBubble();
            bubble.classList.add('pop');
            setTimeout(() => bubble.remove(), 200);
        });
    }

    spawnWaterDrops(centerX, startY) {
        for (let i = 0; i < 18; i++) {
            const drop = document.createElement('div');
            drop.className = 'water-drop';
            drop.style.left = `${centerX - 50 + Math.random() * 100}px`;
            drop.style.top = `${startY}px`;
            document.body.appendChild(drop);

            setTimeout(() => {
                drop.style.transform = `translateY(${140 + Math.random() * 80}px)`;
                drop.style.opacity = '0';
            }, 10 + i * 25);

            setTimeout(() => drop.remove(), 600);
        }
    }

    spawnSparkles(centerX, centerY) {
        const emojis = ['✨', '⭐', '💖', '🌟'];
        for (let i = 0; i < 8; i++) {
            const spark = document.createElement('div');
            spark.className = 'sparkle-particle';
            spark.textContent = emojis[i % emojis.length];
            const angle = (i / 8) * Math.PI * 2;
            const dist = 60 + Math.random() * 40;
            spark.style.left = `${centerX}px`;
            spark.style.top = `${centerY}px`;
            document.body.appendChild(spark);

            setTimeout(() => {
                spark.style.transform = `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(1.3)`;
                spark.style.opacity = '0';
            }, 20);

            setTimeout(() => spark.remove(), 700);
        }
    }

    // --- PLAY SYSTEM ---
    playWithToy(toyName) {
        if (window.gameState.data.isSleeping) {
            window.appUI.showToast('Wake up your pet before playing! 💤');
            return;
        }

        const petStage = document.querySelector('.pet-stage');
        const rect = petStage ? petStage.getBoundingClientRect() : { left: 160, top: 200, width: 100, height: 100 };

        if (toyName === 'ball') {
            window.cuteAudio.playPop();
            window.cuteAudio.playPetVoice(window.gameState.data.pet.type);

            // Bouncing ball visual
            this.animateBouncingBall(rect.left + rect.width / 2, rect.top);
            this.setTemporaryExpression('happy', 2200);

            window.gameState.modifyStat('happiness', 25);
            window.gameState.modifyStat('energy', -10);
            window.gameState.addCoins(10);
            const xpRes = window.gameState.addXP(15);

            const ach = window.gameState.unlockAchievement('play_time');
            if (ach.unlocked) {
                window.appUI.showToast(`🏆 Achievement Unlocked: ${ach.title}! (+${ach.reward} Coins)`);
            }

            if (xpRes.leveledUp) {
                window.appUI.showLevelUpModal(xpRes.newLevel, xpRes.bonusCoins);
            }

            this.showFloatingText(rect.left + 50, rect.top - 20, 'Ball Catch! ⚽ +25 Joy', '#FF6B8B');
            window.appUI.updateHud();
        } 
        else if (toyName === 'duck') {
            window.cuteAudio.playSqueak();
            this.setTemporaryExpression('happy', 1600);
            window.gameState.modifyStat('happiness', 18);
            window.gameState.addCoins(6);
            window.gameState.addXP(10);
            this.showFloatingText(rect.left + 50, rect.top - 20, 'Squeak Squeak! 🐥', '#FFD166');
            window.appUI.updateHud();
        }
        else if (toyName === 'yarn') {
            window.cuteAudio.playPetVoice(window.gameState.data.pet.type);
            this.setTemporaryExpression('happy', 1800);
            window.gameState.modifyStat('happiness', 20);
            window.gameState.modifyStat('energy', -8);
            window.gameState.addCoins(8);
            window.gameState.addXP(12);
            this.showFloatingText(rect.left + 50, rect.top - 20, 'Playing with Yarn! 🧶', '#B5EAD7');
            window.appUI.updateHud();
        }
    }

    animateBouncingBall(startX, startY) {
        const ball = document.createElement('div');
        ball.className = 'play-bouncing-ball';
        ball.textContent = '⚽';
        ball.style.left = `${startX - 100}px`;
        ball.style.top = `${startY + 50}px`;
        document.body.appendChild(ball);

        setTimeout(() => {
            ball.style.transform = `translate(140px, -60px) rotate(360deg)`;
        }, 50);

        setTimeout(() => {
            ball.style.transform = `translate(70px, 30px) rotate(720deg)`;
        }, 400);

        setTimeout(() => {
            if (ball.parentNode) ball.parentNode.removeChild(ball);
        }, 900);
    }

    // --- SLEEP SYSTEM ---
    toggleSleep() {
        const isCurrentlySleeping = window.gameState.data.isSleeping;
        const newSleepState = !isCurrentlySleeping;
        window.gameState.data.isSleeping = newSleepState;
        window.gameState.saveState();

        const roomEl = document.querySelector('.pet-room-container');
        const sleepOverlay = document.querySelector('.sleep-overlay');

        if (newSleepState) {
            window.cuteAudio.playClick();
            if (sleepOverlay) sleepOverlay.classList.add('active');
            if (roomEl) roomEl.classList.add('night-mode');
            window.cutePetRenderer.renderPetSVG(window.gameState.data.pet.type, 'sleepy', window.gameState.data.equipped);
            window.appUI.renderPet();

            const ach = window.gameState.unlockAchievement('sweet_dreams');
            if (ach.unlocked) {
                window.appUI.showToast(`🏆 Achievement Unlocked: ${ach.title}! (+${ach.reward} Coins)`);
            }

            window.appUI.showToast('Sweet dreams! Energy is regenerating... 🌙');
            this.startZzzEmitter();
        } else {
            window.cuteAudio.playSparkle();
            if (sleepOverlay) sleepOverlay.classList.remove('active');
            if (roomEl) roomEl.classList.remove('night-mode');
            this.stopZzzEmitter();
            this.setTemporaryExpression('happy', 2000);
            window.appUI.showToast('Good morning! Pet is energized! ☀️');
        }

        window.appUI.updateCareButtons();
    }

    startZzzEmitter() {
        this.stopZzzEmitter();
        this.zzzInterval = setInterval(() => {
            if (!window.gameState.data.isSleeping) {
                this.stopZzzEmitter();
                return;
            }
            const petStage = document.querySelector('.pet-stage');
            if (!petStage) return;
            const rect = petStage.getBoundingClientRect();

            const zzz = document.createElement('div');
            zzz.className = 'floating-zzz';
            zzz.textContent = 'Zzz';
            zzz.style.left = `${rect.left + rect.width / 2 + 15}px`;
            zzz.style.top = `${rect.top + 30}px`;
            document.body.appendChild(zzz);

            setTimeout(() => zzz.remove(), 2500);
        }, 1200);
    }

    stopZzzEmitter() {
        if (this.zzzInterval) {
            clearInterval(this.zzzInterval);
            this.zzzInterval = null;
        }
    }

    // Helper: Set temporary facial expression
    setTemporaryExpression(expression, durationMs = 1500) {
        if (window.gameState.data.isSleeping && expression !== 'sleepy') return;
        window.gameState.data.pet.expression = expression;
        window.appUI.renderPet();

        clearTimeout(this.exprTimer);
        this.exprTimer = setTimeout(() => {
            if (window.gameState.data.isSleeping) {
                window.gameState.data.pet.expression = 'sleepy';
            } else {
                // Return to happy or sad depending on stats
                const s = window.gameState.data.stats;
                if (s.hunger < 25 || s.hygiene < 25 || s.happiness < 25) {
                    window.gameState.data.pet.expression = 'sad';
                } else {
                    window.gameState.data.pet.expression = 'idle';
                }
            }
            window.appUI.renderPet();
        }, durationMs);
    }

    // Helper: Floating heart bubbles
    spawnHeartsAt(x, y) {
        for (let i = 0; i < 4; i++) {
            const heart = document.createElement('div');
            heart.className = 'floating-heart';
            heart.textContent = '❤️';
            const offsetX = (Math.random() - 0.5) * 50;
            heart.style.left = `${x + offsetX}px`;
            heart.style.top = `${y}px`;
            document.body.appendChild(heart);

            setTimeout(() => heart.remove(), 1200);
        }
    }

    // Helper: Floating text toast (e.g. "+25 Hunger")
    showFloatingText(x, y, text, color = '#FF6B8B') {
        const floatEl = document.createElement('div');
        floatEl.className = 'floating-stat-text';
        floatEl.textContent = text;
        floatEl.style.color = color;
        floatEl.style.left = `${x || window.innerWidth / 2}px`;
        floatEl.style.top = `${y || window.innerHeight / 2}px`;
        document.body.appendChild(floatEl);

        setTimeout(() => floatEl.remove(), 1200);
    }
}

window.petCareSystem = new PetCareSystem();
