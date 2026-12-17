/**
 * SVG Pet Renderer & Animator
 * Renders Kawaii vector illustrations for Cat, Dog, Rabbit, Hamster, and Panda
 * with dynamic expressions, animations, and real-time accessory layering.
 */
class CutePetRenderer {
    constructor() {
        this.blinkInterval = null;
        this.isBlinking = false;
        this.initBlinkTimer();
    }

    initBlinkTimer() {
        setInterval(() => {
            this.isBlinking = true;
            const petSvg = document.getElementById('pet-svg-element');
            if (petSvg) {
                const eyes = petSvg.querySelectorAll('.pet-eye-normal');
                const blinkEyes = petSvg.querySelectorAll('.pet-eye-blink');
                eyes.forEach(e => e.style.display = 'none');
                blinkEyes.forEach(e => e.style.display = 'block');
                
                setTimeout(() => {
                    this.isBlinking = false;
                    eyes.forEach(e => e.style.display = 'block');
                    blinkEyes.forEach(e => e.style.display = 'none');
                }, 150);
            }
        }, 4000);
    }

    renderPetSVG(type, expression = 'happy', equipped = {}) {
        let petSvgBody = '';
        switch (type) {
            case 'dog':
                petSvgBody = this.getDogSvg(expression);
                break;
            case 'rabbit':
                petSvgBody = this.getRabbitSvg(expression);
                break;
            case 'hamster':
                petSvgBody = this.getHamsterSvg(expression);
                break;
            case 'panda':
                petSvgBody = this.getPandaSvg(expression);
                break;
            case 'cat':
            default:
                petSvgBody = this.getCatSvg(expression);
                break;
        }

        const accessoriesSvg = this.getAccessoriesSvg(equipped, type);

        return `
        <svg id="pet-svg-element" class="pet-svg ${expression}" viewBox="0 0 260 260" width="100%" height="100%">
            <defs>
                <filter id="soft-shadow" x="-10%" y="-10%" width="130%" height="130%">
                    <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#a48cb3" flood-opacity="0.25"/>
                </filter>
                <linearGradient id="pinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#FFD6E0" />
                    <stop offset="100%" stop-color="#FFB7B2" />
                </linearGradient>
                <linearGradient id="goldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#FFE89E" />
                    <stop offset="100%" stop-color="#FFC83B" />
                </linearGradient>
            </defs>
            
            <!-- Ground shadow -->
            <ellipse cx="130" cy="235" rx="72" ry="14" fill="rgba(195, 175, 210, 0.35)" />
            
            <!-- Main Pet Anatomy Group -->
            <g class="pet-character-group" filter="url(#soft-shadow)">
                ${petSvgBody}
            </g>

            <!-- Dynamic Accessory Layers -->
            <g class="pet-accessories-group">
                ${accessoriesSvg}
            </g>
        </svg>`;
    }

    // --- CAT ---
    getCatSvg(expression) {
        return `
        <!-- Tail -->
        <path class="pet-tail cat-tail" d="M185 195 Q230 180 215 140 Q205 130 195 145 Q210 170 175 185 Z" fill="#FCEADE" stroke="#E5B299" stroke-width="3" stroke-linecap="round"/>
        
        <!-- Body -->
        <ellipse cx="130" cy="180" rx="60" ry="48" fill="#FFF2EB" stroke="#E5B299" stroke-width="3.5" />
        <ellipse cx="130" cy="185" rx="36" ry="30" fill="#FFFFFF" />

        <!-- Paws -->
        <ellipse cx="100" cy="224" rx="14" ry="10" fill="#FFFFFF" stroke="#E5B299" stroke-width="3" />
        <ellipse cx="160" cy="224" rx="14" ry="10" fill="#FFFFFF" stroke="#E5B299" stroke-width="3" />
        
        <!-- Ears -->
        <polygon class="cat-ear-left" points="75,95 85,38 120,72" fill="#FFF2EB" stroke="#E5B299" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="82,88 90,52 112,74" fill="#FFB7B2" />
        
        <polygon class="cat-ear-right" points="185,95 175,38 140,72" fill="#FFF2EB" stroke="#E5B299" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="178,88 170,52 148,74" fill="#FFB7B2" />

        <!-- Head -->
        <ellipse class="pet-head" cx="130" cy="115" rx="66" ry="54" fill="#FFF2EB" stroke="#E5B299" stroke-width="3.5" />
        
        <!-- Calico spots -->
        <path d="M78 80 Q95 75 90 98 Q72 105 78 80 Z" fill="#E5B299" opacity="0.6"/>
        <path d="M178 80 Q165 72 168 98 Q185 102 178 80 Z" fill="#8E8D8A" opacity="0.3"/>

        <!-- Whiskers -->
        <line x1="60" y1="118" x2="90" y2="120" stroke="#E5B299" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="58" y1="128" x2="88" y2="127" stroke="#E5B299" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="200" y1="118" x2="170" y2="120" stroke="#E5B299" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="202" y1="128" x2="172" y2="127" stroke="#E5B299" stroke-width="2.5" stroke-linecap="round"/>

        <!-- Face / Expression -->
        ${this.getFaceSvg(expression, '#5D4037')}
        `;
    }

