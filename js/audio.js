/**
 * Audio Engine using Web Audio API
 * Generates Kawaii chiptune/marimba melodies and adorable sound effects
 * 100% self-contained with no external dependencies!
 */
class CuteAudioEngine {
    constructor() {
        this.ctx = null;
        this.bgmOscs = [];
        this.bgmGain = null;
        this.bgmTimer = null;
        this.isBgmPlaying = false;
        this.bgmMuted = false;
        this.sfxMuted = false;
        this.noteIndex = 0;
        this.loadSettings();
    }

    loadSettings() {
        const saved = localStorage.getItem('my_cute_pet_audio');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.bgmMuted = parsed.bgmMuted ?? false;
                this.sfxMuted = parsed.sfxMuted ?? false;
            } catch (e) {}
        }
    }

    saveSettings() {
        localStorage.setItem('my_cute_pet_audio', JSON.stringify({
            bgmMuted: this.bgmMuted,
            sfxMuted: this.sfxMuted
        }));
    }

    initContext() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Melodic Kawaii BGM loop (gentle music box / marimba tune)
    startBGM() {
        this.initContext();
        if (this.isBgmPlaying || this.bgmMuted) return;
        this.isBgmPlaying = true;

        // Notes in C Pentatonic / Kawaii scale: C4, D4, E4, G4, A4, C5, D5, E5, G5
        const melody = [
            { note: 523.25, dur: 0.3 }, // C5
            { note: 659.25, dur: 0.3 }, // E5
            { note: 783.99, dur: 0.3 }, // G5
            { note: 659.25, dur: 0.3 }, // E5
            { note: 880.00, dur: 0.5 }, // A5
            { note: 783.99, dur: 0.5 }, // G5
            { note: 659.25, dur: 0.4 }, // E5
            { note: 587.33, dur: 0.4 }, // D5
            
            { note: 523.25, dur: 0.3 }, // C5
            { note: 440.00, dur: 0.3 }, // A4
            { note: 523.25, dur: 0.3 }, // C5
            { note: 587.33, dur: 0.3 }, // D5
            { note: 659.25, dur: 0.6 }, // E5
            { note: 587.33, dur: 0.6 }, // D5
            
            { note: 659.25, dur: 0.3 }, // E5
            { note: 783.99, dur: 0.3 }, // G5
            { note: 880.00, dur: 0.3 }, // A5
            { note: 1046.50, dur: 0.5 }, // C6
            { note: 880.00, dur: 0.3 }, // A5
            { note: 783.99, dur: 0.5 }, // G5
            
            { note: 659.25, dur: 0.3 }, // E5
            { note: 587.33, dur: 0.3 }, // D5
            { note: 523.25, dur: 0.5 }, // C5
            { note: 440.00, dur: 0.3 }, // A4
            { note: 523.25, dur: 0.8 }  // C5
        ];

        this.noteIndex = 0;
        const playNextStep = () => {
            if (!this.isBgmPlaying || this.bgmMuted) return;
            const item = melody[this.noteIndex];
            this.playBGMPluck(item.note, item.dur);
            
            // Accompanying bass / chord every 2 steps
            if (this.noteIndex % 2 === 0) {
                const bassNotes = [261.63, 329.63, 392.00, 440.00];
                const bass = bassNotes[(this.noteIndex / 2) % bassNotes.length];
                this.playBGMBass(bass, item.dur * 1.5);
            }

            this.noteIndex = (this.noteIndex + 1) % melody.length;
            this.bgmTimer = setTimeout(playNextStep, (item.dur + 0.08) * 1000);
        };

        playNextStep();
    }

    stopBGM() {
        this.isBgmPlaying = false;
        if (this.bgmTimer) {
            clearTimeout(this.bgmTimer);
            this.bgmTimer = null;
        }
    }

    toggleBGM() {
        this.bgmMuted = !this.bgmMuted;
        this.saveSettings();
        if (this.bgmMuted) {
            this.stopBGM();
        } else {
            this.startBGM();
        }
        return !this.bgmMuted;
    }

    toggleSFX() {
        this.sfxMuted = !this.sfxMuted;
        this.saveSettings();
        return !this.sfxMuted;
    }

    playBGMPluck(freq, duration) {
        if (!this.ctx || this.bgmMuted) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        const now = this.ctx.currentTime;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
    }

    playBGMBass(freq, duration) {
        if (!this.ctx || this.bgmMuted) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * 0.5, this.ctx.currentTime);

        const now = this.ctx.currentTime;
        gain.gain.setValueAtTime(0.02, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + duration);
    }

    // --- Sound Effects ---

    playClick() {
        if (this.sfxMuted) return;
        this.initContext();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.06);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
    }

    playPop() {
        if (this.sfxMuted) return;
        this.initContext();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(850, now + 0.08);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
    }

    playEat() {
        if (this.sfxMuted) return;
        this.initContext();
        // 2 crunchy cute bites
        [0, 0.12].forEach((offset, idx) => {
            const now = this.ctx.currentTime + offset;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(320 + idx * 80, now);
            osc.frequency.exponentialRampToValueAtTime(540, now + 0.07);

            gain.gain.setValueAtTime(0.09, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.08);
        });
    }

    playBubble() {
        if (this.sfxMuted) return;
        this.initContext();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(500 + Math.random() * 400, now);
        osc.frequency.exponentialRampToValueAtTime(1200 + Math.random() * 300, now + 0.1);

        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playSplash() {
        if (this.sfxMuted) return;
        this.initContext();
        // Gentle water chime
        [0, 0.05, 0.11].forEach((delay, i) => {
            const now = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(700 + i * 200, now);
            osc.frequency.exponentialRampToValueAtTime(1100 + i * 150, now + 0.14);

            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.14);
        });
    }

    playSparkle() {
        if (this.sfxMuted) return;
        this.initContext();
        const freqs = [880, 1108.73, 1318.51, 1760];
        freqs.forEach((f, i) => {
            const now = this.ctx.currentTime + i * 0.06;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now);

            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + 0.15);
        });
    }

    playSqueak() {
        if (this.sfxMuted) return;
        this.initContext();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.linearRampToValueAtTime(1800, now + 0.06);
        osc.frequency.linearRampToValueAtTime(1300, now + 0.12);

        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
    }

    playCoin() {
        if (this.sfxMuted) return;
        this.initContext();
        const now = this.ctx.currentTime;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(987.77, now); // B5
        osc2.frequency.setValueAtTime(1318.51, now + 0.08); // E6

        gain.gain.setValueAtTime(0.13, now);
        gain.gain.setValueAtTime(0.13, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(this.ctx.destination);

        osc1.start(now);
        osc1.stop(now + 0.08);
        osc2.start(now + 0.08);
        osc2.stop(now + 0.35);
    }

    playLevelUp() {
        if (this.sfxMuted) return;
        this.initContext();
        const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.1;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + (idx === notes.length - 1 ? 0.6 : 0.2));

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + (idx === notes.length - 1 ? 0.6 : 0.2));
        });
    }

    playPetVoice(type) {
        if (this.sfxMuted) return;
        this.initContext();
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        if (type === 'cat') {
            // Meow pitch slide
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(550, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.12);
            osc.frequency.exponentialRampToValueAtTime(620, now + 0.28);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            osc.start(now);
            osc.stop(now + 0.3);
        } else if (type === 'dog') {
            // Cute puppy woof
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.linearRampToValueAtTime(320, now + 0.1);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
            osc.start(now);
            osc.stop(now + 0.12);
        } else {
            // Cute chirpy squeak for rabbit/hamster/panda
            osc.type = 'sine';
            osc.frequency.setValueAtTime(700, now);
            osc.frequency.linearRampToValueAtTime(950, now + 0.08);
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            osc.start(now);
            osc.stop(now + 0.15);
        }

        osc.connect(gain);
        gain.connect(this.ctx.destination);
    }
}

window.cuteAudio = new CuteAudioEngine();
