/**
 * Room Decoration System
 * Live customization of Wallpapers, Flooring, Beds, Sofas, and Accessories/Plants
 */
class RoomDecorSystem {
    constructor() {
        this.categories = {
            wallpaper: [
                { id: 'wall_pastel', name: 'Pastel Hearts', icon: '💖', price: 0, className: 'theme-wall-pastel' },
                { id: 'wall_clouds', name: 'Stars & Clouds', icon: '☁️', price: 120, className: 'theme-wall-clouds' },
                { id: 'wall_strawberry', name: 'Strawberry Garden', icon: '🍓', price: 160, className: 'theme-wall-strawberry' },
                { id: 'wall_lavender', name: 'Lavender Stripes', icon: '💜', price: 140, className: 'theme-wall-lavender' },
                { id: 'wall_mint', name: 'Mint Wood', icon: '🌿', price: 150, className: 'theme-wall-mint' }
            ],
            flooring: [
                { id: 'floor_wood', name: 'Warm Oak Wood', icon: '🪵', price: 0, className: 'theme-floor-wood' },
                { id: 'floor_pink', name: 'Kawaii Pink Tiles', icon: '🌸', price: 100, className: 'theme-floor-pink' },
                { id: 'floor_cloud', name: 'Fluffy Cloud Rug', icon: '☁️', price: 150, className: 'theme-floor-cloud' },
                { id: 'floor_tatami', name: 'Cozy Tatami', icon: '🌾', price: 120, className: 'theme-floor-tatami' }
            ],
            bed: [
                { id: 'bed_basket', name: 'Wicker Basket', icon: '🧺', price: 0, desc: 'Cozy woven pet basket' },
                { id: 'bed_canopy', name: 'Royal Canopy', icon: '👑', price: 250, desc: 'Princess canopy bed with drapes' },
                { id: 'bed_cloud', name: 'Cloud Marshmallow', icon: '☁️', price: 200, desc: 'Ultra-soft plush cloud bed' },
                { id: 'bed_box', name: 'Cat Hideout Box', icon: '📦', price: 80, desc: 'Every cute pet\'s dream box' }
            ],
            sofa: [
                { id: 'sofa_cushion', name: 'Teddy Cushion', icon: '🧸', price: 0, desc: 'Plush round floor cushion' },
                { id: 'sofa_heart', name: 'Pink Heart Sofa', icon: '🛋️', price: 180, desc: 'Velvet heart shaped sofa' },
                { id: 'sofa_tower', name: 'Activity Tower', icon: '🏰', price: 220, desc: 'Multi-level scratching tower' }
            ],
            toy: [
                { id: 'toy_sunflower', name: 'Happy Sunflower', icon: '🌻', price: 0, desc: 'Potted smiling sunflower' },
                { id: 'toy_duck', name: 'Rubber Duck Pool', icon: '🦆', price: 110, desc: 'Mini tub with cheerful ducks' },
                { id: 'toy_castle', name: 'Fairy Castle', icon: '🏰', price: 190, desc: 'Miniature fairy play castle' }
            ]
        };
    }

    isOwned(itemId) {
        return window.gameState.data.inventory.room.includes(itemId);
    }

    isEquipped(category, itemId) {
        return window.gameState.data.roomDecor[category] === itemId;
    }

    applyDecor(category, itemId) {
        window.cuteAudio.playClick();
        window.gameState.data.roomDecor[category] = itemId;
        window.gameState.saveState();

        const ach = window.gameState.unlockAchievement('room_designer');
        if (ach.unlocked) {
            window.appUI.showToast(`🏆 Achievement Unlocked: ${ach.title}! (+${ach.reward} Coins)`);
            window.cuteAudio.playSparkle();
        }

        window.appUI.updateRoomEnvironment();
        window.appUI.renderRoomDrawer();
        window.appUI.showToast(`Room updated! ✨`);
    }

    buyAndApply(category, item) {
        if (window.gameState.data.economy.coins < item.price) {
            window.cuteAudio.playClick();
            window.appUI.showToast(`Need ${item.price} coins! Play mini games to earn more 🪙`);
            return;
        }

        const bought = window.gameState.spendCoins(item.price);
        if (bought) {
            window.cuteAudio.playCoin();
            window.gameState.data.inventory.room.push(item.id);
            this.applyDecor(category, item.id);
            window.appUI.updateHud();
        }
    }
}

window.roomDecorSystem = new RoomDecorSystem();