    // --- DOG ---
    getDogSvg(expression) {
        return `
        <!-- Wagging Tail -->
        <path class="pet-tail dog-tail" d="M185 185 Q225 170 215 135 Q200 135 195 155 Q205 175 175 180 Z" fill="#F6C28B" stroke="#D99B5B" stroke-width="3.5" stroke-linecap="round"/>
        
        <!-- Body -->
        <ellipse cx="130" cy="180" rx="60" ry="48" fill="#FEE3B4" stroke="#D99B5B" stroke-width="3.5" />
        <ellipse cx="130" cy="185" rx="38" ry="30" fill="#FFF9E6" />

        <!-- Paws -->
        <ellipse cx="100" cy="224" rx="14" ry="10" fill="#FFF9E6" stroke="#D99B5B" stroke-width="3" />
        <ellipse cx="160" cy="224" rx="14" ry="10" fill="#FFF9E6" stroke="#D99B5B" stroke-width="3" />

        <!-- Floppy Ears (Behind/Over Head) -->
        <path class="dog-ear-left" d="M72 82 C45 95 40 145 68 150 C80 152 82 125 80 95 Z" fill="#D99B5B" stroke="#B87B40" stroke-width="3" />
        <path class="dog-ear-right" d="M188 82 C215 95 220 145 192 150 C180 152 178 125 180 95 Z" fill="#D99B5B" stroke="#B87B40" stroke-width="3" />

        <!-- Head -->
        <ellipse class="pet-head" cx="130" cy="115" rx="65" ry="54" fill="#FEE3B4" stroke="#D99B5B" stroke-width="3.5" />
        
        <!-- Cute eye patch -->
        <ellipse cx="105" cy="110" rx="20" ry="24" fill="#F6C28B" opacity="0.6"/>

        <!-- Face / Expression -->
        ${this.getFaceSvg(expression, '#4A3525', 'dog')}
        `;
    }

    // --- RABBIT ---
    getRabbitSvg(expression) {
        return `
        <!-- Fluffy Round Tail -->
        <ellipse class="pet-tail rabbit-tail" cx="192" cy="190" rx="16" ry="16" fill="#FFFFFF" stroke="#E5C3D1" stroke-width="3" />
        
        <!-- Long Bunny Ears -->
        <g class="bunny-ears">
            <path class="bunny-ear-left" d="M92 90 C75 25 90 8 108 12 C120 18 115 50 106 90 Z" fill="#FFFFFF" stroke="#E5C3D1" stroke-width="3.5" />
            <path d="M96 75 C85 35 95 20 105 22 C112 26 108 48 103 75 Z" fill="#FFB7B2" />
            
            <path class="bunny-ear-right" d="M168 90 C185 25 170 8 152 12 C140 18 145 50 154 90 Z" fill="#FFFFFF" stroke="#E5C3D1" stroke-width="3.5" />
            <path d="M164 75 C175 35 165 20 155 22 C148 26 152 48 157 75 Z" fill="#FFB7B2" />
        </g>

        <!-- Body -->
        <ellipse cx="130" cy="180" rx="58" ry="48" fill="#FFFFFF" stroke="#E5C3D1" stroke-width="3.5" />
        <ellipse cx="130" cy="184" rx="34" ry="28" fill="#FFF2F6" />

        <!-- Paws -->
        <ellipse cx="102" cy="224" rx="13" ry="10" fill="#FFFFFF" stroke="#E5C3D1" stroke-width="3" />
        <ellipse cx="158" cy="224" rx="13" ry="10" fill="#FFFFFF" stroke="#E5C3D1" stroke-width="3" />

        <!-- Head -->
        <ellipse class="pet-head" cx="130" cy="118" rx="64" ry="52" fill="#FFFFFF" stroke="#E5C3D1" stroke-width="3.5" />

        <!-- Face / Expression -->
        ${this.getFaceSvg(expression, '#5C434C', 'rabbit')}
        `;
    }

