/**
 * Main UI Controller
 * Manages Views, Modals, Drawers, HUD, Toasts, and Event Listeners
 */
class AppUI {
    constructor() {
        this.currentTab = 'home';
        this.activeCareDrawer = null;
    }

    init() {
        this.bindGlobalEvents();
        this.updateHud();

        if (!window.gameState.data.hasStarted) {
            this.showScreen('splash-screen');
        } else {
            this.showScreen('main-game-screen');
            this.renderPet();
            this.updateRoomEnvironment();
        }
    }

    showScreen(screenId) {
        document.querySelectorAll('.app-screen').forEach(el => {
            el.classList.remove('active');
        });
        const target = document.getElementById(screenId);
        if (target) target.classList.add('active');
    }

    bindGlobalEvents() {
        // Splash Play Button
        const playBtn = document.getElementById('splash-play-btn');
        if (playBtn) {
            playBtn.addEventListener('click', () => {
                window.cuteAudio.playClick();
                window.cuteAudio.startBGM();

                if (!window.gameState.data.hasStarted) {
                    this.showScreen('pet-select-screen');
                    this.renderPetSelectionCards();
                } else {
                    this.showScreen('main-game-screen');
                    this.renderPet();
                    this.updateRoomEnvironment();
                }
            });
        }

        // Pet Select Screen Confirmation
        const adoptBtn = document.getElementById('adopt-pet-btn');
        if (adoptBtn) {
            adoptBtn.addEventListener('click', () => {
                const nameInput = document.getElementById('pet-name-input');
                const customName = nameInput ? nameInput.value.trim() : 'Mochi';
                if (!customName) {
                    this.showToast('Please enter a cute name for your pet! 💕');
                    return;
                }

                window.gameState.data.pet.name = customName;
                window.gameState.data.hasStarted = true;
                window.gameState.saveState();

                window.cuteAudio.playLevelUp();
                this.showToast(`Welcome ${customName} to your happy world! 🎉`);

                this.showScreen('main-game-screen');
                this.renderPet();
                this.updateRoomEnvironment();
                this.updateHud();

                // Check daily reward after initial start
                setTimeout(() => this.checkDailyRewardPrompt(), 1000);
            });
        }

        // Bottom Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', () => {
                const tab = item.getAttribute('data-tab');
                this.switchTab(tab);
            });
        });

        // Top HUD Buttons
        const profileBtn = document.getElementById('btn-profile');
        if (profileBtn) {
            profileBtn.addEventListener('click', () => this.openProfileModal());
        }

        const settingsBtn = document.getElementById('btn-settings');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => this.openSettingsModal());
        }

        const dailyBtn = document.getElementById('btn-daily-gift');
        if (dailyBtn) {
            dailyBtn.addEventListener('click', () => this.openDailyModal());
        }

        // Pet Stage Tap / Petting
        const petStage = document.getElementById('pet-display-stage');
        if (petStage) {
            petStage.addEventListener('click', (e) => {
                window.petCareSystem.petTheAnimal(e);
            });
        }

        // Care Action Buttons (Feed, Bath, Play, Sleep)
        document.querySelectorAll('.care-action-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.getAttribute('data-action');
                this.toggleCareDrawer(action);
            });
        });

        // Audio Mute Quick Toggle on Top
        const audioToggle = document.getElementById('quick-audio-toggle');
        if (audioToggle) {
            audioToggle.addEventListener('click', () => {
                const bgmOn = window.cuteAudio.toggleBGM();
                audioToggle.textContent = bgmOn ? '🎵' : '🔇';
                this.showToast(bgmOn ? 'Music turned ON 🎶' : 'Music Muted 🔇');
            });
        }
    }

    switchTab(tab) {
        window.cuteAudio.playClick();
        this.currentTab = tab;

        // Close any active care drawers
        this.closeCareDrawer();

        // Update Nav UI
        document.querySelectorAll('.nav-item').forEach(el => {
            el.classList.toggle('active', el.getAttribute('data-tab') === tab);
        });

        // Toggle Content Views
        document.querySelectorAll('.view-tab-content').forEach(view => {
            view.classList.remove('active');
        });

        const targetView = document.getElementById(`view-${tab}`);
        if (targetView) targetView.classList.add('active');

        // Render tab specific content
        if (tab === 'home') {
            this.renderPet();
            this.updateRoomEnvironment();
        } else if (tab === 'wardrobe') {
            this.renderWardrobeDrawer();
            this.renderWardrobePreviewPet();
        } else if (tab === 'room') {
            this.renderRoomDrawer();
        } else if (tab === 'games') {
            this.renderMiniGamesHub();
        } else if (tab === 'shop') {
            this.renderShopView();
        }
    }

    // --- PET SELECTION CARDS ---
    renderPetSelectionCards() {
        const pets = [
            { type: 'cat', name: 'Cat (Kucing)', desc: 'Playful, loves tuna and warm cuddles!', icon: '🐱' },
            { type: 'dog', name: 'Dog (Anjing)', desc: 'Loyal, energetic, wags tail happily!', icon: '🐶' },
            { type: 'rabbit', name: 'Rabbit (Kelinci)', desc: 'Sweet, twitchy nose, loves sweet carrots!', icon: '🐰' },
            { type: 'hamster', name: 'Hamster', desc: 'Chubby cheeks, tiny cute paws, eats seeds!', icon: '🐹' },
            { type: 'panda', name: 'Panda', desc: 'Super cuddly, sleepy fluffball, loves naps!', icon: '🐼' }
        ];

        const container = document.getElementById('pet-select-grid');
        if (!container) return;

        container.innerHTML = pets.map(p => `
            <div class="pet-card-select ${window.gameState.data.pet.type === p.type ? 'selected' : ''}" data-type="${p.type}">
                <div class="pet-card-avatar" id="avatar-preview-${p.type}">
                    ${window.cutePetRenderer.renderPetSVG(p.type, 'happy', {})}
                </div>
                <div class="pet-card-info">
                    <h4>${p.name}</h4>
                    <p>${p.desc}</p>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.pet-card-select').forEach(card => {
            card.addEventListener('click', () => {
                window.cuteAudio.playPop();
                container.querySelectorAll('.pet-card-select').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                const selectedType = card.getAttribute('data-type');
                window.gameState.data.pet.type = selectedType;
                window.cuteAudio.playPetVoice(selectedType);
            });
        });
    }

    // --- HUD & STATUS BARS ---
    updateHud() {
        const d = window.gameState.data;
        const petNameEl = document.getElementById('hud-pet-name');
        if (petNameEl) petNameEl.textContent = d.pet.name;

        const levelEl = document.getElementById('hud-pet-level');
        if (levelEl) levelEl.textContent = `Lv. ${d.economy.level}`;

        const xpPercent = Math.min(100, Math.round((d.economy.xp / d.economy.xpToNext) * 100));
        const xpBarEl = document.getElementById('hud-xp-bar');
        if (xpBarEl) xpBarEl.style.width = `${xpPercent}%`;

        const coinsEl = document.getElementById('hud-coins-count');
        if (coinsEl) coinsEl.textContent = d.economy.coins;

        // Care status bars
        this.updateStatBar('hunger', d.stats.hunger);
        this.updateStatBar('hygiene', d.stats.hygiene);
        this.updateStatBar('happiness', d.stats.happiness);
        this.updateStatBar('energy', d.stats.energy);
    }

    updateStatBar(statName, value) {
        const val = Math.round(value);
        const fillEl = document.getElementById(`stat-bar-${statName}`);
        const textEl = document.getElementById(`stat-val-${statName}`);
        if (fillEl) fillEl.style.width = `${val}%`;
        if (textEl) textEl.textContent = `${val}%`;

        // Color warnings if low
        if (fillEl) {
            if (val < 25) {
                fillEl.style.backgroundColor = '#FF6B6B';
            } else if (val < 50) {
                fillEl.style.backgroundColor = '#FFD166';
            } else {
                fillEl.style.backgroundColor = '';
            }
        }
    }

    renderPet() {
        const stage = document.getElementById('pet-display-stage');
        if (!stage) return;
        const d = window.gameState.data;
        stage.innerHTML = window.cutePetRenderer.renderPetSVG(d.pet.type, d.pet.expression, d.equipped);
    }

    renderWardrobePreviewPet() {
        const stage = document.getElementById('wardrobe-pet-preview');
        if (!stage) return;
        const d = window.gameState.data;
        stage.innerHTML = window.cutePetRenderer.renderPetSVG(d.pet.type, 'happy', d.equipped);
    }

    updateRoomEnvironment() {
        const room = document.getElementById('main-pet-room');
        if (!room) return;
        const decor = window.gameState.data.roomDecor;

        // Apply wallpaper class
        room.className = 'pet-room-container';
        if (decor.wallpaper) room.classList.add(decor.wallpaper);
        if (decor.flooring) room.classList.add(decor.flooring);
        if (window.gameState.data.isSleeping) room.classList.add('night-mode');

        // Bed graphic
        const bedEl = document.getElementById('room-bed-slot');
        if (bedEl) {
            const bedIcons = {
                bed_basket: '🧺 Cozy Basket',
                bed_canopy: '👑 Royal Canopy',
                bed_cloud: '☁️ Cloud Bed',
                bed_box: '📦 Secret Box'
            };
            bedEl.innerHTML = `<div class="bed-item">${bedIcons[decor.bed] || '🧺 Cozy Basket'}</div>`;
        }

        // Sofa graphic
        const sofaEl = document.getElementById('room-sofa-slot');
        if (sofaEl) {
            const sofaIcons = {
                sofa_cushion: '🧸 Teddy Cushion',
                sofa_heart: '🛋️ Heart Velvet Sofa',
                sofa_tower: '🏰 Cat Play Tower'
            };
            sofaEl.innerHTML = `<div class="sofa-item">${sofaIcons[decor.sofa] || '🧸 Teddy Cushion'}</div>`;
        }

        // Toy / Plant slot
        const toyEl = document.getElementById('room-toy-slot');
        if (toyEl) {
            const toyIcons = {
                toy_sunflower: '🌻 Happy Sunflower',
                toy_duck: '🦆 Mini Duck Pond',
                toy_castle: '🏰 Fairy Castle'
            };
            toyEl.innerHTML = `<div class="toy-item">${toyIcons[decor.toy] || '🌻 Happy Sunflower'}</div>`;
        }
    }

    // --- CARE ACTION DRAWERS ---
    toggleCareDrawer(action) {
        window.cuteAudio.playClick();
        if (action === 'sleep') {
            window.petCareSystem.toggleSleep();
            return;
        }

        const drawer = document.getElementById('care-action-drawer');
        if (!drawer) return;

        if (this.activeCareDrawer === action) {
            this.closeCareDrawer();
            return;
        }

        this.activeCareDrawer = action;
        drawer.classList.add('open');

        if (action === 'feed') {
            this.renderFeedDrawer();
        } else if (action === 'bath') {
            this.renderBathDrawer();
        } else if (action === 'play') {
            this.renderPlayDrawer();
        }
    }

    closeCareDrawer() {
        this.activeCareDrawer = null;
        const drawer = document.getElementById('care-action-drawer');
        if (drawer) drawer.classList.remove('open');
    }

    updateCareButtons() {
        const sleepBtn = document.querySelector('.care-action-btn[data-action="sleep"]');
        if (sleepBtn) {
            if (window.gameState.data.isSleeping) {
                sleepBtn.innerHTML = '☀️ <span>Wake Up</span>';
                sleepBtn.classList.add('active-sleeping');
            } else {
                sleepBtn.innerHTML = '🌙 <span>Sleep</span>';
                sleepBtn.classList.remove('active-sleeping');
            }
        }
    }

    renderFeedDrawer() {
        const drawerContent = document.getElementById('care-drawer-content');
        if (!drawerContent) return;
        const foods = window.petCareSystem.foods;
        const inv = window.gameState.data.inventory.food;

        drawerContent.innerHTML = `
            <div class="drawer-header">
                <h3>🍽️ Feed ${window.gameState.data.pet.name}</h3>
                <button class="drawer-close-btn" id="close-drawer-btn">✖</button>
            </div>
            <div class="feed-grid">
                ${Object.keys(foods).map(key => {
                    const f = foods[key];
                    const qty = inv[key] || 0;
                    return `
                        <div class="feed-item ${qty > 0 ? '' : 'empty'}" data-food="${key}">
                            <div class="feed-icon">${f.icon}</div>
                            <div class="feed-name">${f.name}</div>
                            <div class="feed-qty">x${qty}</div>
                        </div>
                    `;
                }).join('')}
            </div>
            <div class="drawer-footer-note">
                💡 Need more delicious treats? Visit the <b>Shop 🛒</b>!
            </div>
        `;

        document.getElementById('close-drawer-btn')?.addEventListener('click', () => this.closeCareDrawer());

        drawerContent.querySelectorAll('.feed-item').forEach(el => {
            el.addEventListener('click', (e) => {
                const key = el.getAttribute('data-food');
                window.petCareSystem.feedPet(key, e);
            });
        });
    }

    renderBathDrawer() {
        const drawerContent = document.getElementById('care-drawer-content');
        if (!drawerContent) return;

        drawerContent.innerHTML = `
            <div class="drawer-header">
                <h3>🛁 Bath Time</h3>
                <button class="drawer-close-btn" id="close-drawer-btn">✖</button>
            </div>
            <p class="drawer-hint">Follow the 3 cute steps to get 100% clean!</p>
            <div class="bath-tools-grid">
                <div class="bath-tool-card" data-tool="sponge">
                    <div class="tool-icon">🧼</div>
                    <div class="tool-title">1. Soap & Lather</div>
                    <div class="tool-sub">Rub bubbles on pet</div>
                </div>
                <div class="bath-tool-card" data-tool="shower">
                    <div class="tool-icon">🚿</div>
                    <div class="tool-title">2. Warm Shower</div>
                    <div class="tool-sub">Rinse all suds away</div>
                </div>
                <div class="bath-tool-card" data-tool="towel">
                    <div class="tool-icon">🧻</div>
                    <div class="tool-title">3. Soft Towel</div>
                    <div class="tool-sub">Dry & shine pet!</div>
                </div>
            </div>
        `;

        document.getElementById('close-drawer-btn')?.addEventListener('click', () => this.closeCareDrawer());

        drawerContent.querySelectorAll('.bath-tool-card').forEach(card => {
            card.addEventListener('click', () => {
                const tool = card.getAttribute('data-tool');
                window.petCareSystem.applyBathTool(tool);
            });
        });
    }

    renderPlayDrawer() {
        const drawerContent = document.getElementById('care-drawer-content');
        if (!drawerContent) return;

        drawerContent.innerHTML = `
            <div class="drawer-header">
                <h3>🎾 Play Time with ${window.gameState.data.pet.name}</h3>
                <button class="drawer-close-btn" id="close-drawer-btn">✖</button>
            </div>
            <div class="play-tools-grid">
                <div class="play-card" data-toy="ball">
                    <div class="tool-icon">⚽</div>
                    <div class="tool-title">Catch Ball</div>
                    <div class="tool-sub">+25 Joy, active bounce!</div>
                </div>
                <div class="play-card" data-toy="duck">
                    <div class="tool-icon">🐥</div>
                    <div class="tool-title">Squeaky Duck</div>
                    <div class="tool-sub">+18 Joy, cute sounds!</div>
                </div>
                <div class="play-card" data-toy="yarn">
                    <div class="tool-icon">🧶</div>
                    <div class="tool-title">Yarn Ball</div>
                    <div class="tool-sub">+20 Joy, playful chase!</div>
                </div>
            </div>
        `;

        document.getElementById('close-drawer-btn')?.addEventListener('click', () => this.closeCareDrawer());

        drawerContent.querySelectorAll('.play-card').forEach(card => {
            card.addEventListener('click', () => {
                const toy = card.getAttribute('data-toy');
                window.petCareSystem.playWithToy(toy);
            });
        });
    }

    // --- WARDROBE VIEW ---
    renderWardrobeDrawer() {
        const container = document.getElementById('wardrobe-items-container');
        if (!container) return;

        const categories = [
            { key: 'hats', label: 'Hats (Topi)', cat: 'hat' },
            { key: 'bows', label: 'Bows & Collars (Pita)', cat: 'bow' },
            { key: 'glasses', label: 'Glasses (Kacamata)', cat: 'glasses' },
            { key: 'outfits', label: 'Outfits (Baju)', cat: 'outfit' }
        ];

        let html = '';
        categories.forEach(cat => {
            const list = window.wardrobeSystem.items[cat.key];
            html += `
                <div class="wardrobe-section">
                    <h4>${cat.label}</h4>
                    <div class="wardrobe-scroll-row">
                        ${list.map(item => {
                            const owned = window.wardrobeSystem.isOwned(item.id);
                            const equipped = window.wardrobeSystem.isEquipped(cat.cat, item.id);
                            return `
                                <div class="wardrobe-card ${equipped ? 'equipped' : ''} ${owned ? 'owned' : 'locked'}"
                                     data-cat="${cat.cat}" data-id="${item.id}">
                                    <div class="item-icon">${item.icon}</div>
                                    <div class="item-name">${item.name}</div>
                                    <div class="item-badge">
                                        ${equipped ? 'EQUIPPED' : (owned ? 'WEAR' : `🪙 ${item.price}`)}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;

        container.querySelectorAll('.wardrobe-card').forEach(card => {
            card.addEventListener('click', () => {
                const cat = card.getAttribute('data-cat');
                const id = card.getAttribute('data-id');
                const catKey = cat === 'hat' ? 'hats' : (cat === 'bow' ? 'bows' : (cat === 'glasses' ? 'glasses' : 'outfits'));
                const item = window.wardrobeSystem.items[catKey].find(i => i.id === id);

                if (window.wardrobeSystem.isOwned(id)) {
                    window.wardrobeSystem.toggleEquip(cat, id);
                    this.renderWardrobePreviewPet();
                } else if (item) {
                    window.wardrobeSystem.buyAndEquip(cat, item);
                    this.renderWardrobePreviewPet();
                }
            });
        });
    }

    // --- ROOM DECOR VIEW ---
    renderRoomDrawer() {
        const container = document.getElementById('room-decor-container');
        if (!container) return;

        const categories = [
            { key: 'wallpaper', label: 'Wallpapers (Dinding)' },
            { key: 'flooring', label: 'Flooring (Lantai)' },
            { key: 'bed', label: 'Pet Bed (Tempat Tidur)' },
            { key: 'sofa', label: 'Sofa & Furniture' },
            { key: 'toy', label: 'Decorations & Toys' }
        ];

        let html = '';
        categories.forEach(cat => {
            const list = window.roomDecorSystem.categories[cat.key];
            html += `
                <div class="decor-section">
                    <h4>${cat.label}</h4>
                    <div class="decor-scroll-row">
                        ${list.map(item => {
                            const owned = window.roomDecorSystem.isOwned(item.id);
                            const equipped = window.roomDecorSystem.isEquipped(cat.key, item.id);
                            return `
                                <div class="decor-card ${equipped ? 'equipped' : ''} ${owned ? 'owned' : 'locked'}"
                                     data-cat="${cat.key}" data-id="${item.id}">
                                    <div class="decor-icon">${item.icon}</div>
                                    <div class="decor-name">${item.name}</div>
                                    <div class="decor-badge">
                                        ${equipped ? 'ACTIVE' : (owned ? 'APPLY' : `🪙 ${item.price}`)}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;

        container.querySelectorAll('.decor-card').forEach(card => {
            card.addEventListener('click', () => {
                const cat = card.getAttribute('data-cat');
                const id = card.getAttribute('data-id');
                const item = window.roomDecorSystem.categories[cat].find(i => i.id === id);

                if (window.roomDecorSystem.isOwned(id)) {
                    window.roomDecorSystem.applyDecor(cat, id);
                } else if (item) {
                    window.roomDecorSystem.buyAndApply(cat, item);
                }
            });
        });
    }

    // --- MINI GAMES HUB ---
    renderMiniGamesHub() {
        const container = document.getElementById('minigames-hub-container');
        if (!container) return;

        container.innerHTML = `
            <div class="minigames-header">
                <h2>🎮 Arcade Mini Games</h2>
                <p>Play fun games to earn shiny coins and level up your pet!</p>
            </div>
            <div class="games-grid">
                <div class="game-select-card" data-game="catch">
                    <div class="game-card-icon">🧺</div>
                    <div class="game-card-info">
                        <h3>Catch the Treats</h3>
                        <p>Catch falling fish, treats and stars! Avoid bombs!</p>
                        <span class="high-score-badge">High Score: <b>${window.gameState.data.highScores.catch || 0}</b></span>
                    </div>
                    <button class="cute-btn btn-sm">PLAY NOW</button>
                </div>

                <div class="game-select-card" data-game="jump">
                    <div class="game-card-icon">☁️</div>
                    <div class="game-card-info">
                        <h3>Jumping Pet</h3>
                        <p>Bounce high across fluffy pastel clouds and gather coins!</p>
                        <span class="high-score-badge">High Score: <b>${window.gameState.data.highScores.jump || 0}m</b></span>
                    </div>
                    <button class="cute-btn btn-sm">PLAY NOW</button>
                </div>

                <div class="game-select-card" data-game="cup">
                    <div class="game-card-icon">🍵</div>
                    <div class="game-card-info">
                        <h3>Find the Treat</h3>
                        <p>Track the cup with the hidden golden star! Fast shuffles!</p>
                        <span class="high-score-badge">Win streak coins!</span>
                    </div>
                    <button class="cute-btn btn-sm">PLAY NOW</button>
                </div>

                <div class="game-select-card" data-game="memory">
                    <div class="game-card-icon">🃏</div>
                    <div class="game-card-info">
                        <h3>Memory Match</h3>
                        <p>Flip cards and match cute kawaii animal pairs!</p>
                        <span class="high-score-badge">High Score: <b>${window.gameState.data.highScores.memory || 0}</b></span>
                    </div>
                    <button class="cute-btn btn-sm">PLAY NOW</button>
                </div>
            </div>
        `;

        container.querySelectorAll('.game-select-card').forEach(card => {
            card.addEventListener('click', () => {
                const gameType = card.getAttribute('data-game');
                this.launchMiniGame(gameType);
            });
        });
    }

    launchMiniGame(gameType) {
        window.cuteAudio.playClick();
        const modal = document.getElementById('minigame-arena-modal');
        const container = document.getElementById('minigame-arena-container');
        const titleEl = document.getElementById('minigame-modal-title');
        if (!modal || !container) return;

        modal.classList.add('active');

        if (gameType === 'catch') {
            titleEl.textContent = '🧺 Catch the Treats';
            container.innerHTML = `<canvas id="catch-game-canvas" width="340" height="460"></canvas>`;
            const canvas = document.getElementById('catch-game-canvas');
            window.miniGameManager.startCatchGame(canvas);
        } else if (gameType === 'jump') {
            titleEl.textContent = '☁️ Jumping Pet';
            container.innerHTML = `<canvas id="jump-game-canvas" width="340" height="460"></canvas>`;
            const canvas = document.getElementById('jump-game-canvas');
            window.miniGameManager.startJumpGame(canvas);
        } else if (gameType === 'cup') {
            titleEl.textContent = '🍵 Find the Treat';
            window.miniGameManager.startCupGame(container);
        } else if (gameType === 'memory') {
            titleEl.textContent = '🃏 Memory Match';
            window.miniGameManager.startMemoryGame(container);
        }

        const closeBtn = document.getElementById('close-minigame-btn');
        if (closeBtn) {
            closeBtn.onclick = () => {
                window.miniGameManager.stopCurrentGame();
                modal.classList.remove('active');
            };
        }
    }

    showMiniGameResult(title, score, coins, onPlayAgain) {
        const resModal = document.getElementById('minigame-result-modal');
        if (!resModal) return;
        document.getElementById('result-game-title').textContent = title;
        document.getElementById('result-game-score').textContent = `Score: ${score}`;
        document.getElementById('result-game-coins').textContent = `+${coins} Coins Earned 🪙`;

        resModal.classList.add('active');

        const againBtn = document.getElementById('result-play-again-btn');
        if (againBtn) {
            againBtn.onclick = () => {
                resModal.classList.remove('active');
                if (typeof onPlayAgain === 'function') onPlayAgain();
            };
        }

        const exitBtn = document.getElementById('result-exit-btn');
        if (exitBtn) {
            exitBtn.onclick = () => {
                resModal.classList.remove('active');
                const arenaModal = document.getElementById('minigame-arena-modal');
                if (arenaModal) arenaModal.classList.remove('active');
                window.miniGameManager.stopCurrentGame();
                this.renderMiniGamesHub();
            };
        }
    }

    // --- SHOP VIEW ---
    renderShopView() {
        const container = document.getElementById('shop-view-container');
        if (!container) return;

        const catalog = window.cuteShopSystem.getShopCatalog();
        const activeTab = window.cuteShopSystem.activeTab;

        container.innerHTML = `
            <div class="shop-header">
                <h2>🛒 Kawaii Pet Boutique</h2>
                <div class="shop-balance">My Coins: <span>🪙 ${window.gameState.data.economy.coins}</span></div>
            </div>
            <div class="shop-tabs">
                <button class="shop-tab-btn ${activeTab === 'food' ? 'active' : ''}" data-tab="food">🍎 Food</button>
                <button class="shop-tab-btn ${activeTab === 'wardrobe' ? 'active' : ''}" data-tab="wardrobe">🎀 Outfits</button>
                <button class="shop-tab-btn ${activeTab === 'room' ? 'active' : ''}" data-tab="room">🏠 Room Decor</button>
            </div>
            <div class="shop-grid">
                ${catalog[activeTab].map(item => {
                    let owned = false;
                    if (activeTab === 'wardrobe') owned = window.wardrobeSystem.isOwned(item.id);
                    if (activeTab === 'room') owned = window.roomDecorSystem.isOwned(item.id);

                    return `
                        <div class="shop-item-card ${owned ? 'owned' : ''}">
                            <div class="shop-item-icon">${item.icon}</div>
                            <div class="shop-item-name">${item.name}</div>
                            <div class="shop-item-desc">${item.desc || ''}</div>
                            <button class="cute-btn btn-sm ${owned ? 'btn-disabled' : 'btn-buy'}"
                                    data-tab="${activeTab}" data-id="${item.id}">
                                ${owned ? 'OWNED' : `🪙 ${item.price}`}
                            </button>
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        // Tab click
        container.querySelectorAll('.shop-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                window.cuteAudio.playClick();
                window.cuteShopSystem.activeTab = btn.getAttribute('data-tab');
                this.renderShopView();
            });
        });

        // Buy item click
        container.querySelectorAll('.btn-buy').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.getAttribute('data-tab');
                const id = btn.getAttribute('data-id');
                const item = catalog[tab].find(i => i.id === id);
                if (item) {
                    window.cuteShopSystem.buyItem(tab, item);
                }
            });
        });
    }

    // --- MODALS (Profile, Settings, Daily, Level Up) ---
    openProfileModal() {
        window.cuteAudio.playClick();
        const modal = document.getElementById('profile-modal');
        if (!modal) return;
        const d = window.gameState.data;

        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3>🐾 Pet Profile</h3>
                    <button class="modal-close" onclick="document.getElementById('profile-modal').classList.remove('active')">✖</button>
                </div>
                <div class="modal-body profile-body">
                    <div class="profile-avatar-box">
                        ${window.cutePetRenderer.renderPetSVG(d.pet.type, 'happy', d.equipped)}
                    </div>
                    <div class="profile-name-edit">
                        <input type="text" id="profile-name-input" value="${d.pet.name}" maxlength="14" />
                        <button class="cute-btn btn-sm" id="save-pet-name-btn">Save Name</button>
                    </div>
                    <div class="profile-stats-card">
                        <div><b>Animal Type:</b> ${d.pet.type.toUpperCase()}</div>
                        <div><b>Level:</b> ${d.economy.level} (${d.economy.xp}/${d.economy.xpToNext} XP)</div>
                        <div><b>Total Coins:</b> 🪙 ${d.economy.coins}</div>
                    </div>

                    <h4>🏆 Achievements & Badges</h4>
                    <div class="achievements-list">
                        ${Object.values(d.achievements).map(ach => `
                            <div class="ach-item ${ach.done ? 'done' : 'locked'}">
                                <span class="ach-icon">${ach.done ? '🌟' : '🔒'}</span>
                                <div class="ach-info">
                                    <div class="ach-title">${ach.title}</div>
                                    <div class="ach-desc">${ach.desc}</div>
                                </div>
                                <span class="ach-reward">+${ach.reward}🪙</span>
                            </div>
                        `).join('')}
                    </div>

                    <button class="cute-btn btn-secondary mt-12" id="switch-pet-btn">Change Pet Character</button>
                </div>
            </div>
        `;

        modal.classList.add('active');

        document.getElementById('save-pet-name-btn')?.addEventListener('click', () => {
            const input = document.getElementById('profile-name-input');
            if (input && input.value.trim()) {
                window.gameState.data.pet.name = input.value.trim();
                window.gameState.saveState();
                this.updateHud();
                this.showToast('Pet name saved! 💖');
                window.cuteAudio.playPop();
            }
        });

        document.getElementById('switch-pet-btn')?.addEventListener('click', () => {
            modal.classList.remove('active');
            this.showScreen('pet-select-screen');
            this.renderPetSelectionCards();
        });
    }

    openSettingsModal() {
        window.cuteAudio.playClick();
        const modal = document.getElementById('settings-modal');
        if (!modal) return;

        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3>⚙️ Game Settings</h3>
                    <button class="modal-close" onclick="document.getElementById('settings-modal').classList.remove('active')">✖</button>
                </div>
                <div class="modal-body settings-body">
                    <div class="settings-row">
                        <span>🎵 Cheerful Background Music</span>
                        <button class="cute-btn btn-sm" id="toggle-bgm-setting">${window.cuteAudio.bgmMuted ? 'OFF' : 'ON'}</button>
                    </div>
                    <div class="settings-row">
                        <span>🔊 Cute Sound Effects (SFX)</span>
                        <button class="cute-btn btn-sm" id="toggle-sfx-setting">${window.cuteAudio.sfxMuted ? 'OFF' : 'ON'}</button>
                    </div>
                    <div class="settings-row">
                        <span>🎁 Daily Login Rewards</span>
                        <button class="cute-btn btn-sm btn-primary" id="open-daily-from-settings">Claim</button>
                    </div>

                    <hr class="modal-divider"/>

                    <div class="about-app-card">
                        <h4>My Cute Pet: Happy World</h4>
                        <p>Aesthetic kawaii virtual pet mobile simulation game.</p>
                        <p class="app-version">Version 1.0.0 • Offline Ready</p>
                    </div>

                    <button class="cute-btn btn-danger" id="reset-data-btn">Reset All Game Data</button>
                </div>
            </div>
        `;

        modal.classList.add('active');

        document.getElementById('toggle-bgm-setting')?.addEventListener('click', (e) => {
            const on = window.cuteAudio.toggleBGM();
            e.target.textContent = on ? 'ON' : 'OFF';
        });

        document.getElementById('toggle-sfx-setting')?.addEventListener('click', (e) => {
            const on = window.cuteAudio.toggleSFX();
            e.target.textContent = on ? 'ON' : 'OFF';
        });

        document.getElementById('open-daily-from-settings')?.addEventListener('click', () => {
            modal.classList.remove('active');
            this.openDailyModal();
        });

        document.getElementById('reset-data-btn')?.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all game data? All coins, levels and items will be reset!')) {
                window.gameState.resetAllData();
            }
        });
    }

    openDailyModal() {
        window.cuteAudio.playClick();
        const modal = document.getElementById('daily-modal');
        if (!modal) return;

        const streak = window.gameState.data.dailyReward.streak || 0;
        const rewards = [
            { day: 1, icon: '🪙', text: '50 Coins' },
            { day: 2, icon: '🧁', text: '80 Coins + Cupcake' },
            { day: 3, icon: '🪙', text: '100 Coins' },
            { day: 4, icon: '🧋', text: '150 Coins + Boba' },
            { day: 5, icon: '🪙', text: '200 Coins' },
            { day: 6, icon: '🍦', text: '250 Coins + Ice Cream' },
            { day: 7, icon: '👑', text: '500 Coins + Crown!' }
        ];

        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-header">
                    <h3>📅 7-Day Login Calendar</h3>
                    <button class="modal-close" onclick="document.getElementById('daily-modal').classList.remove('active')">✖</button>
                </div>
                <div class="modal-body daily-body">
                    <p class="daily-streak-badge">Current Streak: <b>${streak} Days</b> 🔥</p>
                    <div class="daily-calendar-grid">
                        ${rewards.map(r => `
                            <div class="daily-day-card ${streak >= r.day ? 'claimed' : (streak + 1 === r.day ? 'ready' : 'locked')}">
                                <div class="day-num">Day ${r.day}</div>
                                <div class="day-icon">${r.icon}</div>
                                <div class="day-text">${r.text}</div>
                                <div class="day-status">${streak >= r.day ? '✅ CLAIMED' : (streak + 1 === r.day ? 'CLAIM' : 'LOCKED')}</div>
                            </div>
                        `).join('')}
                    </div>
                    <button class="cute-btn btn-primary" id="claim-daily-btn">CLAIM DAILY GIFT</button>
                </div>
            </div>
        `;

        modal.classList.add('active');

        document.getElementById('claim-daily-btn')?.addEventListener('click', () => {
            const res = window.gameState.claimDailyReward();
            if (res.success) {
                window.cuteAudio.playLevelUp();
                this.showToast(`Claimed Day ${res.streak} Gift: ${res.reward.desc}! 🎉`);
                this.updateHud();
                this.openDailyModal();
            } else {
                window.cuteAudio.playClick();
                this.showToast(res.message);
            }
        });
    }

    checkDailyRewardPrompt() {
        const todayStr = new Date().toDateString();
        if (window.gameState.data.dailyReward.lastClaimDate !== todayStr) {
            this.openDailyModal();
        }
    }

    showLevelUpModal(newLevel, bonusCoins) {
        window.cuteAudio.playLevelUp();
        const modal = document.getElementById('levelup-modal');
        if (!modal) return;

        document.getElementById('levelup-number').textContent = `Level ${newLevel}!`;
        document.getElementById('levelup-bonus').textContent = `Bonus: +${bonusCoins} Shiny Coins 🪙`;
        modal.classList.add('active');

        const okBtn = document.getElementById('levelup-ok-btn');
        if (okBtn) {
            okBtn.onclick = () => {
                modal.classList.remove('active');
            };
        }
    }

    showToast(message) {
        let toast = document.querySelector('.cute-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'cute-toast';
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.classList.add('show');

        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2600);
    }
}

window.appUI = new AppUI();
