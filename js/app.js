/**
 * Application Entry Point
 * Initializes audio gesture triggers, state hydration, and UI lifecycle
 */
document.addEventListener('DOMContentLoaded', () => {
    // Initialize UI
    window.appUI.init();

    // Unlock audio context on first user tap/click anywhere
    const unlockAudio = () => {
        window.cuteAudio.initContext();
        document.removeEventListener('click', unlockAudio);
        document.removeEventListener('touchstart', unlockAudio);
    };
    document.addEventListener('click', unlockAudio);
    document.addEventListener('touchstart', unlockAudio);

    // Save game state when user switches tabs or leaves app
    window.addEventListener('beforeunload', () => {
        window.gameState.saveState();
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            window.gameState.saveState();
        } else {
            window.gameState.applyTimeDecay();
            window.appUI.updateHud();
        }
    });

    console.log('🐾 My Cute Pet: Happy World loaded successfully!');
});