    // --- HAMSTER ---
    getHamsterSvg(expression) {
        return `
        <!-- Tiny Tail -->
        <ellipse class="pet-tail" cx="188" cy="195" rx="8" ry="6" fill="#FFC898" stroke="#D49A6A" stroke-width="2.5" />
        
        <!-- Round Ears -->
        <circle cx="85" cy="80" r="18" fill="#FFD2A6" stroke="#D49A6A" stroke-width="3" />
        <circle cx="85" cy="80" r="11" fill="#FFB7B2" />
        <circle cx="175" cy="80" r="18" fill="#FFD2A6" stroke="#D49A6A" stroke-width="3" />
        <circle cx="175" cy="80" r="11" fill="#FFB7B2" />

        <!-- Chubby Body -->
        <ellipse cx="130" cy="170" rx="68" ry="58" fill="#FFE2C7" stroke="#D49A6A" stroke-width="3.5" />
        <ellipse cx="130" cy="175" rx="44" ry="42" fill="#FFFFFF" />

        <!-- Chubby Cheeks -->
        <ellipse cx="80" cy="138" rx="22" ry="20" fill="#FFE2C7" stroke="#D49A6A" stroke-width="3" />
        <ellipse cx="180" cy="138" rx="22" ry="20" fill="#FFE2C7" stroke="#D49A6A" stroke-width="3" />

        <!-- Head -->
        <ellipse class="pet-head" cx="130" cy="116" rx="60" ry="50" fill="#FFE2C7" stroke="#D49A6A" stroke-width="3.5" />

        <!-- Tiny Paws holding a sunflower seed! -->
        <ellipse cx="112" cy="178" rx="10" ry="8" fill="#FFFFFF" stroke="#D49A6A" stroke-width="2.5" />
        <ellipse cx="148" cy="178" rx="10" ry="8" fill="#FFFFFF" stroke="#D49A6A" stroke-width="2.5" />
        <!-- Little Feet -->
        <ellipse cx="98" cy="226" rx="13" ry="8" fill="#FFFFFF" stroke="#D49A6A" stroke-width="3" />
        <ellipse cx="162" cy="226" rx="13" ry="8" fill="#FFFFFF" stroke="#D49A6A" stroke-width="3" />

        <!-- Face / Expression -->
        ${this.getFaceSvg(expression, '#503828', 'hamster')}
        `;
    }

    // --- PANDA ---
    getPandaSvg(expression) {
        return `
        <!-- Round Black Ears -->
        <circle cx="80" cy="74" r="22" fill="#36393F" stroke="#232529" stroke-width="3" />
        <circle cx="180" cy="74" r="22" fill="#36393F" stroke="#232529" stroke-width="3" />

        <!-- Body -->
        <ellipse cx="130" cy="180" rx="62" ry="50" fill="#FFFFFF" stroke="#36393F" stroke-width="3.5" />
        <!-- Black shoulder band & arms -->
        <path d="M72 165 Q130 190 188 165 C200 200 185 220 170 220 Q130 200 90 220 C75 220 60 200 72 165 Z" fill="#36393F" />

        <!-- White Tummy -->
        <ellipse cx="130" cy="188" rx="34" ry="24" fill="#FFFFFF" />

        <!-- Paws -->
        <ellipse cx="96" cy="224" rx="14" ry="10" fill="#36393F" stroke="#232529" stroke-width="2.5" />
        <ellipse cx="164" cy="224" rx="14" ry="10" fill="#36393F" stroke="#232529" stroke-width="2.5" />

        <!-- Head -->
        <ellipse class="pet-head" cx="130" cy="116" rx="66" ry="54" fill="#FFFFFF" stroke="#36393F" stroke-width="3.5" />
        
        <!-- Big Cute Panda Eye Patches -->
        <ellipse cx="102" cy="116" rx="18" ry="21" fill="#36393F" transform="rotate(-15 102 116)" />
        <ellipse cx="158" cy="116" rx="18" ry="21" fill="#36393F" transform="rotate(15 158 116)" />

        <!-- Face / Expression -->
        ${this.getFaceSvg(expression, '#FFFFFF', 'panda')}
        `;
    }

