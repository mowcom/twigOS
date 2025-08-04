/**
 * TwigOS Constants - All the magic numbers and configuration values
 * Keeps our chihuahua OS organized! 🐕
 */

// Window configuration
export const WINDOW_CONFIG = {
    INITIAL_Z_INDEX: 1000,
    Z_INDEX_INCREMENT: 1,
    DEFAULT_DIMENSIONS: {
        width: '400px',
        height: '300px'
    },
    MIN_DIMENSIONS: {
        width: 200,
        height: 150
    },
    TITLE_BAR_HEIGHT: 22
};

// Animation and timing constants
export const TIMING = {
    STARTUP_DELAY: 2000,
    ICON_CREATION_DELAY: 100,
    NOTIFICATION_DELAY: 1000,
    ANIMATION_DURATION: 300,
    CLICK_ANIMATION_DURATION: 150,
    STARTUP_PROGRESS_INTERVAL: 50,
    CLOCK_UPDATE_INTERVAL: 1000,
    PET_DECAY_INTERVAL: 30000
};

// Desktop layout and positioning
export const DESKTOP_LAYOUT = {
    MENU_BAR_HEIGHT: 22,
    ICON_WIDTH: 72,
    ICON_HEIGHT: 88,
    ICON_POSITIONS: [
        { app: 'fileexplorer', x: -120, y: 50 },
        { app: 'notes', x: -200, y: 180 },
        { app: 'paint', x: -320, y: 90 },
        { app: 'chipet', x: -80, y: 150 },
        { app: 'preferences', x: -250, y: 320 },
        { app: 'about', x: -150, y: 400 },
        { app: 'whatilove', x: -300, y: 250 },
        { app: 'photoviewer', x: -180, y: 120 },
        { app: 'puppylove', x: -350, y: 180 },
        { app: 'terminal', x: -100, y: 300 },
        { app: 'snake', x: -270, y: 140 },
        { app: 'twigshop', x: -220, y: 60 }
    ]
};

// Application default configurations
export const APP_DEFAULTS = {
    notes: { width: '500px', height: '400px' },
    fileexplorer: { width: '600px', height: '500px' },
    paint: { width: '700px', height: '550px' },
    chipet: { width: '400px', height: '500px' },
    preferences: { width: '450px', height: '350px' },
    about: { width: '400px', height: '300px' },
    whatilove: { width: '500px', height: '600px' },
    photoviewer: { width: '600px', height: '500px' },
    puppylove: { width: '450px', height: '400px' },
    terminal: { width: '600px', height: '400px' },
    snake: { width: '400px', height: '450px' },
    twigshop: { width: '700px', height: '600px' }
};

// Pet/Chihuahua game constants
export const PET_CONFIG = {
    MAX_HEALTH: 100,
    MAX_HAPPINESS: 100,
    MAX_HUNGER: 100,
    DECAY_RATE: 2,
    FEED_RESTORE: 20,
    PLAY_RESTORE: 15,
    SLEEP_RESTORE: 10,
    DEATH_THRESHOLD: 0
};

// File system simulation
export const FILE_SYSTEM = {
    ROOT_PATH: '/',
    MAX_FILE_SIZE: 1000000, // 1MB for text files
    SUPPORTED_IMAGE_TYPES: ['.jpg', '.jpeg', '.png', '.gif', '.bmp'],
    SUPPORTED_TEXT_TYPES: ['.txt', '.md', '.js', '.css', '.html']
};

// System colors and themes
export const THEME = {
    CHIHUAHUA_BROWN: '#8B4513',
    MENU_BAR_GRAY: '#C0C0C0',
    WINDOW_GRAY: '#C0C0C0',
    BUTTON_GRAY: '#D4D0C8',
    TEXT_BLACK: '#000000',
    ACCENT_PINK: '#FF69B4'
};

// Error messages with chihuahua personality
export const MESSAGES = {
    ERRORS: {
        APP_NOT_FOUND: '🐕 App not found! Woof!',
        WINDOW_NOT_FOUND: '🐕 Window not found! ¡Ay, chihuahua!',
        FILE_NOT_FOUND: '🐕 File not found! Tiny paws searched everywhere!',
        SAVE_FAILED: '🐕 Save failed! ¡Ay, chihuahua!',
        LOAD_FAILED: '🐕 Load failed! Tiny brain is confused!'
    },
    SUCCESS: {
        FILE_SAVED: '🐕 File saved! Tiny paws are proud!',
        APP_LAUNCHED: '🐕 App launched! Woof woof!',
        SYSTEM_READY: '🐕 TwigOS is ready! Chihuahua power activated!'
    }
};

// Keyboard shortcuts
export const SHORTCUTS = {
    CLOSE_WINDOW: { key: 'w', meta: true },
    MINIMIZE_WINDOW: { key: 'm', meta: true },
    NEW_FILE: { key: 'n', meta: true },
    SAVE_FILE: { key: 's', meta: true },
    OPEN_FILE: { key: 'o', meta: true }
};