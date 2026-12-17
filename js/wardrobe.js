/**
 * Dress Up & Wardrobe Management
 * Real-time equipping of Hats, Bows, Glasses, and Outfits with live previews.
 */
class WardrobeSystem {
    constructor() {
        this.items = {
            hats: [
                { id: 'hat_party', name: 'Party Cone', icon: '🎉', price: 100, desc: 'Festive birthday party cone!' },
                { id: 'hat_wizard', name: 'Magic Wizard', icon: '🧙', price: 160, desc: 'Cast kawaii magical spells!' },
                { id: 'hat_flower', name: 'Sakura Crown', icon: '🌸', price: 120, desc: 'Fresh blossom flower crown' },
                { id: 'hat_frog', name: 'Froggy Cap', icon: '🐸', price: 140, desc: 'Adorable green frog bucket hat' },
                { id: 'hat_beret', name: 'Artist Beret', icon: '🎨', price: 130, desc: 'Chic Parisian artist beret' },
                { id: 'hat_chef', name: 'Master Chef', icon: '👨‍🍳', price: 150, desc: 'Ready to bake cute treats!' },
                { id: 'hat_crown', name: 'Royal Crown', icon: '👑', price: 300, desc: 'Golden crown with sparkling gems!' }
            ],
            bows: [
                { id: 'bow_pink', name: 'Pink Ribbon', icon: '🎀', price: 0, desc: 'Soft pastel pink ribbon' },
                { id: 'bow_red', name: 'Red Polka Bow', icon: '🔴', price: 80, desc: 'Classic polka dot ribbon' },
                { id: 'collar_bell', name: 'Golden Bell', icon: '🔔', price: 0, desc: 'Chimes when pet jumps' },
                { id: 'collar_star', name: 'Star Collar', icon: '⭐', price: 90, desc: 'Shining lucky star medal' },
                { id: 'bow_blue', name: 'Sailor Blue Bow', icon: '💙', price: 85, desc: 'Cute sky blue ribbon' }
            ],
            glasses: [
                { id: 'glasses_heart', name: 'Heart Shades', icon: '💖', price: 110, desc: 'Romantic pink heart glasses' },
                { id: 'glasses_round', name: 'Nerd Scholar', icon: '👓', price: 100, desc: 'Smart golden round spectacles' },
                { id: 'glasses_star', name: 'Star Party', icon: '✨', price: 130, desc: 'Funky star sunglasses' },
                { id: 'glasses_cool', name: 'Cool Boss', icon: '🕶️', price: 120, desc: 'Sleek black shades' }
            ],
            outfits: [
                { id: 'outfit_hoodie', name: 'Pastel Hoodie', icon: '🧥', price: 200, desc: 'Cozy oversized pastel hoodie' },
                { id: 'outfit_sailor', name: 'Sailor Uniform', icon: '⚓', price: 220, desc: 'Classic kawaii school sailor fuku' },
                { id: 'outfit_cape', name: 'Starry Cape', icon: '✨', price: 240, desc: 'Magical cape with star hem' },
                { id: 'outfit_dress', name: 'Berry Dress', icon: '🍓', price: 250, desc: 'Sweet strawberry frilly dress' },
                { id: 'outfit_bee', name: 'Bumblebee Suit', icon: '🐝', price: 260, desc: 'Buzzing honey bee costume' }
            ]
        };
    }

    isOwned(itemId) {
        return window.gameState.data.inventory.wardrobe.includes(itemId);
    }

    isEquipped(category, itemId) {
        return window.gameState.data.equipped[category] === itemId;
    }

    toggleEquip(category, itemId) {
        window.cuteAudio.playClick();
        if (this.isEquipped(category, itemId)) {
            // Unequip
            window.gameState.data.equipped[category] = null;
            window.appUI.showToast(`Unequipped item`);
        } else {
            // Equip
            window.gameState.data.equipped[category] = itemId;
            window.cuteAudio.playSparkle();
            window.appUI.showToast(`Equipped! Looking adorable ✨`);

            const ach = window.gameState.unlockAchievement('fashionista');
            if (ach.unlocked) {
                window.appUI.showToast(`🏆 Achievement Unlocked: ${ach.title}! (+${ach.reward} Coins)`);
            }
        }
        window.gameState.saveState();
        window.appUI.renderPet();
        window.appUI.renderWardrobeDrawer();
    }

    buyAndEquip(category, item) {
        if (window.gameState.data.economy.coins < item.price) {
            window.cuteAudio.playClick();
            window.appUI.showToast(`Need ${item.price} coins! Play mini games to earn more 🪙`);
            return;
        }

        const bought = window.gameState.spendCoins(item.price);
        if (bought) {
            window.cuteAudio.playCoin();
            window.gameState.data.inventory.wardrobe.push(item.id);
            window.gameState.data.equipped[category] = item.id;
            window.gameState.saveState();
            window.appUI.showToast(`Purchased & equipped ${item.name}! 🛍️`);
            window.appUI.renderPet();
            window.appUI.renderWardrobeDrawer();
            window.appUI.updateHud();
        }
    }
}

window.wardrobeSystem = new WardrobeSystem();