    // --- Dynamic Facial Expressions ---
    getFaceSvg(expression, eyeColor = '#4A3525', animal = 'cat') {
        const isPanda = animal === 'panda';
        const pupilColor = isPanda ? '#FFFFFF' : eyeColor;
        const noseColor = isPanda ? '#232529' : (animal === 'dog' ? '#3B291A' : '#FF8FA3');

        // Blush cheeks
        const blushSvg = `
            <ellipse cx="88" cy="128" rx="10" ry="6" fill="#FF8FA3" opacity="0.65" />
            <ellipse cx="172" cy="128" rx="10" ry="6" fill="#FF8FA3" opacity="0.65" />
        `;

        // Nose
        let noseSvg = `<path d="M126 122 Q130 119 134 122 Q130 128 126 122 Z" fill="${noseColor}" />`;
        if (animal === 'dog') {
            noseSvg = `<ellipse cx="130" cy="122" rx="7" ry="5" fill="${noseColor}" />`;
        } else if (animal === 'panda') {
            noseSvg = `<ellipse cx="130" cy="124" rx="8" ry="5" fill="#232529" />`;
        }

        // Eyes based on expression
        let eyesSvg = '';
        let mouthSvg = '';

        switch (expression) {
            case 'happy':
                // Cute happy curved arc eyes ^ ^
                eyesSvg = `
                <g class="pet-eyes-happy">
                    <path d="M96 114 Q106 102 116 114" fill="none" stroke="${pupilColor}" stroke-width="4.5" stroke-linecap="round"/>
                    <path d="M144 114 Q154 102 164 114" fill="none" stroke="${pupilColor}" stroke-width="4.5" stroke-linecap="round"/>
                </g>`;
                mouthSvg = `
                <path d="M123 125 Q130 132 137 125" fill="none" stroke="#5D4037" stroke-width="3" stroke-linecap="round"/>
                <path d="M127 128 Q130 137 133 128" fill="#FF8FA3" />
                `;
                break;

            case 'eating':
                eyesSvg = `
                <g class="pet-eyes-eating">
                    <path d="M96 114 Q106 106 116 114" fill="none" stroke="${pupilColor}" stroke-width="4" stroke-linecap="round"/>
                    <path d="M144 114 Q154 106 164 114" fill="none" stroke="${pupilColor}" stroke-width="4" stroke-linecap="round"/>
                </g>`;
                // Cute chewing mouth
                mouthSvg = `
                <ellipse class="pet-chew-mouth" cx="130" cy="130" rx="7" ry="6" fill="#FF8FA3" stroke="#5D4037" stroke-width="2.5" />
                <!-- Crumbs -->
                <circle cx="118" cy="138" r="2.5" fill="#F4A261" />
                <circle cx="142" cy="136" r="2" fill="#E76F51" />
                `;
                break;

            case 'bathing':
                // Happy sparkling eyes
                eyesSvg = `
                <g class="pet-eyes-bath">
                    <path d="M96 114 Q106 102 116 114" fill="none" stroke="${pupilColor}" stroke-width="4.5" stroke-linecap="round"/>
                    <path d="M144 114 Q154 102 164 114" fill="none" stroke="${pupilColor}" stroke-width="4.5" stroke-linecap="round"/>
                </g>`;
                mouthSvg = `<path d="M124 125 Q130 133 136 125" fill="none" stroke="#5D4037" stroke-width="3" stroke-linecap="round"/>`;
                break;

            case 'sleepy':
                // Closed sleeping eyes
                eyesSvg = `
                <g class="pet-eyes-sleep">
                    <path d="M96 116 Q106 122 116 116" fill="none" stroke="${pupilColor}" stroke-width="3.5" stroke-linecap="round"/>
                    <path d="M144 116 Q154 122 164 116" fill="none" stroke="${pupilColor}" stroke-width="3.5" stroke-linecap="round"/>
                </g>`;
                mouthSvg = `<path d="M126 126 Q130 128 134 126" fill="none" stroke="#5D4037" stroke-width="2.5" stroke-linecap="round"/>`;
                break;

            case 'sad':
                // Sad puppy eyes and frown
                eyesSvg = `
                <g class="pet-eyes-sad">
                    <ellipse cx="106" cy="116" rx="9" ry="11" fill="${pupilColor}" />
                    <circle cx="104" cy="112" r="4" fill="#FFFFFF" />
                    <ellipse cx="154" cy="116" rx="9" ry="11" fill="${pupilColor}" />
                    <circle cx="152" cy="112" r="4" fill="#FFFFFF" />
                    <!-- Tear drops -->
                    <circle cx="98" cy="128" r="3" fill="#64B5F6" />
                </g>`;
                mouthSvg = `<path d="M124 130 Q130 124 136 130" fill="none" stroke="#5D4037" stroke-width="3" stroke-linecap="round"/>`;
                break;

            case 'idle':
            default:
                // Big sparkling kawaii eyes with blink support
                eyesSvg = `
                <g class="pet-eye-normal">
                    <ellipse cx="106" cy="114" rx="10" ry="13" fill="${pupilColor}" />
                    <circle cx="103" cy="109" r="4.5" fill="#FFFFFF" />
                    <circle cx="110" cy="119" r="2.2" fill="#FFFFFF" />

                    <ellipse cx="154" cy="114" rx="10" ry="13" fill="${pupilColor}" />
                    <circle cx="151" cy="109" r="4.5" fill="#FFFFFF" />
                    <circle cx="158" cy="119" r="2.2" fill="#FFFFFF" />
                </g>
                <g class="pet-eye-blink" style="display:none;">
                    <path d="M96 116 Q106 122 116 116" fill="none" stroke="${pupilColor}" stroke-width="3.5" stroke-linecap="round"/>
                    <path d="M144 116 Q154 122 164 116" fill="none" stroke="${pupilColor}" stroke-width="3.5" stroke-linecap="round"/>
                </g>`;
                mouthSvg = `
                <path d="M123 125 Q127 129 130 126 Q133 129 137 125" fill="none" stroke="#5D4037" stroke-width="2.6" stroke-linecap="round"/>
                `;
                break;
        }

        return `
            ${blushSvg}
            ${eyesSvg}
            ${noseSvg}
            ${mouthSvg}
        `;
    }

