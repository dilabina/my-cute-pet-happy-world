/**
 * Game State & Local Storage Management
 * Handles Pet attributes, Care stats, Inventory, Room, Achievements,
 * Economy (Coins, XP, Levels), and time decay.
 */
class GameState {
    static STORAGE_KEY = 'my_cute_pet_happy_world_data_v1';

    static DEFAULT_STATE = {
        hasStarted: false,
        pet: {
            type: 'cat', // 'cat', 'dog', 'rabbit', 'hamster', 'panda'
            name: 'Mochi',
            birthday: Date.now(),
            expression: 'happy' // 'happy', 'idle', 'eating', 'bathing', 'sleepy', 'sad'
        },
        stats: {
            hunger: 80,
            hygiene: 80,
            happiness: 85,
            energy: 90
        },
        economy: {
            coins: 200,
            level: 1,
            xp: 20,
            xpToNext: 100
        },
        inventory: {
            food: {
                milk: 4,
                fish: 3,
                carrot: 3,
                meat: 2,
                cupcake: 2,
                apple: 3,
                boba: 1,
                icecream: 1
            },
            wardrobe: ['none', 'bow_pink', 'collar_bell'],
            room: ['wall_pastel', 'floor_wood', 'bed_basket', 'sofa_cushion', 'toy_sunflower']
        },
        equipped: {
            hat: null,
            bow: 'bow_pink',
            glasses: null,
            outfit: null
        },
        roomDecor: {
            wallpaper: 'wall_pastel',
            flooring: 'floor_wood',
            bed: 'bed_basket',
            sofa: 'sofa_cushion',
            toy: 'toy_sunflower'
        },
        isSleeping: false,
        sleepStartTime: null,
        lastTimestamp: Date.now(),
        dailyReward: {
            lastClaimDate: null,
            streak: 0
        },
        achievements: {
            first_feed: { id: 'first_feed', title: 'Yummy Meal', desc: 'Feed your pet for the first time', done: false, reward: 50 },
            bubble_bath: { id: 'bubble_bath', title: 'Squeaky Clean', desc: 'Give your pet a bath', done: false, reward: 50 },
            play_time: { id: 'play_time', title: 'Best Friends', desc: 'Play with your pet', done: false, reward: 50 },
            sweet_dreams: { id: 'sweet_dreams', title: 'Sweet Dreams', desc: 'Put pet to sleep', done: false, reward: 50 },
            fashionista: { id: 'fashionista', title: 'Kawaii Stylist', desc: 'Equip an accessory', done: false, reward: 75 },
            room_designer: { id: 'room_designer', title: 'Interior Decorator', desc: 'Change room decoration', done: false, reward: 75 },
            minigame_pro: { id: 'minigame_pro', title: 'Game Champion', desc: 'Score 50+ in any mini game', done: false, reward: 100 },
            level_five: { id: 'level_five', title: 'Growing Up', desc: 'Reach Level 5', done: false, reward: 150 }
        },
        highScores: {
            catch: 0,
            jump: 0,
            cup: 0,
            memory: 0
        }
    };

    constructor() {
        this.data = this.loadState();
        this.applyTimeDecay();
        this.startDecayInterval();
        this.listeners = [];
    }

    loadState() {
        try {
            const raw = localStorage.getItem(GameState.STORAGE_KEY);
            if (!raw) return JSON.parse(JSON.stringify(GameState.DEFAULT_STATE));
            const parsed = JSON.parse(raw);
            // Merge defaults in case new keys were added
            return {
                ...GameState.DEFAULT_STATE,
                ...parsed,
                pet: { ...GameState.DEFAULT_STATE.pet, ...(parsed.pet || {}) },
                stats: { ...GameState.DEFAULT_STATE.stats, ...(parsed.stats || {}) },
                economy: { ...GameState.DEFAULT_STATE.economy, ...(parsed.economy || {}) },
                inventory: {
                    food: { ...GameState.DEFAULT_STATE.inventory.food, ...(parsed.inventory?.food || {}) },
                    wardrobe: parsed.inventory?.wardrobe || GameState.DEFAULT_STATE.inventory.wardrobe,
                    room: parsed.inventory?.room || GameState.DEFAULT_STATE.inventory.room
                },
                equipped: { ...GameState.DEFAULT_STATE.equipped, ...(parsed.equipped || {}) },
                roomDecor: { ...GameState.DEFAULT_STATE.roomDecor, ...(parsed.roomDecor || {}) },
                achievements: { ...GameState.DEFAULT_STATE.achievements, ...(parsed.achievements || {}) },
                highScores: { ...GameState.DEFAULT_STATE.highScores, ...(parsed.highScores || {}) },
                dailyReward: { ...GameState.DEFAULT_STATE.dailyReward, ...(parsed.dailyReward || {}) }
            };
        } catch (e) {
            console.error('Failed to load state:', e);
            return JSON.parse(JSON.stringify(GameState.DEFAULT_STATE));
        }
    }

    saveState() {
        try {
            this.data.lastTimestamp = Date.now();
            localStorage.setItem(GameState.STORAGE_KEY, JSON.stringify(this.data));
            this.notify();
        } catch (e) {
            console.error('Failed to save state:', e);
        }
    }

    resetAllData() {
        localStorage.removeItem(GameState.STORAGE_KEY);
        this.data = JSON.parse(JSON.stringify(GameState.DEFAULT_STATE));
        this.saveState();
        window.location.reload();
    }

    subscribe(fn) {
        this.listeners.push(fn);
    }

    notify() {
        this.listeners.forEach(fn => fn(this.data));
    }

