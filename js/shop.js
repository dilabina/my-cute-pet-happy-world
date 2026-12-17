/**
 * Shop System
 * Manages item purchases for Food, Wardrobe, Room Decor, and Toys
 */
class CuteShopSystem {
    constructor() {
        this.activeTab = 'food';
    }

    getShopCatalog() {
        return {
            food: [
                { id: 'milk', name: 'Fresh Milk', icon: '🥛', price: 15, desc: '+20 Hunger, +10 Joy' },
                { id: 'fish', name: 'Tasty Fish', icon: '🐟', price: 25, desc: '+30 Hunger, +15 Joy' },
                { id: 'carrot', name: 'Sweet Carrot', icon: '🥕', price: 15, desc: '+20 Hunger, +10 Joy' },
                { id: 'meat', name: 'Juicy Meat', icon: '🍖', price: 35, desc: '+35 Hunger, +18 Joy' },
                { id: 'cupcake', name: 'Berry Cupcake', icon: '🧁', price: 30, desc: '+25 Hunger, +25 Joy' },
                { id: 'apple', name: 'Crunchy Apple', icon: '🍎', price: 15, desc: '+18 Hunger, +10 Joy' },
                { id: 'boba', name: 'Boba Milk Tea', icon: '🧋', price: 40, desc: '+22 Hunger, +28 Joy' },
                { id: 'icecream', name: 'Rainbow Ice Cream', icon: '🍦', price: 45, desc: '+25 Hunger, +30 Joy' }
            ],
            wardrobe: [
                { id: 'hat_party', category: 'hat', name: 'Party Cone', icon: '🎉', price: 100 },
                { id: 'hat_wizard', category: 'hat', name: 'Magic Wizard', icon: '🧙', price: 160 },
                { id: 'hat_flower', category: 'hat', name: 'Sakura Crown', icon: '🌸', price: 120 },
                { id: 'hat_frog', category: 'hat', name: 'Froggy Cap', icon: '🐸', price: 140 },
                { id: 'hat_beret', category: 'hat', name: 'Artist Beret', icon: '🎨', price: 130 },
                { id: 'hat_chef', category: 'hat', name: 'Master Chef', icon: '👨‍🍳', price: 150 },
                { id: 'hat_crown', category: 'hat', name: 'Royal Crown', icon: '👑', price: 300 },
                { id: 'bow_red', category: 'bow', name: 'Red Polka Bow', icon: '🎀', price: 80 },
                { id: 'collar_star', category: 'bow', name: 'Star Collar', icon: '⭐', price: 90 },
                { id: 'bow_blue', category: 'bow', name: 'Sailor Bow', icon: '💙', price: 85 },
                { id: 'glasses_heart', category: 'glasses', name: 'Heart Shades', icon: '💖', price: 110 },
                { id: 'glasses_round', category: 'glasses', name: 'Scholar Glasses', icon: '👓', price: 100 },
                { id: 'glasses_star', category: 'glasses', name: 'Star Shades', icon: '✨', price: 130 },
                { id: 'glasses_cool', category: 'glasses', name: 'Cool Boss', icon: '🕶️', price: 120 },
                { id: 'outfit_hoodie', category: 'outfit', name: 'Pastel Hoodie', icon: '🧥', price: 200 },
                { id: 'outfit_sailor', category: 'outfit', name: 'Sailor Fuku', icon: '⚓', price: 220 },
                { id: 'outfit_cape', category: 'outfit', name: 'Starry Cape', icon: '✨', price: 240 },
                { id: 'outfit_dress', category: 'outfit', name: 'Berry Dress', icon: '🍓', price: 250 },
                { id: 'outfit_bee', category: 'outfit', name: 'Bumblebee Suit', icon: '🐝', price: 260 }
            ],
            room: [
                { id: 'wall_clouds', category: 'wallpaper', name: 'Stars & Clouds Wall', icon: '☁️', price: 120 },
                { id: 'wall_strawberry', category: 'wallpaper', name: 'Strawberry Wall', icon: '🍓', price: 160 },
                { id: 'wall_lavender', category: 'wallpaper', name: 'Lavender Wall', icon: '💜', price: 140 },
                { id: 'wall_mint', category: 'wallpaper', name: 'Mint Wood Wall', icon: '🌿', price: 150 },
                { id: 'floor_pink', category: 'flooring', name: 'Pink Kawaii Tiles', icon: '🌸', price: 100 },
                { id: 'floor_cloud', category: 'flooring', name: 'Fluffy Cloud Rug', icon: '☁️', price: 150 },
                { id: 'floor_tatami', category: 'flooring', name: 'Cozy Tatami', icon: '🌾', price: 120 },
                { id: 'bed_canopy', category: 'bed', name: 'Royal Canopy Bed', icon: '👑', price: 250 },
                { id: 'bed_cloud', category: 'bed', name: 'Cloud Marshmallow', icon: '☁️', price: 200 },
                { id: 'bed_box', category: 'bed', name: 'Pet Box Hideout', icon: '📦', price: 80 },
                { id: 'sofa_heart', category: 'sofa', name: 'Pink Heart Sofa', icon: '🛋️', price: 180 },
                { id: 'sofa_tower', category: 'sofa', name: 'Activity Tower', icon: '🏰', price: 220 },
                { id: 'toy_duck', category: 'toy', name: 'Rubber Duck Pool', icon: '🦆', price: 110 },
                { id: 'toy_castle', category: 'toy', name: 'Fairy Castle', icon: '🏰', price: 190 }
            ]
        };
    }

    buyItem(tab, item) {
        if (window.gameState.data.economy.coins < item.price) {
            window.cuteAudio.playClick();
            window.appUI.showToast(`Not enough coins! You need ${item.price} 🪙`);
            return;
        }

        const success = window.gameState.spendCoins(item.price);
        if (success) {
            window.cuteAudio.playCoin();
            if (tab === 'food') {
                window.gameState.data.inventory.food[item.id] = (window.gameState.data.inventory.food[item.id] || 0) + 1;
                window.appUI.showToast(`Bought 1x ${item.name}! 😋`);
            } else if (tab === 'wardrobe') {
                if (!window.gameState.data.inventory.wardrobe.includes(item.id)) {
                    window.gameState.data.inventory.wardrobe.push(item.id);
                }
                window.appUI.showToast(`Unlocked ${item.name}! Check your Closet 👗`);
            } else if (tab === 'room') {
                if (!window.gameState.data.inventory.room.includes(item.id)) {
                    window.gameState.data.inventory.room.push(item.id);
                }
                window.appUI.showToast(`Unlocked ${item.name}! Check Room Decor 🏠`);
            }

            window.gameState.saveState();
            window.appUI.updateHud();
            window.appUI.renderShopView();
        }
    }
}

window.cuteShopSystem = new CuteShopSystem();