    // --- Dynamic Accessory Rendering ---
    getAccessoriesSvg(equipped = {}, petType = 'cat') {
        let accSvg = '';

        // Outfits (Drawn over chest/body)
        if (equipped.outfit) {
            accSvg += this.getOutfitSvg(equipped.outfit);
        }

        // Ribbons / Collars (Drawn at neck line cx=130 cy=155)
        if (equipped.bow) {
            accSvg += this.getBowSvg(equipped.bow);
        }

        // Glasses (Drawn across eyes cx=130 cy=114)
        if (equipped.glasses) {
            accSvg += this.getGlassesSvg(equipped.glasses);
        }

        // Hats (Drawn atop head cx=130 cy=65)
        if (equipped.hat) {
            accSvg += this.getHatSvg(equipped.hat, petType);
        }

        return accSvg;
    }

    getHatSvg(hatId, petType) {
        // Adjust hat Y position slightly for bunny / bear
        let topY = 68;
        if (petType === 'rabbit') topY = 74;
        if (petType === 'hamster') topY = 70;

        switch (hatId) {
            case 'hat_party':
                return `
                <g class="acc-hat" transform="translate(130, ${topY})">
                    <polygon points="0,-45 -22,0 22,0" fill="#FF8FA3" stroke="#E26D82" stroke-width="2" />
                    <!-- Stripes -->
                    <path d="M-10,-22 L10,-22" stroke="#FFD166" stroke-width="4" />
                    <path d="M-16,-8 L16,-8" stroke="#48CAE4" stroke-width="4" />
                    <!-- Pom pom -->
                    <circle cx="0" cy="-48" r="7" fill="#FFE89E" />
                </g>`;

            case 'hat_wizard':
                return `
                <g class="acc-hat" transform="translate(130, ${topY})">
                    <ellipse cx="0" cy="4" rx="38" ry="10" fill="#6A4C93" stroke="#4B3369" stroke-width="2"/>
                    <path d="M-22,2 Q-5,-50 20,-55 Q10,-35 22,2 Z" fill="#7B2CBF" stroke="#4B3369" stroke-width="2"/>
                    <!-- Star -->
                    <polygon points="5,-35 7,-30 12,-30 8,-27 10,-22 5,-25 0,-22 2,-27 -2,-30 3,-30" fill="#FFD166" />
                </g>`;

            case 'hat_flower':
                return `
                <g class="acc-hat" transform="translate(130, ${topY + 2})">
                    <path d="M-36,-4 Q0,-10 36,-4" fill="none" stroke="#70C1B3" stroke-width="4" stroke-linecap="round"/>
                    <circle cx="-25" cy="-6" r="8" fill="#FFB7B2" />
                    <circle cx="-25" cy="-6" r="3" fill="#FFEAA7" />
                    <circle cx="0" cy="-10" r="10" fill="#FFF275" />
                    <circle cx="0" cy="-10" r="4" fill="#FF9F1C" />
                    <circle cx="25" cy="-6" r="8" fill="#B5EAD7" />
                    <circle cx="25" cy="-6" r="3" fill="#FFF" />
                </g>`;

            case 'hat_frog':
                return `
                <g class="acc-hat" transform="translate(130, ${topY})">
                    <!-- Frog bucket cap -->
                    <path d="M-34,2 C-32,-28 32,-28 34,2 Z" fill="#88D49E" stroke="#5E9A6F" stroke-width="2.5"/>
                    <ellipse cx="0" cy="2" rx="36" ry="7" fill="#A8E6CF" />
                    <!-- Frog eyes -->
                    <circle cx="-18" cy="-24" r="9" fill="#88D49E" stroke="#5E9A6F" stroke-width="2"/>
                    <circle cx="-18" cy="-24" r="5" fill="#FFFFFF" />
                    <circle cx="-18" cy="-24" r="2.5" fill="#2D3142" />
                    <circle cx="18" cy="-24" r="9" fill="#88D49E" stroke="#5E9A6F" stroke-width="2"/>
                    <circle cx="18" cy="-24" r="5" fill="#FFFFFF" />
                    <circle cx="18" cy="-24" r="2.5" fill="#2D3142" />
                </g>`;

            case 'hat_crown':
                return `
                <g class="acc-hat" transform="translate(130, ${topY})">
                    <polygon points="-28,0 -34,-26 -16,-14 0,-32 16,-14 34,-26 28,0" fill="url(#goldGrad)" stroke="#C79218" stroke-width="2" stroke-linejoin="round"/>
                    <!-- Jewels -->
                    <circle cx="0" cy="-10" r="4.5" fill="#E63946" />
                    <circle cx="-18" cy="-6" r="3" fill="#457B9D" />
                    <circle cx="18" cy="-6" r="3" fill="#2A9D8F" />
                </g>`;

            case 'hat_beret':
                return `
                <g class="acc-hat" transform="translate(130, ${topY})">
                    <ellipse cx="6" cy="-8" rx="35" ry="15" fill="#E63946" stroke="#BA2D3A" stroke-width="2" transform="rotate(-8)"/>
                    <line x1="6" y1="-23" x2="6" y2="-28" stroke="#BA2D3A" stroke-width="2.5" stroke-linecap="round"/>
                </g>`;

            case 'hat_chef':
                return `
                <g class="acc-hat" transform="translate(130, ${topY})">
                    <path d="M-22,0 L22,0 L22,-8 L-22,-8 Z" fill="#E8EEF2" stroke="#BAC7D5" stroke-width="2" />
                    <circle cx="-16" cy="-22" r="14" fill="#FFFFFF" stroke="#BAC7D5" stroke-width="2" />
                    <circle cx="16" cy="-22" r="14" fill="#FFFFFF" stroke="#BAC7D5" stroke-width="2" />
                    <circle cx="0" cy="-28" r="16" fill="#FFFFFF" stroke="#BAC7D5" stroke-width="2" />
                </g>`;

            default:
                return '';
        }
    }