    // Apply gentle decay based on elapsed minutes while away
    applyTimeDecay() {
        const now = Date.now();
        const elapsedSec = Math.min((now - (this.data.lastTimestamp || now)) / 1000, 3600 * 12); // cap at 12 hours
        const elapsedMinutes = elapsedSec / 60;

        if (elapsedMinutes > 0.5) {
            if (this.data.isSleeping) {
                // If sleeping, energy recovers, hunger drops slightly
                this.data.stats.energy = Math.min(100, this.data.stats.energy + Math.floor(elapsedMinutes * 1.5));
                this.data.stats.hunger = Math.max(10, this.data.stats.hunger - Math.floor(elapsedMinutes * 0.2));
            } else {
                // Gentle realistic decay
                this.data.stats.hunger = Math.max(10, this.data.stats.hunger - Math.floor(elapsedMinutes * 0.4));
                this.data.stats.hygiene = Math.max(10, this.data.stats.hygiene - Math.floor(elapsedMinutes * 0.3));
                this.data.stats.happiness = Math.max(15, this.data.stats.happiness - Math.floor(elapsedMinutes * 0.35));
                this.data.stats.energy = Math.max(10, this.data.stats.energy - Math.floor(elapsedMinutes * 0.25));
            }
            this.data.lastTimestamp = now;
            this.saveState();
        }
    }

    startDecayInterval() {
        // Runs every 30 seconds during active gameplay
        setInterval(() => {
            if (!this.data.hasStarted) return;
            if (this.data.isSleeping) {
                if (this.data.stats.energy < 100) {
                    this.data.stats.energy = Math.min(100, this.data.stats.energy + 2);
                }
            } else {
                this.data.stats.hunger = Math.max(0, this.data.stats.hunger - 0.2);
                this.data.stats.hygiene = Math.max(0, this.data.stats.hygiene - 0.15);
                this.data.stats.happiness = Math.max(0, this.data.stats.happiness - 0.2);
                this.data.stats.energy = Math.max(0, this.data.stats.energy - 0.1);
            }
            this.saveState();
        }, 30000);
    }

    // Modify stat with boundaries
    modifyStat(statName, delta) {
        if (this.data.stats[statName] !== undefined) {
            const oldVal = this.data.stats[statName];
            this.data.stats[statName] = Math.max(0, Math.min(100, Math.round(oldVal + delta)));
            this.saveState();
            return this.data.stats[statName] - oldVal;
        }
        return 0;
    }

    // Add XP and check Level Up
    addXP(amount) {
        this.data.economy.xp += amount;
        let leveledUp = false;
        let newLevel = this.data.economy.level;

        while (this.data.economy.xp >= this.data.economy.xpToNext) {
            this.data.economy.xp -= this.data.economy.xpToNext;
            this.data.economy.level += 1;
            this.data.economy.xpToNext = Math.round(this.data.economy.xpToNext * 1.35);
            newLevel = this.data.economy.level;
            leveledUp = true;

            // Level up reward!
            const bonusCoins = newLevel * 50;
            this.data.economy.coins += bonusCoins;

            if (newLevel >= 5) {
                this.unlockAchievement('level_five');
            }
        }

        this.saveState();
        return { leveledUp, newLevel, bonusCoins: leveledUp ? newLevel * 50 : 0 };
    }

    addCoins(amount) {
        this.data.economy.coins += amount;
        this.saveState();
    }

    spendCoins(amount) {
        if (this.data.economy.coins >= amount) {
            this.data.economy.coins -= amount;
            this.saveState();
            return true;
        }
        return false;
    }

    unlockAchievement(id) {
        if (this.data.achievements[id] && !this.data.achievements[id].done) {
            this.data.achievements[id].done = true;
            const reward = this.data.achievements[id].reward;
            this.addCoins(reward);
            this.saveState();
            return { unlocked: true, title: this.data.achievements[id].title, reward };
        }
        return { unlocked: false };
    }

    claimDailyReward() {
        const todayStr = new Date().toDateString();
        if (this.data.dailyReward.lastClaimDate === todayStr) {
            return { success: false, message: 'Already claimed today!' };
        }

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toDateString();

        let streak = this.data.dailyReward.streak;
        if (this.data.dailyReward.lastClaimDate === yesterdayStr) {
            streak = (streak % 7) + 1;
        } else {
            streak = 1;
        }

        const rewards = [
            { coins: 50, desc: '50 Coins' },
            { coins: 80, food: 'cupcake', desc: '80 Coins + Cupcake' },
            { coins: 100, desc: '100 Coins' },
            { coins: 150, food: 'boba', desc: '150 Coins + Boba Tea' },
            { coins: 200, desc: '200 Coins' },
            { coins: 250, food: 'icecream', desc: '250 Coins + Ice Cream' },
            { coins: 500, accessory: 'hat_crown', desc: '500 Coins + Royal Crown Hat!' }
        ];

        const dayReward = rewards[streak - 1];
        this.addCoins(dayReward.coins);
        if (dayReward.food) {
            this.data.inventory.food[dayReward.food] = (this.data.inventory.food[dayReward.food] || 0) + 1;
        }
        if (dayReward.accessory && !this.data.inventory.wardrobe.includes(dayReward.accessory)) {
            this.data.inventory.wardrobe.push(dayReward.accessory);
        }

        this.data.dailyReward.lastClaimDate = todayStr;
        this.data.dailyReward.streak = streak;
        this.saveState();

        return {
            success: true,
            streak,
            reward: dayReward
        };
    }
}

window.gameState = new GameState();