    getBowSvg(bowId) {
        const neckX = 130;
        const neckY = 155;

        switch (bowId) {
            case 'bow_pink':
                return `
                <g class="acc-bow" transform="translate(${neckX}, ${neckY})">
                    <polygon points="0,0 -20,-12 -20,12" fill="#FF8FA3" stroke="#E26D82" stroke-width="1.5"/>
                    <polygon points="0,0 20,-12 20,12" fill="#FF8FA3" stroke="#E26D82" stroke-width="1.5"/>
                    <circle cx="0" cy="0" r="5" fill="#FFB7B2" stroke="#E26D82" stroke-width="1.5"/>
                    <!-- Ribbon tails -->
                    <path d="M-4,4 L-12,18 L-5,16" stroke="#FF8FA3" stroke-width="3" fill="none" stroke-linecap="round"/>
                    <path d="M4,4 L12,18 L5,16" stroke="#FF8FA3" stroke-width="3" fill="none" stroke-linecap="round"/>
                </g>`;

            case 'bow_red':
                return `
                <g class="acc-bow" transform="translate(${neckX}, ${neckY})">
                    <polygon points="0,0 -22,-14 -22,14" fill="#E63946" stroke="#B22222" stroke-width="1.5"/>
                    <polygon points="0,0 22,-14 22,14" fill="#E63946" stroke="#B22222" stroke-width="1.5"/>
                    <circle cx="0" cy="0" r="6" fill="#FFD166" stroke="#B22222" stroke-width="1.5"/>
                    <!-- Polka dots -->
                    <circle cx="-12" cy="0" r="2.5" fill="#FFFFFF" />
                    <circle cx="12" cy="0" r="2.5" fill="#FFFFFF" />
                </g>`;

            case 'collar_bell':
                return `
                <g class="acc-bow" transform="translate(${neckX}, ${neckY})">
                    <path d="M-38,-6 Q0,8 38,-6" fill="none" stroke="#E63946" stroke-width="6" stroke-linecap="round"/>
                    <!-- Golden bell -->
                    <circle cx="0" cy="5" r="9" fill="url(#goldGrad)" stroke="#B8860B" stroke-width="2"/>
                    <line x1="-7" y1="5" x2="7" y2="5" stroke="#B8860B" stroke-width="1.5"/>
                    <circle cx="0" cy="8" r="2.5" fill="#4A3B2C" />
                </g>`;

            case 'collar_star':
                return `
                <g class="acc-bow" transform="translate(${neckX}, ${neckY})">
                    <path d="M-36,-6 Q0,8 36,-6" fill="none" stroke="#5BC0BE" stroke-width="6" stroke-linecap="round"/>
                    <!-- Star medal -->
                    <polygon points="0,2 3,9 10,9 5,13 7,19 0,15 -7,19 -5,13 -10,9 -3,9" fill="#FFD166" stroke="#E09F3E" stroke-width="1.5"/>
                </g>`;

            case 'bow_blue':
                return `
                <g class="acc-bow" transform="translate(${neckX}, ${neckY})">
                    <polygon points="0,0 -20,-12 -20,12" fill="#48CAE4" stroke="#0096C7" stroke-width="1.5"/>
                    <polygon points="0,0 20,-12 20,12" fill="#48CAE4" stroke="#0096C7" stroke-width="1.5"/>
                    <circle cx="0" cy="0" r="5" fill="#90E0EF" stroke="#0096C7" stroke-width="1.5"/>
                </g>`;

            default:
                return '';
        }
    }

    getGlassesSvg(glassesId) {
        const eyeY = 114;

        switch (glassesId) {
            case 'glasses_heart':
                return `
                <g class="acc-glasses">
                    <!-- Left Heart -->
                    <path d="M92 116 C85 102 96 95 106 103 C116 95 127 102 120 116 L106 128 Z" fill="rgba(255, 107, 129, 0.65)" stroke="#FF4757" stroke-width="2.5"/>
                    <!-- Bridge -->
                    <path d="M120 114 Q130 112 140 114" stroke="#FF4757" stroke-width="2.5" fill="none"/>
                    <!-- Right Heart -->
                    <path d="M140 116 C133 102 144 95 154 103 C164 95 175 102 168 116 L154 128 Z" fill="rgba(255, 107, 129, 0.65)" stroke="#FF4757" stroke-width="2.5"/>
                </g>`;

            case 'glasses_round':
                return `
                <g class="acc-glasses">
                    <circle cx="106" cy="${eyeY}" r="17" fill="rgba(200, 230, 255, 0.4)" stroke="#CCA43B" stroke-width="3" />
                    <circle cx="154" cy="${eyeY}" r="17" fill="rgba(200, 230, 255, 0.4)" stroke="#CCA43B" stroke-width="3" />
                    <line x1="123" y1="${eyeY}" x2="137" y2="${eyeY}" stroke="#CCA43B" stroke-width="3" />
                </g>`;

            case 'glasses_star':
                return `
                <g class="acc-glasses">
                    <polygon points="106,96 111,108 123,108 114,116 117,128 106,120 95,128 98,116 89,108 101,108" fill="rgba(255, 209, 102, 0.75)" stroke="#E09F3E" stroke-width="2.5"/>
                    <line x1="123" y1="${eyeY}" x2="137" y2="${eyeY}" stroke="#E09F3E" stroke-width="3" />
                    <polygon points="154,96 159,108 171,108 162,116 165,128 154,120 143,128 146,116 137,108 149,108" fill="rgba(255, 209, 102, 0.75)" stroke="#E09F3E" stroke-width="2.5"/>
                </g>`;

            case 'glasses_cool':
                return `
                <g class="acc-glasses">
                    <polygon points="90,105 122,105 118,126 94,124" fill="#2B2D42" stroke="#1D1E2C" stroke-width="2.5"/>
                    <polygon points="138,105 170,105 166,124 142,126" fill="#2B2D42" stroke="#1D1E2C" stroke-width="2.5"/>
                    <line x1="122" y1="106" x2="138" y2="106" stroke="#1D1E2C" stroke-width="3.5" />
                    <line x1="94" y1="110" x2="114" y2="110" stroke="#FFF" stroke-width="2" opacity="0.6"/>
                </g>`;

            default:
                return '';
        }
    }

    getOutfitSvg(outfitId) {
        switch (outfitId) {
            case 'outfit_hoodie':
                return `
                <g class="acc-outfit">
                    <!-- Pastel Pink Hoodie body -->
                    <path d="M86 160 Q130 152 174 160 Q185 210 160 215 Q130 220 100 215 Q75 210 86 160 Z" fill="#FFAAA6" stroke="#E58E8A" stroke-width="2.5" />
                    <!-- Pouch Pocket -->
                    <path d="M110 185 Q130 183 150 185 L144 205 Q130 207 116 205 Z" fill="#FFD3B6" stroke="#E58E8A" stroke-width="2"/>
                    <!-- Drawstrings -->
                    <line x1="122" y1="160" x2="120" y2="175" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
                    <line x1="138" y1="160" x2="140" y2="175" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
                </g>`;

            case 'outfit_sailor':
                return `
                <g class="acc-outfit">
                    <path d="M88 162 Q130 154 172 162 Q182 210 160 215 Q130 218 100 215 Q78 210 88 162 Z" fill="#FFFFFF" stroke="#0077B6" stroke-width="2.5" />
                    <!-- Sailor flap / collar -->
                    <polygon points="100,162 130,188 160,162 145,155 115,155" fill="#0096C7" />
                    <!-- Red sailor scarf knot -->
                    <circle cx="130" cy="182" r="5" fill="#E63946" />
                </g>`;

            case 'outfit_cape':
                return `
                <g class="acc-outfit">
                    <path d="M78 160 Q130 148 182 160 Q195 218 165 224 Q130 226 95 224 Q65 218 78 160 Z" fill="#7209B7" stroke="#480CA8" stroke-width="2.5" />
                    <!-- Golden hem stars -->
                    <circle cx="110" cy="214" r="3" fill="#FFD166" />
                    <circle cx="130" cy="216" r="3.5" fill="#FFD166" />
                    <circle cx="150" cy="214" r="3" fill="#FFD166" />
                </g>`;

            case 'outfit_dress':
                return `
                <g class="acc-outfit">
                    <!-- Strawberry frilly dress -->
                    <path d="M92 162 Q130 154 168 162 L180 216 Q130 226 80 216 Z" fill="#FF758F" stroke="#C9184A" stroke-width="2.5" />
                    <!-- White frill bottom -->
                    <path d="M80 216 Q90 224 100 218 Q115 225 130 218 Q145 225 160 218 Q170 224 180 216" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
                </g>`;

            case 'outfit_bee':
                return `
                <g class="acc-outfit">
                    <!-- Bee stripes -->
                    <path d="M88 162 Q130 154 172 162 Q182 210 160 215 Q130 218 100 215 Q78 210 88 162 Z" fill="#FFD166" stroke="#4A3E3D" stroke-width="2.5" />
                    <path d="M92 178 Q130 172 168 178 L166 188 Q130 182 94 188 Z" fill="#2B2D42" />
                    <path d="M96 198 Q130 193 164 198 L160 207 Q130 203 100 207 Z" fill="#2B2D42" />
                </g>`;

            default:
                return '';
        }
    }
}

window.cutePetRenderer = new CutePetRenderer();
