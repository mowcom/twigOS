/* ========================================
   TwigOS v1.0 - Core Operating System
   Authentic 90s Window Management System
   FIXED: handleWindowInteraction method order
   ======================================== */

// Import our constants and utilities
import { 
    WINDOW_CONFIG, 
    TIMING, 
    DESKTOP_LAYOUT, 
    APP_DEFAULTS, 
    PET_CONFIG, 
    MESSAGES 
} from './constants.js';

import { 
    Logger, 
    HTMLGenerator, 
    MenuUtils, 
    WindowUtils, 
    StorageUtils,
    DeviceUtils,
    TouchUtils
} from './utils.js';

/**
 * Main TwigOS Class - This is our operating system!
 * 
 * DESIGN DECISIONS EXPLAINED:
 * 
 * 1. Why a Class-based approach?
 *    - Easy to understand for beginners
 *    - Keeps all OS functionality organized
 *    - Makes it simple to add new features later
 * 
 * 2. Window Management Strategy:
 *    - Each window is a DOM element with absolute positioning
 *    - Z-index system manages window stacking (which window is on top)
 *    - Event delegation for performance (one listener handles all windows)
 * 
 * 3. Modular App System:
 *    - Apps are separate classes we can easily add
 *    - Apps register themselves with the OS
 *    - OS handles window creation, apps handle content
 */
class TwigOperatingSystem {
    constructor() {
        // Core OS properties
        this.windows = new Map();    // Map of all open windows
        this.activeWindow = null;    // Currently focused window
        this.windowZIndex = WINDOW_CONFIG.INITIAL_Z_INDEX;   // Z-index counter for window stacking
        this.apps = {};             // Registry of available applications
        this.desktop = null;        // Desktop element reference
        
        // UI element references (for performance)
        this.startButton = null;
        this.startMenu = null;
        this.taskList = null;
        this.systemClock = null;
        
        // OS state
        this.startMenuOpen = false;
        
        // Sound system
        this.audioContext = null;
        this.soundsEnabled = true;
        
        // Mobile and responsive features
        // Check for debug mobile mode in URL
        const urlParams = new URLSearchParams(window.location.search);
        const forceMobile = urlParams.get('mobile') === 'true';
        
        this.isMobile = forceMobile || DeviceUtils.isMobile();
        this.isTablet = DeviceUtils.isTablet();
        this.isTouchDevice = DeviceUtils.isTouchDevice();
        this.currentOrientation = DeviceUtils.getOrientation();
        this.mobileMenuVisible = false;
        this.appSwitcherVisible = false;
        
        if (forceMobile) {
            console.log('🐕 MOBILE MODE FORCED via URL parameter!');
        }
        
        // Initialize the operating system
        this.initialize();
    }
    
    /* ========================================
       SYSTEM INITIALIZATION
       ======================================== */
    
    /**
     * Initialize TwigOS - Sets up all core systems
     * Called automatically when OS starts
     */
    initialize() {
        console.log(`🐕 Initializing TwigOS v1.0 (${this.isMobile ? 'Mobile' : 'Desktop'} mode)...`);
        
        // Apply device-specific styling
        this.applyDeviceSpecificStyles();
        
        // Show startup screen
        this.showStartupScreen();
        
        // Simulate startup process
        setTimeout(() => {
            this.hideStartupScreen();
            
            // Get references to important DOM elements
            this.cacheElements();
            
            // Set up all event listeners
            this.setupEventListeners();
            
            // Add window resize handler for desktop icons
            window.addEventListener('resize', this.handleWindowResize.bind(this));
            
            // Add orientation change handler for mobile
            if (this.isMobile) {
                window.addEventListener('orientationchange', this.handleOrientationChange.bind(this));
                this.setupMobileInterface();
            }
            
            // Start system services
            this.startSystemServices();
            
            // Initialize sound system
            this.initializeSoundSystem();
            
            // Create default desktop icons (with small delay to ensure DOM is ready)
            setTimeout(() => {
                this.createDesktopIcons();
            }, TIMING.ICON_CREATION_DELAY);
            
            // Register built-in applications
            this.registerBuiltInApps();
            
            // Populate Apple menu (Mac-style interface)
            this.populateAppleMenu();
            // Start menu is hidden in Mac mode
            
            // Ensure all menus are closed on startup
            this.closeAllMenus();
            
            console.log('🐕 TwigOS initialization complete! Woof!');
            
            // Register service worker for PWA capabilities
            this.registerServiceWorker();
            
            // Show a welcome message (chihuahua personality!)
            setTimeout(() => {
                this.showSystemNotification('Welcome to TwigOS! 🐕', 'Your chihuahua-powered computing experience awaits!');
            }, TIMING.NOTIFICATION_DELAY);
        }, TIMING.STARTUP_DELAY);
    }
    
    /**
     * Show startup screen with progress animation
     */
    showStartupScreen() {
        const startupScreen = document.getElementById('startup-screen');
        const progressBar = document.getElementById('startup-progress');
        
        if (startupScreen && progressBar) {
            startupScreen.style.display = 'flex';
            
            // Animate progress bar
            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.random() * 15 + 5; // Random progress increments
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(interval);
                }
                progressBar.style.width = progress + '%';
            }, 100);
        }
    }
    
    /**
     * Hide startup screen and show desktop
     */
    hideStartupScreen() {
        const startupScreen = document.getElementById('startup-screen');
        if (startupScreen) {
            startupScreen.style.display = 'none';
        }
    }
    
    /**
     * Cache DOM element references for better performance
     * Instead of searching for elements every time, we store them
     */
    cacheElements() {
        this.desktop = document.getElementById('desktop');
        this.startButton = document.getElementById('start-button'); // May be null in Mac-style interface
        this.startMenu = document.getElementById('start-menu'); // May be null in Mac-style interface
        this.taskList = document.getElementById('task-list');
        this.systemClock = document.getElementById('system-clock'); // May be null, use menu-bar-clock instead
        this.windowsContainer = document.getElementById('windows-container');
        this.desktopIcons = document.getElementById('desktop-icons');
        
        // Mac-style menu bar elements
        this.menuBar = document.getElementById('menu-bar');
        this.appleMenu = document.getElementById('apple-menu');
        this.appleDropdown = document.getElementById('apple-dropdown');
        this.fileMenu = document.getElementById('file-menu'); // May be null
        this.editMenu = document.getElementById('edit-menu'); // May be null
        this.viewMenu = document.getElementById('view-menu'); // May be null
        this.menuBarClock = document.getElementById('menu-bar-clock');
        
        // Use menu-bar-clock as system clock if system-clock doesn't exist
        if (!this.systemClock && this.menuBarClock) {
            this.systemClock = this.menuBarClock;
        }
    }
    
    /* ========================================
       EVENT SYSTEM - How the OS responds to user actions
       ======================================== */
    
    /**
     * Handle window interactions (focusing, etc.)
     */
    handleWindowInteraction(e) {
        // Find the window element that was clicked
        const windowElement = e.target.closest('.window');
        if (!windowElement) return;
        
        // Don't interfere with window controls
        if (e.target.closest('.window-controls')) return;
        if (e.target.closest('.mobile-window-nav')) return;
        
        // Get the window ID and focus the window
        const windowId = windowElement.id;
        const windowObj = this.windows.get(windowId);
        
        if (windowObj) {
            this.focusWindow(windowObj);
        }
    }
    
    /**
     * Set up all event listeners for the OS
     * We use event delegation where possible for better performance
     */
    setupEventListeners() {
        // Hide taskbar for Mac-style interface
        const taskbar = document.getElementById('taskbar');
        if (taskbar) {
            taskbar.style.display = 'none'; // Mac doesn't use a taskbar
        }
        
        // Hide start menu since we use Apple menu instead
        if (this.startMenu) {
            this.startMenu.style.display = 'none';
        }
        if (this.startButton) {
            this.startButton.style.display = 'none';
        }
        
        // Desktop click - closes start menu and deselects windows
        this.desktop.addEventListener('click', (e) => {
            // Only if clicking directly on desktop (not children)
            if (e.target === this.desktop || e.target.classList.contains('wallpaper')) {
                this.closeStartMenu();
                this.deactivateAllWindows();
            }
        });
        
        // Prevent start menu from closing when clicked (Mac mode doesn't use start menu)
        if (this.startMenu) {
            this.startMenu.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        }
        
        // Global keyboard shortcuts (like real OS)
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
        
        // Window management events (using event delegation)
        console.log('🐕 SETUP: Setting up window interaction handler (FIXED VERSION)');
        this.windowsContainer.addEventListener('mousedown', (e) => {
            this.handleWindowInteraction(e);
        });
        
        // Desktop icon double-click
        this.desktopIcons.addEventListener('dblclick', (e) => {
            this.handleDesktopIconClick(e);
        });
        
        // Mac-style menu bar events
        this.setupMenuBarEvents();
    }
    
    /**
     * Set up Mac-style menu bar event listeners
     */
    setupMenuBarEvents() {
        // Track currently open menu
        this.currentOpenMenu = null;
        
        // Menu item hover and click handlers
        const menuItems = this.menuBar.querySelectorAll('.menu-item');
        
        menuItems.forEach(menuItem => {
            const dropdown = menuItem.querySelector('.dropdown-menu');
            
            // Click to open/close menu
            menuItem.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleMenuDropdown(menuItem, dropdown);
            });
            
            // Hover to open when another menu is already open
            menuItem.addEventListener('mouseenter', () => {
                if (this.currentOpenMenu && this.currentOpenMenu !== dropdown) {
                    this.closeAllMenus();
                    this.openMenu(menuItem, dropdown);
                }
            });
        });
        
        // Close menus when clicking elsewhere
        document.addEventListener('click', () => {
            this.closeAllMenus();
        });
        
        // Prevent menu dropdowns from closing when clicked
        this.menuBar.addEventListener('click', (e) => {
            if (e.target.closest('.dropdown-content')) {
                e.stopPropagation();
                
                // Handle menu option clicks
                if (e.target.classList.contains('menu-option')) {
                    // Check if it's an app launch or menu action
                    if (e.target.dataset.app) {
                        // Launch application from menu
                        this.launchApplication(e.target.dataset.app);
                    } else if (e.target.dataset.action) {
                        // Handle standard menu actions
                        this.handleMenuAction(e.target.dataset.action);
                    }
                    this.closeAllMenus();
                }
            }
        });
    }
    
    /**
     * Handle keyboard shortcuts like a real OS
     * Alt+Tab, Alt+F4, etc.
     */
    handleKeyboardShortcuts(e) {
        // Alt+Tab - Switch between windows (classic!)
        if (e.altKey && e.key === 'Tab') {
            e.preventDefault();
            this.switchToNextWindow();
        }
        
        // Alt+F4 - Close active window
        if (e.altKey && e.key === 'F4') {
            e.preventDefault();
            if (this.activeWindow) {
                this.closeWindow(this.activeWindow.id);
            }
        }
        
        // Escape - Close start menu
        if (e.key === 'Escape') {
            this.closeStartMenu();
        }
    }
    
    /* ========================================
       SYSTEM SERVICES - Background OS functions
       ======================================== */
    
    /**
     * Start background system services
     * These run continuously like a real OS
     */
    startSystemServices() {
        // System clock - updates every second
        this.updateSystemClock();
        setInterval(() => {
            this.updateSystemClock();
        }, TIMING.CLOCK_UPDATE_INTERVAL);
        
        // Chihuahua personality - random barks!
        setInterval(() => {
            this.randomChihuahuaPersonality();
        }, 300000); // Every 5 minutes
    }
    
    /**
     * Update the system clock in the taskbar
     * Shows current time like Windows 95
     */
    updateSystemClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
        
        // Update menu bar clock (taskbar is hidden in Mac mode)
        if (this.menuBarClock) {
            this.menuBarClock.textContent = timeString;
        }
        // Keep taskbar clock updated for compatibility (even though hidden)
        if (this.systemClock) {
            this.systemClock.textContent = timeString;
        }
    }
    
    /**
     * Add some chihuahua personality to the OS
     * Occasionally shows cute messages
     */
    randomChihuahuaPersonality() {
        const messages = [
            'Woof! How\'s your computing going? 🐕',
            'Don\'t forget to save your work! *bark*',
            'TwigOS is watching over your files! 👁️‍🗨️🐕',
            'Time for a computing break? *tail wag*',
            'Your loyal chihuahua OS is still here! 🐕💖'
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        
        // Only show if no windows are open (don't interrupt work)
        if (this.windows.length === 0) {
            this.showSystemNotification('TwigOS', randomMessage);
        }
    }
    
    /* ========================================
       START MENU SYSTEM
       ======================================== */
    
    /**
     * Toggle the start menu open/closed
     * Like clicking the Windows 95 Start button
     */
    toggleStartMenu() {
        if (this.startMenuOpen) {
            this.closeStartMenu();
        } else {
            this.openStartMenu();
        }
    }
    
    /**
     * Open the start menu
     */
    openStartMenu() {
        // Check if start menu exists (Mac-style interface doesn't use start menu)
        if (!this.startMenu) {
            return;
        }
        this.startMenu.classList.remove('hidden');
        if (this.startButton) {
            this.startButton.classList.add('active'); // Visual pressed state
        }
        this.startMenuOpen = true;
    }
    
    /**
     * Close the start menu
     */
    closeStartMenu() {
        // Check if start menu exists (Mac-style interface doesn't use start menu)
        if (!this.startMenu) {
            return;
        }
        this.startMenu.classList.add('hidden');
        if (this.startButton) {
            this.startButton.classList.remove('active');
        }
        this.startMenuOpen = false;
    }
    
    /**
     * Populate the start menu with available applications
     */
    populateStartMenu() {
        // Check if start menu exists (Mac-style interface doesn't use start menu)
        if (!this.startMenu) {
            console.log('🐕 Start menu not found - using Mac-style Apple menu instead');
            return;
        }
        
        const menuItems = this.startMenu.querySelector('.start-menu-items');
        if (!menuItems) {
            console.log('🐕 Start menu items container not found');
            return;
        }
        
        // Clear existing items
        menuItems.innerHTML = '';
        
        // Add apps to menu
        Object.keys(this.apps).forEach(appId => {
            const app = this.apps[appId];
            const menuItem = document.createElement('div');
            menuItem.className = 'menu-item';
            menuItem.dataset.app = appId;
            
            menuItem.innerHTML = `
                <span class="menu-icon">${app.icon}</span>
                <span class="menu-text">${app.name}</span>
            `;
            
            // Click handler to launch app
            menuItem.addEventListener('click', () => {
                this.launchApplication(appId);
                this.closeStartMenu();
            });
            
            menuItems.appendChild(menuItem);
        });
        
        // Add separator and system items
        const separator = document.createElement('div');
        separator.style.height = '1px';
        separator.style.background = '#808080';
        separator.style.margin = '4px 8px';
        menuItems.appendChild(separator);
    }
    
    /* ========================================
       MOBILE & TOUCH INTERFACE MANAGEMENT
       ======================================== */
    
    /**
     * Apply device-specific styling and behavior
     */
    applyDeviceSpecificStyles() {
        const body = document.body;
        
        if (this.isMobile) {
            body.classList.add('mobile-device');
            Logger.info('Mobile Interface', 'Mobile styles applied! Tiny paws ready for touch! 🐕');
        }
        
        if (this.isTablet) {
            body.classList.add('tablet-device');
        }
        
        if (this.isTouchDevice) {
            body.classList.add('touch-device');
        }
    }
    
    /**
     * Set up mobile-specific interface elements
     */
    setupMobileInterface() {
        this.createMobileAppSwitcher();
        this.setupMobileMenuToggle();
        this.setupMobileGestures();
        
        Logger.success('Mobile Setup', 'Mobile interface ready! Chihuahua-powered mobile experience activated! 🐕📱');
    }
    
    /**
     * Create mobile app switcher
     */
    createMobileAppSwitcher() {
        const appSwitcher = document.createElement('div');
        appSwitcher.className = 'mobile-app-switcher';
        appSwitcher.innerHTML = `
            <div class="mobile-app-grid" id="mobile-app-grid">
                <!-- Apps will be populated here -->
            </div>
        `;
        
        document.body.appendChild(appSwitcher);
        this.mobileAppSwitcher = appSwitcher;
    }
    
    /**
     * Setup mobile menu toggle functionality
     */
    setupMobileMenuToggle() {
        const menuBar = document.getElementById('menu-bar');
        if (!menuBar) return;
        
        // Add swipe down gesture to show menu
        TouchUtils.addSwipeHandler(document.body, {
            down: () => {
                if (!this.mobileMenuVisible) {
                    this.showMobileMenu();
                }
            },
            up: () => {
                if (this.mobileMenuVisible) {
                    this.hideMobileMenu();
                }
            }
        });
        
        // Add tap to toggle menu
        menuBar.addEventListener('click', () => {
            this.toggleMobileMenu();
        });
    }
    
    /**
     * Show mobile menu bar
     */
    showMobileMenu() {
        const menuBar = document.getElementById('menu-bar');
        if (menuBar) {
            menuBar.classList.add('mobile-visible');
            this.mobileMenuVisible = true;
            Logger.info('Mobile Menu', 'Menu bar shown! Tiny paws navigate! 🐕');
        }
    }
    
    /**
     * Hide mobile menu bar
     */
    hideMobileMenu() {
        const menuBar = document.getElementById('menu-bar');
        if (menuBar) {
            menuBar.classList.remove('mobile-visible');
            this.mobileMenuVisible = false;
        }
    }
    
    /**
     * Toggle mobile menu visibility
     */
    toggleMobileMenu() {
        if (this.mobileMenuVisible) {
            this.hideMobileMenu();
        } else {
            this.showMobileMenu();
        }
    }
    
    /**
     * Show mobile app switcher
     */
    showMobileAppSwitcher() {
        if (this.mobileAppSwitcher) {
            this.mobileAppSwitcher.classList.add('visible');
            this.appSwitcherVisible = true;
            this.populateMobileAppSwitcher();
            Logger.info('App Switcher', 'App switcher shown! Choose your app, tiny paws! 🐕');
        }
    }
    
    /**
     * Hide mobile app switcher
     */
    hideMobileAppSwitcher() {
        if (this.mobileAppSwitcher) {
            this.mobileAppSwitcher.classList.remove('visible');
            this.appSwitcherVisible = false;
        }
    }
    
    /**
     * Populate mobile app switcher with available apps
     */
    populateMobileAppSwitcher() {
        const appGrid = document.getElementById('mobile-app-grid');
        if (!appGrid) return;
        
        appGrid.innerHTML = '';
        
        Object.entries(this.apps).forEach(([appId, app]) => {
            const appCard = document.createElement('div');
            appCard.className = 'mobile-app-card';
            appCard.innerHTML = `
                <div class="mobile-app-icon">${app.icon}</div>
                <div class="mobile-app-name">${app.name}</div>
            `;
            
            appCard.addEventListener('click', () => {
                this.launchApplication(appId);
                this.hideMobileAppSwitcher();
            });
            
            appGrid.appendChild(appCard);
        });
    }
    
    /**
     * Setup mobile gestures for navigation
     */
    setupMobileGestures() {
        // Swipe up from bottom to show app switcher
        TouchUtils.addSwipeHandler(document.body, {
            up: (event) => {
                const startY = TouchUtils.getEventPosition(event).y;
                if (startY > window.innerHeight - 50) { // Near bottom of screen
                    if (!this.appSwitcherVisible) {
                        this.showMobileAppSwitcher();
                    } else {
                        this.hideMobileAppSwitcher();
                    }
                }
            }
        });
        
        // Long press on desktop for icon repositioning
        const desktopIcons = document.getElementById('desktop-icons');
        if (desktopIcons) {
            TouchUtils.addLongPressHandler(desktopIcons, (event) => {
                const target = event.target.closest('.desktop-icon');
                if (target) {
                    this.startMobileIconDrag(target, event);
                }
            });
        }
    }
    
    /**
     * Handle mobile icon dragging with touch
     */
    startMobileIconDrag(iconElement, event) {
        if (!this.isTouchDevice) return;
        
        Logger.info('Mobile Drag', `Starting mobile drag for ${iconElement.dataset.app}! Tiny paws moving icons! 🐕`);
        
        iconElement.style.opacity = '0.8';
        iconElement.style.transform = 'scale(1.1)';
        iconElement.style.zIndex = '1000';
        
        let isDragging = true;
        
        const handleTouchMove = (moveEvent) => {
            if (!isDragging) return;
            
            const touch = TouchUtils.getEventPosition(moveEvent);
            const rect = iconElement.getBoundingClientRect();
            
            iconElement.style.left = (touch.x - rect.width / 2) + 'px';
            iconElement.style.top = (touch.y - rect.height / 2) + 'px';
            
            moveEvent.preventDefault();
        };
        
        const handleTouchEnd = () => {
            isDragging = false;
            
            iconElement.style.opacity = '1';
            iconElement.style.transform = 'scale(1)';
            iconElement.style.zIndex = '';
            
            // Save icon positions
            this.saveDesktopIconPositions();
            
            document.removeEventListener('touchmove', handleTouchMove);
            document.removeEventListener('touchend', handleTouchEnd);
            
            Logger.success('Mobile Drag', `${iconElement.dataset.app} icon placed! Tiny paws satisfied! 🐕`);
        };
        
        document.addEventListener('touchmove', handleTouchMove, { passive: false });
        document.addEventListener('touchend', handleTouchEnd);
    }
    
    /**
     * Handle device orientation changes
     */
    handleOrientationChange() {
        const newOrientation = DeviceUtils.getOrientation();
        
        if (newOrientation !== this.currentOrientation) {
            this.currentOrientation = newOrientation;
            
            Logger.info('Orientation', `Device rotated to ${newOrientation}! Tiny paws adapting! 🐕`);
            
            // Recalculate layouts after orientation change
            setTimeout(() => {
                this.adjustMobileLayout();
            }, 100);
        }
    }
    
    /**
     * Adjust mobile layout after orientation or resize
     */
    adjustMobileLayout() {
        if (!this.isMobile) return;
        
        // Update viewport for proper mobile display
        const viewport = DeviceUtils.getViewport();
        
        // Adjust icon grid if needed
        const desktopIcons = document.getElementById('desktop-icons');
        if (desktopIcons && this.currentOrientation === 'landscape') {
            desktopIcons.style.gridTemplateColumns = 'repeat(auto-fit, minmax(60px, 1fr))';
        } else if (desktopIcons) {
            desktopIcons.style.gridTemplateColumns = 'repeat(auto-fit, minmax(80px, 1fr))';
        }
        
        Logger.info('Mobile Layout', `Layout adjusted for ${viewport.width}x${viewport.height}! 🐕`);
    }
    
    /**
     * Add mobile navigation controls to window
     */
    addMobileNavigation(windowElement, app, windowId) {
        const mobileNav = document.createElement('div');
        mobileNav.className = 'mobile-window-nav';
        mobileNav.innerHTML = `
            <button class="mobile-nav-button" id="mobile-back-${windowId}">
                ← Back
            </button>
            <span class="mobile-app-title">${app.name}</span>
            <div class="mobile-nav-controls">
                <button class="mobile-nav-button" id="mobile-apps-${windowId}">
                    Apps
                </button>
                <button class="mobile-nav-button" id="mobile-close-${windowId}">
                    ✕
                </button>
            </div>
        `;
        
        // Insert navigation after the title bar
        const titleBar = windowElement.querySelector('.window-title-bar');
        if (titleBar && titleBar.nextSibling) {
            windowElement.insertBefore(mobileNav, titleBar.nextSibling);
        } else if (titleBar) {
            titleBar.parentNode.appendChild(mobileNav);
        } else {
            windowElement.appendChild(mobileNav);
        }
        
        // Adjust content area for navigation
        const contentArea = windowElement.querySelector('.window-content');
        if (contentArea) {
            contentArea.style.paddingTop = 'var(--touch-target-min)';
        }
        
        // Add event listeners
        const backButton = document.getElementById(`mobile-back-${windowId}`);
        const appsButton = document.getElementById(`mobile-apps-${windowId}`);
        const closeButton = document.getElementById(`mobile-close-${windowId}`);
        
        backButton?.addEventListener('click', () => {
            this.closeWindow(windowId);
            Logger.info('Mobile Nav', 'Back to desktop! Tiny paws going home! 🐕');
        });
        
        appsButton?.addEventListener('click', () => {
            this.showMobileAppSwitcher();
            Logger.info('Mobile Nav', 'App switcher opened! Choose your app, tiny paws! 🐕');
        });
        
        closeButton?.addEventListener('click', () => {
            this.closeWindow(windowId);
            Logger.info('Mobile Nav', `Closed ${app.name}! Tiny paws done working! 🐕`);
        });
    }
    
    /**
     * Register service worker for PWA capabilities
     */
    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then((registration) => {
                    Logger.success('PWA', 'Service Worker registered! TwigOS can now work offline! Tiny paws cached! 🐕');
                    
                    // Check for updates
                    registration.addEventListener('updatefound', () => {
                        Logger.info('PWA', 'New version of TwigOS available! Tiny paws updating! 🐕');
                    });
                })
                .catch((error) => {
                    Logger.error('PWA', 'Service Worker registration failed:', error);
                });
        } else {
            Logger.info('PWA', 'Service Worker not supported in this browser 🐕');
        }
    }
    
    /* ========================================
       MAC-STYLE MENU BAR MANAGEMENT
       ======================================== */
    
    /**
     * Toggle a menu dropdown open/closed
     */
    toggleMenuDropdown(menuItem, dropdown) {
        if (this.currentOpenMenu === dropdown) {
            this.closeAllMenus();
        } else {
            this.closeAllMenus();
            this.openMenu(menuItem, dropdown);
        }
    }
    
    /**
     * Open a specific menu dropdown
     */
    openMenu(menuItem, dropdown) {
        dropdown.style.display = 'block';
        dropdown.classList.add('opening');
        menuItem.classList.add('active');
        this.currentOpenMenu = dropdown;
        
        setTimeout(() => {
            dropdown.classList.remove('opening');
        }, 150);
    }
    
    /**
     * Close all open menu dropdowns
     */
    closeAllMenus() {
        const allMenuItems = this.menuBar.querySelectorAll('.menu-item');
        allMenuItems.forEach(item => {
            const dropdown = item.querySelector('.dropdown-menu');
            if (dropdown) {
                dropdown.style.display = 'none';
                item.classList.remove('active');
            }
        });
        this.currentOpenMenu = null;
    }
    
    /**
     * Handle menu action clicks
     */
    handleMenuAction(action) {
        console.log('🐕 Menu action:', action);
        
        // Get the active window to determine which app to handle
        const activeWindow = this.activeWindow;
        const appId = activeWindow ? activeWindow.appId : null;
        
        // Handle app-specific actions first
        if (appId && this.handleAppSpecificMenuAction(appId, action)) {
            return; // Action was handled by the app
        }
        
        // Handle system-wide actions
        switch(action) {
            case 'new':
                if (appId === 'notes') {
                    this.clearNote(activeWindow.id);
                } else if (appId === 'paint') {
                    this.clearCanvas(activeWindow.id);
                } else {
                    this.showSystemNotification('File', 'New document created! Woof!');
                }
                break;
            case 'open':
                if (appId === 'fileexplorer') {
                    this.showSystemNotification('File', 'Opening file... Woof!');
                } else {
                    this.showSystemNotification('File', 'Open dialog not implemented yet! Woof!');
                }
                break;
            case 'save':
                if (appId === 'notes') {
                    this.saveNote(activeWindow.id);
                } else if (appId === 'paint') {
                    this.savePainting(activeWindow.id);
                } else {
                    this.showSystemNotification('File', 'Save dialog not implemented yet! Woof!');
                }
                break;
            case 'print':
                this.showSystemNotification('File', 'Printing... Woof!');
                break;
            case 'quit':
                if (activeWindow) {
                    this.closeWindow(activeWindow.id);
                }
                break;
            case 'undo':
                if (appId === 'paint') {
                    this.undoPaint(activeWindow.id);
                } else {
                    this.showSystemNotification('Edit', 'Undo! Woof!');
                }
                break;
            case 'redo':
                if (appId === 'paint') {
                    this.redoPaint(activeWindow.id);
                } else {
                    this.showSystemNotification('Edit', 'Redo! Woof!');
                }
                break;
            case 'cut':
                this.showSystemNotification('Edit', 'Cut! Woof!');
                break;
            case 'copy':
                this.showSystemNotification('Edit', 'Copy! Woof!');
                break;
            case 'paste':
                this.showSystemNotification('Edit', 'Paste! Woof!');
                break;
            case 'select-all':
                if (appId === 'notes') {
                    const textarea = document.getElementById(`notes-text-${activeWindow.id}`);
                    if (textarea) {
                        textarea.select();
                    }
                } else {
                    this.showSystemNotification('Edit', 'Select All! Woof!');
                }
                break;
            case 'as-icons':
            case 'as-list':
            case 'as-small-icons':
                if (appId === 'fileexplorer') {
                    this.toggleView(activeWindow.id);
                } else {
                    this.showSystemNotification('View', 'View mode changes coming soon!');
                }
                break;
            case 'empty-trash':
                this.showSystemNotification('Special', 'Trash emptied! Woof!');
                break;
            case 'restart':
                this.showSystemNotification('Special', 'Restart functionality coming soon!');
                break;
            case 'shut-down':
                this.showSystemNotification('Special', 'Shut Down functionality coming soon!');
                break;
            case 'show-desktop':
                this.showDesktopApps();
                break;
            default:
                console.log('🐕 Unknown menu action:', action);
        }
    }
    
    /**
     * Handle app-specific menu actions
     */
    handleAppSpecificMenuAction(appId, action) {
        // Return true if action was handled, false if it should fall through to system
        switch(appId) {
            case 'chipet':
                switch(action) {
                    case 'feed':
                        this.feedPet(this.activeWindow.id);
                        return true;
                    case 'play':
                        this.playWithPet(this.activeWindow.id);
                        return true;
                    case 'sleep':
                        this.petSleep(this.activeWindow.id);
                        return true;
                    case 'dress-up':
                        this.dressUpPet(this.activeWindow.id);
                        return true;
                }
                break;
        }
        return false; // Let system handle it
    }
    
    /**
     * Populate the Apple menu with applications (replaces start menu)
     */
    populateAppleMenu() {
        // Check if Apple dropdown exists
        if (!this.appleDropdown) {
            console.log('🐕 Apple dropdown not found');
            return;
        }
        
        const appleDropdownContent = this.appleDropdown.querySelector('.dropdown-content');
        if (!appleDropdownContent) {
            console.log('🐕 Apple dropdown content not found');
            return;
        }
        
        // Clear existing items
        appleDropdownContent.innerHTML = '';
        
        // Add apps to Apple menu
        Object.keys(this.apps).forEach(appId => {
            const app = this.apps[appId];
            const menuItem = document.createElement('div');
            menuItem.className = 'menu-option';
            menuItem.dataset.app = appId;
            
            menuItem.innerHTML = `${app.icon} ${app.name}`;
            
            // Don't add individual click handlers - the global menu bar handler will handle this
            appleDropdownContent.appendChild(menuItem);
        });
        
        // Add separator and system items
        const separator = document.createElement('div');
        separator.className = 'menu-separator';
        appleDropdownContent.appendChild(separator);
        
        // Add separator and system items
        const separator2 = document.createElement('div');
        separator2.className = 'menu-separator';
        appleDropdownContent.appendChild(separator2);
        
        // Add Desktop option
        const desktopItem = document.createElement('div');
        desktopItem.className = 'menu-option';
        desktopItem.innerHTML = '🖥️ Desktop';
        desktopItem.dataset.action = 'show-desktop';
        appleDropdownContent.appendChild(desktopItem);
        
        // Add About TwigOS
        const aboutItem = document.createElement('div');
        aboutItem.className = 'menu-option';
        aboutItem.innerHTML = 'ℹ️ About TwigOS';
        aboutItem.dataset.app = 'about';
        appleDropdownContent.appendChild(aboutItem);
        
        // Add separator
        const separator3 = document.createElement('div');
        separator3.className = 'menu-separator';
        appleDropdownContent.appendChild(separator3);
        
        // Add shutdown option
        const shutdownItem = document.createElement('div');
        shutdownItem.className = 'menu-option';
        shutdownItem.innerHTML = '🔌 Shut Down...';
        shutdownItem.dataset.action = 'shut-down';
        appleDropdownContent.appendChild(shutdownItem);
    }
    
    /* ========================================
       DESKTOP ICONS SYSTEM
       ======================================== */
    
    /**
     * Create desktop icons for applications
     * These appear on the desktop like Windows 95
     */
    createDesktopIcons() {
        console.log(`🐕 Creating desktop icons (${this.isMobile ? 'Mobile' : 'Desktop'} mode)...`);
        
        // Ensure desktop icons container exists
        if (!this.desktopIcons) {
            Logger.error('Desktop Icons', 'Desktop icons container not found! Woof!');
            return;
        }
        
        if (this.isMobile) {
            // Mobile: Use grid layout, ignore absolute positioning
            this.desktopIcons.style.position = 'relative';
            this.desktopIcons.style.padding = '8px';
            this.desktopIcons.style.display = 'grid';
            this.desktopIcons.style.gridTemplateColumns = 'repeat(auto-fit, minmax(80px, 1fr))';
            this.desktopIcons.style.gap = '8px';
            this.desktopIcons.style.height = 'calc(100vh - 100px)';
            this.desktopIcons.style.overflowY = 'auto';
        } else {
            // Desktop: Use absolute positioning system
            this.desktopIcons.style.position = 'absolute';
            this.desktopIcons.style.top = '0';
            this.desktopIcons.style.left = '0';
            this.desktopIcons.style.width = '100%';
            this.desktopIcons.style.height = '100%';
            this.desktopIcons.style.display = 'block';
        }
        
        console.log(`🐕 Desktop icons container configured for ${this.isMobile ? 'mobile' : 'desktop'}`);
        
        // Load saved icon positions or use defaults (only for desktop)
        const savedPositions = this.isMobile ? {} : this.loadDesktopIconPositions();
        
        let iconData;
        if (this.isMobile) {
            // Mobile: Simple array of apps, no positioning
            iconData = DESKTOP_LAYOUT.ICON_POSITIONS.map(icon => ({ app: icon.app }));
        } else {
            // Desktop: Positioned icons with scatter layout
            const screenWidth = window.innerWidth || document.documentElement.clientWidth || 1200;
            console.log(`🐕 Screen width: ${screenWidth}`);
            
            iconData = DESKTOP_LAYOUT.ICON_POSITIONS.map(icon => ({
                app: icon.app,
                x: screenWidth + icon.x, // Convert relative positioning to absolute
                y: icon.y
            }));
        }
        
        iconData.forEach((iconInfo, index) => {
            if (this.isMobile) {
                // Mobile: Grid-based icons
                this.createMobileDesktopIcon(iconInfo.app, index);
            } else {
                // Desktop: Positioned icons
                // Use saved position if available, otherwise use default
                let x = iconInfo.x;
                let y = iconInfo.y;
                
                if (savedPositions && savedPositions[iconInfo.app]) {
                    x = savedPositions[iconInfo.app].x;
                    y = savedPositions[iconInfo.app].y;
                    Logger.info('Icon Position', `Using saved position for ${iconInfo.app}: (${x}, ${y})`);
                } else {
                    Logger.info('Icon Position', `Using default position for ${iconInfo.app}: (${x}, ${y})`);
                }
                
                this.createDesktopIcon(iconInfo.app, x, y);
            }
        });
        
        console.log(`🐕 Created ${iconData.length} desktop icons! Woof!`);
    }
    
    /**
     * Handle window resize to reposition desktop icons
     */
    handleWindowResize() {
        // Reposition desktop icons when window is resized
        const screenWidth = window.innerWidth || document.documentElement.clientWidth || 1200;
        const icons = this.desktopIcons.querySelectorAll('.desktop-icon');
        
        icons.forEach((icon, index) => {
            const appId = icon.dataset.app;
            if (appId) {
                let x, y;
                switch (index) {
                    case 0: // fileexplorer
                        x = screenWidth - 200; y = 30; break;
                    case 1: // notes
                        x = screenWidth - 100; y = 30; break;
                    case 2: // paint
                        x = screenWidth - 200; y = 110; break;
                    case 3: // chipet
                        x = screenWidth - 100; y = 110; break;
                    case 4: // preferences
                        x = screenWidth - 200; y = 190; break;
                    case 5: // about
                        x = screenWidth - 100; y = 190; break;
                    case 6: // whatilove
                        x = screenWidth - 200; y = 270; break;
                    default:
                        return;
                }
                icon.style.left = x + 'px';
                icon.style.top = y + 'px';
            }
        });
    }
    
    /**
     * Show desktop apps in a dialog
     */
    showDesktopApps() {
        const appList = Object.keys(this.apps).map(appId => {
            const app = this.apps[appId];
            return `<div style="display: flex; align-items: center; gap: 8px; padding: 8px; cursor: pointer; border-bottom: 1px solid #CCCCCC;" onclick="TwigOS.launchApplication('${appId}')">
                <span style="font-size: 16px;">${app.icon}</span>
                <span style="font-size: 12px;">${app.name}</span>
            </div>`;
        }).join('');
        
        const dialog = this.createDialog('Desktop Applications', `
            <div style="max-height: 300px; overflow-y: auto;">
                ${appList}
            </div>
        `, [
            { text: 'Close', action: 'this.closeDialog()' }
        ]);
        
        // Add close functionality
        dialog.querySelector('button').onclick = () => {
            document.body.removeChild(dialog);
        };
    }
    
    /**
     * Create a single desktop icon
     */
    createDesktopIcon(appId, x, y) {
        const app = this.apps[appId];
        if (!app) {
            Logger.error('Desktop Icon Creation', `App '${appId}' not found! Woof!`, { appId });
            return; // App doesn't exist yet
        }
        
        console.log(`🐕 Creating desktop icon for ${appId}: ${app.name} at (${x}, ${y})`);
        
        const icon = document.createElement('div');
        icon.className = 'desktop-icon';
        icon.dataset.app = appId;
        icon.style.left = x + 'px';
        icon.style.top = y + 'px';
        
        icon.innerHTML = `
            <div class="icon-image">${app.icon}</div>
            <div class="icon-label">${app.name}</div>
        `;
        
        // Make icon draggable (similar to window dragging)
        this.makeDesktopIconDraggable(icon);
        
        this.desktopIcons.appendChild(icon);
        console.log(`🐕 Successfully created icon for ${appId}`);
    }
    
    /**
     * Create mobile desktop icon (grid-based, no absolute positioning)
     */
    createMobileDesktopIcon(appId, index) {
        const app = this.apps[appId];
        if (!app) {
            Logger.error('Mobile Icon Creation', `App '${appId}' not found! Woof!`, { appId });
            return;
        }
        
        console.log(`🐕 Creating mobile desktop icon for ${appId}: ${app.name} (index ${index})`);
        
        const icon = document.createElement('div');
        icon.className = 'desktop-icon mobile-icon';
        icon.dataset.app = appId;
        
        // Mobile icons don't use absolute positioning
        icon.innerHTML = `
            <div class="icon-image">${app.icon}</div>
            <div class="icon-label">${app.name}</div>
        `;
        
        // Add touch-friendly event handlers for mobile
        if (this.isTouchDevice) {
            // Single tap to launch (simpler for mobile)
            icon.addEventListener('touchend', (event) => {
                event.preventDefault();
                event.stopPropagation();
                this.launchApplication(appId);
                Logger.info('Mobile Launch', `Tap launched ${app.name}! Tiny paws activated! 🐕`);
            });
            
            // Prevent click event from also firing on touch devices
            icon.addEventListener('click', (event) => {
                event.preventDefault();
                event.stopPropagation();
                // Don't launch again - touchend already handled it
            });
            
            // Long press for repositioning is handled in setupMobileGestures
        } else {
            // Fallback for non-touch devices in mobile layout
            icon.addEventListener('click', () => {
                this.launchApplication(appId);
            });
        }
        
        this.desktopIcons.appendChild(icon);
        console.log(`🐕 Successfully created mobile icon for ${appId}`);
    }
    
    /**
     * Make desktop icon draggable (similar to window dragging)
     */
    makeDesktopIconDraggable(iconElement) {
        let isDragging = false;
        let startX, startY, initialMouseX, initialMouseY;
        const dragThreshold = 5; // pixels
        let mouseMoveHandler, mouseUpHandler;
        
        iconElement.addEventListener('mousedown', (e) => {
            // Only handle left mouse button
            if (e.button !== 0) return;
            
            // Store initial positions
            startX = e.clientX - iconElement.offsetLeft;
            startY = e.clientY - iconElement.offsetTop;
            initialMouseX = e.clientX;
            initialMouseY = e.clientY;
            
            // Create scoped event handlers for this specific drag operation
            mouseMoveHandler = (moveEvent) => {
                const distance = Math.sqrt(
                    Math.pow(moveEvent.clientX - initialMouseX, 2) + 
                    Math.pow(moveEvent.clientY - initialMouseY, 2)
                );
                
                // Only start dragging if we've moved beyond the threshold
                if (!isDragging && distance > dragThreshold) {
                    isDragging = true;
                    
                    // Add visual feedback
                    iconElement.style.opacity = '0.8';
                    iconElement.style.transform = 'scale(1.05)';
                    iconElement.style.zIndex = '1000';
                    
                    Logger.info('Icon Drag', `Started dragging ${iconElement.dataset.app} icon! 🐕`);
                }
                
                if (isDragging) {
                    // Calculate new position
                    const newLeft = moveEvent.clientX - startX;
                    const newTop = moveEvent.clientY - startY;
                    
                    // Keep icon within desktop bounds
                    const menuBarHeight = this.menuBar ? this.menuBar.offsetHeight : DESKTOP_LAYOUT.MENU_BAR_HEIGHT;
                    const iconWidth = DESKTOP_LAYOUT.ICON_WIDTH;
                    const iconHeight = DESKTOP_LAYOUT.ICON_HEIGHT;
                    
                    const constrainedLeft = Math.max(0, Math.min(newLeft, window.innerWidth - iconWidth));
                    const constrainedTop = Math.max(menuBarHeight, Math.min(newTop, window.innerHeight - iconHeight));
                    
                    // Update icon position
                    iconElement.style.left = constrainedLeft + 'px';
                    iconElement.style.top = constrainedTop + 'px';
                }
            };
            
            mouseUpHandler = (upEvent) => {
                // Clean up event listeners first
                document.removeEventListener('mousemove', mouseMoveHandler);
                document.removeEventListener('mouseup', mouseUpHandler);
                
                if (isDragging) {
                    // Remove visual feedback
                    iconElement.style.opacity = '1';
                    iconElement.style.transform = 'scale(1)';
                    iconElement.style.zIndex = '';
                    
                    // Save new positions to localStorage
                    this.saveDesktopIconPositions();
                    
                    Logger.success('Icon Drag', `${iconElement.dataset.app} icon found its new spot! Tiny paws satisfied! 🐕`);
                    
                    // Reset drag state
                    isDragging = false;
                }
            };
            
            // Add event listeners for this drag operation
            document.addEventListener('mousemove', mouseMoveHandler);
            document.addEventListener('mouseup', mouseUpHandler);
            
            // Prevent text selection during potential drag
            e.preventDefault();
        });
    }
    
    /**
     * Handle desktop icon double-click
     */
    handleDesktopIconClick(e) {
        const icon = e.target.closest('.desktop-icon');
        if (icon) {
            const appId = icon.dataset.app;
            
            // Add click animation
            icon.classList.add('clicking');
            setTimeout(() => {
                icon.classList.remove('clicking');
            }, 150);
            
            this.launchApplication(appId);
        }
    }
    
    /* ========================================
       WINDOW MANAGEMENT SYSTEM
       This is the heart of our OS!
       ======================================== */
    
    /**
     * Launch an application
     * This creates a new window and runs the app
     */
    launchApplication(appId) {
        const app = this.apps[appId];
        if (!app) {
            console.error(`🐕 App '${appId}' not found! Woof!`);
            return;
        }
        
        // Check if app is already running (single instance apps)
        if (app.singleInstance) {
            const existingWindow = Array.from(this.windows.values()).find(w => w.appId === appId);
            if (existingWindow) {
                this.focusWindow(existingWindow);
                return;
            }
        }
        
        // Create new window
        const windowObj = this.createWindow(appId, app);
        this.focusWindow(windowObj);
        
        console.log(`🐕 Launched ${app.name}! Woof!`);
    }
    
    /**
     * Create a new window for an application
     * This is like opening a program in Windows 95
     */
    createWindow(appId, app) {
        const windowId = 'window_' + Date.now();
        
        // Create window element
        const windowElement = document.createElement('div');
        windowElement.className = 'window';
        windowElement.id = windowId;
        
        // Define position variables
        let x, y;
        
        // Mobile windows are full-screen, desktop windows are windowed
        if (this.isMobile) {
            // Mobile: Full-screen windows
            x = 0;
            y = 0;
            windowElement.style.left = '0';
            windowElement.style.top = '0';
            windowElement.style.width = '100vw';
            windowElement.style.height = '100vh';
            windowElement.style.zIndex = ++this.windowZIndex;
            
            Logger.info('Mobile Window', `Creating full-screen window for ${app.name}! 🐕📱`);
        } else {
            // Desktop: Traditional windowed mode
            const offset = this.windows.size * 30;
            const menuBarHeight = this.menuBar ? this.menuBar.offsetHeight : DESKTOP_LAYOUT.MENU_BAR_HEIGHT;
            x = 100 + offset;
            y = Math.max(menuBarHeight + 10, 50 + offset);
            
            windowElement.style.left = x + 'px';
            windowElement.style.top = y + 'px';
            const appDefaults = APP_DEFAULTS[appId] || WINDOW_CONFIG.DEFAULT_DIMENSIONS;
            windowElement.style.width = app.defaultWidth || appDefaults.width;
            windowElement.style.height = app.defaultHeight || appDefaults.height;
            windowElement.style.zIndex = ++this.windowZIndex;
        }
        
        // Create window structure
        this.createWindowChrome(windowElement, app);
        
        // Add mobile navigation for mobile devices
        if (this.isMobile) {
            this.addMobileNavigation(windowElement, app, windowId);
        }
        
        // Let the app populate its content
        const contentArea = windowElement.querySelector('.window-content');
        if (app.createContent) {
            app.createContent(contentArea, windowId);
        }
        
        // Add to DOM
        this.windowsContainer.appendChild(windowElement);
        
        // Add opening animation
        windowElement.classList.add('opening');
        setTimeout(() => {
            windowElement.classList.remove('opening');
        }, 300);
        
        // Create window object
        const windowObj = {
            id: windowId,
            appId: appId,
            element: windowElement,
            app: app,
            x: x,
            y: y,
            width: parseInt(app.defaultWidth) || 400,
            height: parseInt(app.defaultHeight) || 300,
            minimized: false,
            maximized: false
        };
        
        // Store window in Map for better performance
        if (!this.windows) {
            this.windows = new Map();
        }
        this.windows.set(windowId, windowObj);
        
        // Add to taskbar
        this.addTaskbarItem(windowObj);
        
        return windowObj;
    }
    
    /**
     * Create window chrome (title bar, buttons, etc.)
     * Authentic Mac OS 9 window frame
     */
    createWindowChrome(windowElement, app) {
        console.log(`🐕 Creating window chrome for ${app.name}`);
        
        windowElement.innerHTML = `
            <div class="window-title-bar">
                <div class="window-controls">
                    <div class="window-control close-button" title="Close">×</div>
                    <div class="window-control minimize-button" title="Minimize">−</div>
                    <div class="window-control maximize-button" title="Maximize">□</div>
                </div>
                <div class="window-icon">${app.icon}</div>
                <div class="window-title">${app.name}</div>
            </div>
            <div class="window-content"></div>
            <div class="window-resize-handle se"></div>
            <div class="window-resize-handle sw"></div>
            <div class="window-resize-handle ne"></div>
            <div class="window-resize-handle nw"></div>
        `;
        
        console.log(`🐕 Window chrome HTML created, adding event handlers...`);
        
        // Add window event handlers
        this.addWindowEventHandlers(windowElement, app);
        
        console.log(`🐕 Window chrome setup complete for ${app.name}!`);
    }
    
    /**
     * Add window event handlers for authentic Mac OS 9 behavior
     */
    addWindowEventHandlers(windowElement, app) {
        const windowId = windowElement.id;
        
        console.log(`🐕 Adding window event handlers for ${windowId}`);
        
        // Window controls
        let closeBtn, minimizeBtn, maximizeBtn;
        
        try {
            closeBtn = windowElement.querySelector('.close-button');
            minimizeBtn = windowElement.querySelector('.minimize-button');
            maximizeBtn = windowElement.querySelector('.maximize-button');
            
            console.log(`🐕 Found buttons: close=${!!closeBtn}, minimize=${!!minimizeBtn}, maximize=${!!maximizeBtn}`);
        } catch (error) {
            console.error(`🐕 Error finding buttons:`, error);
            return; // Exit if we can't find buttons
        }
        
        // Close button
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                console.log(`🐕 Close button clicked for ${windowId}!`);
                e.stopPropagation();
                this.closeWindow(windowId);
            });
        }
        
        // Minimize button
        if (minimizeBtn) {
            minimizeBtn.addEventListener('click', (e) => {
                console.log(`🐕 Minimize button clicked for ${windowId}!`);
                e.stopPropagation();
                this.minimizeWindow(windowId);
            });
        }
        
        // Maximize button
        if (maximizeBtn) {
            maximizeBtn.addEventListener('click', (e) => {
                console.log(`🐕 Maximize button clicked for ${windowId}!`);
                e.stopPropagation();
                this.maximizeWindow(windowId);
            });
        }
        
        // Window focus
        windowElement.addEventListener('mousedown', (e) => {
            if (e.target.closest('.window-controls')) return;
            this.focusWindow(this.windows.get(windowId));
        });
        
        // Resize handles
        const resizeHandles = windowElement.querySelectorAll('.window-resize-handle');
        resizeHandles.forEach(handle => {
            handle.addEventListener('mousedown', (e) => {
                e.stopPropagation();
                this.startWindowResize(windowId, handle.className.includes('se') ? 'se' : 
                                               handle.className.includes('sw') ? 'sw' : 
                                               handle.className.includes('ne') ? 'ne' : 'nw', e);
            });
        });
        
        // Title bar dragging
        const titleBar = windowElement.querySelector('.window-title-bar');
        titleBar.addEventListener('mousedown', (e) => {
            if (e.target.closest('.window-controls')) return;
            this.startWindowDrag(windowId, e);
        });
    }
    
    /**
     * Start window resizing
     */
    startWindowResize(windowId, corner, e) {
        const windowObj = this.windows.get(windowId);
        if (!windowObj) return;
        
        const element = windowObj.element;
        let startX = e.clientX;
        let startY = e.clientY;
        let startWidth = element.offsetWidth;
        let startHeight = element.offsetHeight;
        let startLeft = element.offsetLeft;
        let startTop = element.offsetTop;
        
        const handleMouseMove = (e) => {
            const deltaX = e.clientX - startX;
            const deltaY = e.clientY - startY;
            
            let newWidth = startWidth;
            let newHeight = startHeight;
            let newLeft = startLeft;
            let newTop = startTop;
            
            switch(corner) {
                case 'se':
                    newWidth = Math.max(200, startWidth + deltaX);
                    newHeight = Math.max(150, startHeight + deltaY);
                    break;
                case 'sw':
                    newWidth = Math.max(200, startWidth - deltaX);
                    newHeight = Math.max(150, startHeight + deltaY);
                    newLeft = startLeft + startWidth - newWidth;
                    break;
                case 'ne':
                    newWidth = Math.max(200, startWidth + deltaX);
                    newHeight = Math.max(150, startHeight - deltaY);
                    newTop = startTop + startHeight - newHeight;
                    break;
                case 'nw':
                    newWidth = Math.max(200, startWidth - deltaX);
                    newHeight = Math.max(150, startHeight - deltaY);
                    newLeft = startLeft + startWidth - newWidth;
                    newTop = startTop + startHeight - newHeight;
                    break;
            }
            
            element.style.width = newWidth + 'px';
            element.style.height = newHeight + 'px';
            element.style.left = newLeft + 'px';
            element.style.top = newTop + 'px';
            
            windowObj.width = newWidth;
            windowObj.height = newHeight;
            windowObj.x = newLeft;
            windowObj.y = newTop;
        };
        
        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
        
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }
    
    /**
     * Start window dragging
     */
    startWindowDrag(windowId, e) {
        const windowObj = this.windows.get(windowId);
        if (!windowObj) return;
        
        const element = windowObj.element;
        let startX = e.clientX - element.offsetLeft;
        let startY = e.clientY - element.offsetTop;
        
        const handleMouseMove = (e) => {
            const newLeft = e.clientX - startX;
            const newTop = e.clientY - startY;
            
            element.style.left = newLeft + 'px';
            element.style.top = newTop + 'px';
            
            windowObj.x = newLeft;
            windowObj.y = newTop;
        };
        
        const handleMouseUp = () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
        
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    }
    
    
    /**
     * Maximize window
     */
    maximizeWindow(windowId) {
        console.log(`🐕 maximizeWindow called for ${windowId}`);
        const windowObj = this.windows.get(windowId);
        if (!windowObj) {
            console.log(`🐕 No window found for maximize ID ${windowId}!`);
            return;
        }
        
        const element = windowObj.element;
        
        if (windowObj.maximized) {
            // Restore
            element.style.width = windowObj.originalWidth + 'px';
            element.style.height = windowObj.originalHeight + 'px';
            element.style.left = windowObj.originalX + 'px';
            element.style.top = windowObj.originalY + 'px';
            windowObj.maximized = false;
        } else {
            // Maximize
            windowObj.originalWidth = element.offsetWidth;
            windowObj.originalHeight = element.offsetHeight;
            windowObj.originalX = element.offsetLeft;
            windowObj.originalY = element.offsetTop;
            
            element.style.width = 'calc(100vw - 40px)';
            element.style.height = 'calc(100vh - 60px)';
            element.style.left = '20px';
            element.style.top = '40px';
            windowObj.maximized = true;
        }
    }
    
    /**
     * Make a window draggable by its title bar
     * Classic Windows 95 behavior
     */
    makeWindowDraggable(windowObj) {
        const header = windowObj.element.querySelector('.window-header');
        let isDragging = false;
        let dragOffset = { x: 0, y: 0 };
        
        header.addEventListener('mousedown', (e) => {
            // Don't drag if clicking on window controls
            if (e.target.classList.contains('window-control')) return;
            
            isDragging = true;
            dragOffset.x = e.clientX - windowObj.x;
            dragOffset.y = e.clientY - windowObj.y;
            
            // Add visual feedback
            windowObj.element.style.opacity = '0.8';
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            windowObj.x = e.clientX - dragOffset.x;
            windowObj.y = e.clientY - dragOffset.y;
            
            // Keep window in bounds (account for menu bar height)
            const menuBarHeight = this.menuBar ? this.menuBar.offsetHeight : DESKTOP_LAYOUT.MENU_BAR_HEIGHT;
            windowObj.x = Math.max(0, Math.min(windowObj.x, window.innerWidth - 100));
            windowObj.y = Math.max(menuBarHeight, Math.min(windowObj.y, window.innerHeight - 100));
            
            windowObj.element.style.left = windowObj.x + 'px';
            windowObj.element.style.top = windowObj.y + 'px';
        });
        
        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                windowObj.element.style.opacity = '1';
            }
        });
    }
    
    /**
     * Focus a window (bring to front, make active)
     */
    focusWindow(windowObj) {
        // Check if windowObj is valid
        if (!windowObj || !windowObj.element) {
            console.log('🐕 focusWindow: Invalid window object!', windowObj);
            return;
        }
        
        // Remove active class from all windows
        if (this.windows) {
            this.windows.forEach(w => {
                if (w && w.element) {
                    w.element.classList.remove('active');
                }
            });
        }
        
        // Activate this window
        windowObj.element.classList.add('active');
        windowObj.element.style.zIndex = ++this.windowZIndex;
        this.activeWindow = windowObj;
        
        // Add focus animation
        windowObj.element.classList.add('focusing');
        setTimeout(() => {
            windowObj.element.classList.remove('focusing');
        }, 200);
        
        // Update taskbar
        this.updateTaskbarItemState(windowObj, true);
    }
    
    /**
     * Close a window
     */
    closeWindow(windowId) {
        console.log(`🐕 closeWindow called for ${windowId}`);
        const windowObj = this.windows.get(windowId);
        if (!windowObj) {
            console.log(`🐕 No window found for ID ${windowId}!`);
            return;
        }
        
        // Remove from DOM
        windowObj.element.remove();
        
        // Remove from taskbar
        this.removeTaskbarItem(windowObj);
        
        // Remove from minimized dock if minimized
        if (windowObj.minimized) {
            this.removeFromMinimizedDock(windowId);
        }
        
        // Remove from windows Map
        this.windows.delete(windowId);
        
        // Update active window
        if (this.activeWindow === windowObj) {
            this.activeWindow = this.windows.size > 0 ? Array.from(this.windows.values()).pop() : null;
            if (this.activeWindow) {
                this.focusWindow(this.activeWindow);
            }
        }
        
        console.log(`🐕 Closed ${windowObj.app.name}! Woof!`);
    }
    
    /**
     * Minimize a window (Mac OS 9 style - moves to dock)
     */
    minimizeWindow(windowId) {
        console.log(`🐕 minimizeWindow called for ${windowId}`);
        const windowObj = this.windows.get(windowId);
        if (!windowObj) {
            console.log(`🐕 No window found for minimize ID ${windowId}!`);
            return;
        }
        
        // Add minimize animation
        windowObj.element.classList.add('minimizing');
        
        setTimeout(() => {
            // Hide the window
            windowObj.element.style.display = 'none';
            windowObj.minimized = true;
            windowObj.element.classList.remove('minimizing');
            
            // Add to minimized dock
            this.addToMinimizedDock(windowObj);
            
            this.updateTaskbarItemState(windowObj, false);
            
            // If this was the active window, activate another
            if (this.activeWindow === windowObj) {
                const nextWindow = Array.from(this.windows.values()).find(w => !w.minimized && w !== windowObj);
                if (nextWindow) {
                    this.focusWindow(nextWindow);
                } else {
                    this.activeWindow = null;
                }
            }
        }, 200);
    }
    
    /**
     * Add window to minimized dock
     */
    addToMinimizedDock(windowObj) {
        const dock = document.getElementById('minimized-dock');
        if (!dock) return;
        
        const dockItem = document.createElement('div');
        dockItem.className = 'minimized-window';
        dockItem.id = 'minimized_' + windowObj.id;
        
        dockItem.innerHTML = `
            <div class="minimized-window-icon">${windowObj.app.icon}</div>
            <div class="minimized-window-title">${windowObj.app.name}</div>
        `;
        
        // Click to restore
        dockItem.addEventListener('click', () => {
            this.restoreWindow(windowObj.id);
        });
        
        dock.appendChild(dockItem);
        
        // Add appear animation
        dockItem.classList.add('appearing');
        setTimeout(() => {
            dockItem.classList.remove('appearing');
        }, 300);
    }
    
    /**
     * Remove window from minimized dock
     */
    removeFromMinimizedDock(windowId) {
        const dockItem = document.getElementById('minimized_' + windowId);
        if (dockItem) {
            dockItem.remove();
        }
    }
    
    /**
     * Restore a minimized window
     */
    restoreWindow(windowId) {
        const windowObj = this.windows.get(windowId);
        if (!windowObj) return;
        
        // Show the window
        windowObj.element.style.display = 'block';
        windowObj.minimized = false;
        
        // Remove from minimized dock
        this.removeFromMinimizedDock(windowId);
        
        this.focusWindow(windowObj);
    }
    
    
    /**
     * Deactivate all windows (when clicking desktop)
     */
    deactivateAllWindows() {
        if (this.windows) {
            this.windows.forEach(w => {
                w.element.classList.remove('active');
            });
        }
        this.activeWindow = null;
        
        // Update taskbar
        this.updateAllTaskbarItems();
    }
    
    /**
     * Switch to next window (Alt+Tab functionality)
     */
    switchToNextWindow() {
        if (!this.windows || this.windows.size === 0) return;
        
        const windowsArray = Array.from(this.windows.values());
        const currentIndex = this.activeWindow ? 
            windowsArray.findIndex(w => w === this.activeWindow) : -1;
        
        const nextIndex = (currentIndex + 1) % windowsArray.length;
        const nextWindow = windowsArray[nextIndex];
        
        if (nextWindow.minimized) {
            this.restoreWindow(nextWindow.id);
        } else {
            this.focusWindow(nextWindow);
        }
    }
    
    /* ========================================
       TASKBAR MANAGEMENT
       ======================================== */
    
    /**
     * Add a window to the taskbar
     */
    addTaskbarItem(windowObj) {
        // Skip taskbar in Mac-style interface (taskbar is hidden)
        if (!this.taskList || this.taskList.style.display === 'none') {
            return;
        }
        
        const taskItem = document.createElement('div');
        taskItem.className = 'task-item';
        taskItem.id = 'task_' + windowObj.id;
        
        taskItem.innerHTML = `
            <span class="task-icon">${windowObj.app.icon}</span>
            <span class="task-label">${windowObj.app.name}</span>
        `;
        
        // Click handler
        taskItem.addEventListener('click', () => {
            if (windowObj.minimized) {
                this.restoreWindow(windowObj.id);
            } else if (this.activeWindow === windowObj) {
                this.minimizeWindow(windowObj.id);
            } else {
                this.focusWindow(windowObj);
            }
        });
        
        this.taskList.appendChild(taskItem);
    }
    
    /**
     * Remove a window from the taskbar
     */
    removeTaskbarItem(windowObj) {
        // Skip taskbar in Mac-style interface (taskbar is hidden)
        if (!this.taskList || this.taskList.style.display === 'none') {
            return;
        }
        
        const taskItem = document.getElementById('task_' + windowObj.id);
        if (taskItem) {
            taskItem.remove();
        }
    }
    
    /**
     * Update taskbar item visual state
     */
    updateTaskbarItemState(windowObj, isActive) {
        // Skip taskbar in Mac-style interface (taskbar is hidden)
        if (!this.taskList || this.taskList.style.display === 'none') {
            return;
        }
        
        const taskItem = document.getElementById('task_' + windowObj.id);
        if (taskItem) {
            if (isActive) {
                taskItem.classList.add('active');
            } else {
                taskItem.classList.remove('active');
            }
        }
    }
    
    /**
     * Update all taskbar items
     */
    updateAllTaskbarItems() {
        // Skip taskbar in Mac-style interface (taskbar is hidden)
        if (!this.taskList || this.taskList.style.display === 'none') {
            return;
        }
        
        this.windows.forEach(w => {
            this.updateTaskbarItemState(w, w === this.activeWindow);
        });
    }
    
    /* ========================================
       APPLICATION SYSTEM - For adding new apps
       ======================================== */
    
    /**
     * Register an application with the OS
     * Apps call this to make themselves available
     */
    registerApplication(appId, appConfig) {
        this.apps[appId] = {
            id: appId,
            name: appConfig.name,
            icon: appConfig.icon,
            createContent: appConfig.createContent,
            defaultWidth: appConfig.defaultWidth || '400px',
            defaultHeight: appConfig.defaultHeight || '300px',
            singleInstance: appConfig.singleInstance || false
        };
        
        console.log(`🐕 Registered app: ${appConfig.name}`);
        
        // Refresh start menu and Apple menu
        this.populateStartMenu();
        if (this.appleDropdown) {
            this.populateAppleMenu();
        }
    }
    
    /**
     * Register built-in applications
     * These are the apps that come with TwigOS
     */
    registerBuiltInApps() {
        // Notes App
        this.registerApplication('notes', {
            name: 'TwigNotes',
            icon: '📝',
            defaultWidth: '500px',
            defaultHeight: '400px',
            singleInstance: true,
            createContent: this.createNotesApp.bind(this)
        });
        
        // File Explorer App
        this.registerApplication('fileexplorer', {
            name: 'File Explorer',
            icon: '📁',
            defaultWidth: '600px',
            defaultHeight: '450px',
            singleInstance: true,
            createContent: this.createFileExplorerApp.bind(this)
        });
        
        // Chihuahua Pet App
        this.registerApplication('chipet', {
            name: 'ChiPet',
            icon: '<img src="photos/mouse_cursor.png" alt="Mouse Cursor" style="width: 32px; height: 32px; object-fit: contain;">',
            defaultWidth: '350px',
            defaultHeight: '450px',
            singleInstance: true,
            createContent: this.createChiPetApp.bind(this)
        });
        
        // TwigPaint App
        this.registerApplication('paint', {
            name: 'TwigPaint',
            icon: '🎨',
            defaultWidth: '800px',
            defaultHeight: '600px',
            singleInstance: true,
            createContent: this.createPaintApp.bind(this)
        });
        
        // System Preferences
        this.registerApplication('preferences', {
            name: 'System Preferences',
            icon: '⚙️',
            defaultWidth: '500px',
            defaultHeight: '400px',
            singleInstance: true,
            createContent: this.createSystemPreferencesApp.bind(this)
        });
        
        // About TwigOS
        this.registerApplication('about', {
            name: 'About TwigOS',
            icon: 'ℹ️',
            defaultWidth: '400px',
            defaultHeight: '300px',
            singleInstance: true,
            createContent: this.createAboutApp.bind(this)
        });
        
        // What I Love - Twig's personal note
        this.registerApplication('whatilove', {
            name: 'What I Love',
            icon: '📝',
            defaultWidth: '500px',
            defaultHeight: '400px',
            singleInstance: true,
            createContent: this.createWhatILoveApp.bind(this)
        });
        
        // Photo Viewer - Browse Twig's photos
        this.registerApplication('photoviewer', {
            name: 'Photo Viewer',
            icon: '📷',
            defaultWidth: '800px',
            defaultHeight: '600px',
            singleInstance: true,
            createContent: this.createPhotoViewerApp.bind(this)
        });
        
        // Puppy Love - Dating app for Twig and Jojoto
        this.registerApplication('puppylove', {
            name: 'Puppy Love',
            icon: '💖',
            defaultWidth: '400px',
            defaultHeight: '600px',
            singleInstance: true,
            createContent: this.createPuppyLoveApp.bind(this)
        });
        
        // Terminal - Chihuahua command line interface
        this.registerApplication('terminal', {
            name: 'TwigTerminal',
            icon: '⚡',
            defaultWidth: '600px',
            defaultHeight: '400px',
            singleInstance: false,
            createContent: this.createTerminalApp.bind(this)
        });
        
        // Snake Game - Twig's Treat Hunt
        this.registerApplication('snake', {
            name: 'Twig\'s Treat Hunt',
            icon: '🐍',
            defaultWidth: '520px',
            defaultHeight: '720px',
            singleInstance: false,
            createContent: this.createSnakeGameApp.bind(this)
        });
        
        // TwigShop - Chihuahua Fashion Store
        this.registerApplication('twigshop', {
            name: 'TwigShop',
            icon: '🛍️',
            defaultWidth: '800px',
            defaultHeight: '600px',
            singleInstance: false,
            createContent: this.createTwigShopApp.bind(this)
        });
    }
    
    /* ========================================
       BUILT-IN APPLICATIONS
       These are sample apps to show how to add functionality
       ======================================== */
    
    /**
     * Create Notes application content
     */
    createNotesApp(contentArea, windowId) {
        contentArea.innerHTML = `
            <div style="display: flex; flex-direction: column; height: 100%; background: white;">
                <div style="background: #C0C0C0; padding: 4px; border-bottom: 1px solid #808080; display: flex; gap: 4px;">
                    <button onclick="TwigOS.saveNote('${windowId}')" style="padding: 2px 8px; font-size: 11px;">Save</button>
                    <button onclick="TwigOS.clearNote('${windowId}')" style="padding: 2px 8px; font-size: 11px;">Clear</button>
                    <span style="margin-left: auto; font-size: 10px; color: #666;">🐕 Woof! Type your notes here!</span>
                </div>
                <textarea id="notes-text-${windowId}" style="flex: 1; border: none; padding: 8px; font-family: 'Courier New', monospace; font-size: 12px; resize: none; outline: none;" placeholder="Start typing your notes here... Woof! 🐕"></textarea>
            </div>
        `;
        
        // Load saved notes or create default note
        const savedNotes = localStorage.getItem('twigos-notes');
        if (savedNotes) {
            document.getElementById(`notes-text-${windowId}`).value = savedNotes;
        } else {
            // Create default note for Twig
            const defaultNote = "I'm twig and i love cheese, cuddles and jojoto";
            document.getElementById(`notes-text-${windowId}`).value = defaultNote;
            localStorage.setItem('twigos-notes', defaultNote);
        }
    }
    
    /**
     * Create Chihuahua Pet application content
     */
    createChiPetApp(contentArea, windowId) {
        contentArea.innerHTML = `
            <div style="display: flex; flex-direction: column; height: 100%; background: linear-gradient(135deg, #E8F4FD 0%, #F0F8FF 100%); font-family: 'Monaco', monospace;">
                <!-- Header -->
                <div style="background: #C0C0C0; border-bottom: 1px solid #808080; padding: 8px; text-align: center; font-weight: bold; font-size: 12px;">
                    🐕 ChiPet - Virtual Pet Simulator
                </div>
                
                <!-- Main Content Area -->
                <div style="flex: 1; display: flex; padding: 15px; gap: 15px;">
                    <!-- Pet Display Area -->
                    <div style="flex: 1; display: flex; flex-direction: column; align-items: center;">
                        <!-- Pet Animation Container -->
                        <div id="pet-container-${windowId}" style="width: 200px; height: 200px; border: 3px inset #C0C0C0; background: linear-gradient(45deg, #FFFFFF 0%, #F8F8F8 100%); display: flex; align-items: center; justify-content: center; position: relative; margin-bottom: 15px; border-radius: 8px; box-shadow: inset 2px 2px 4px rgba(0,0,0,0.1);">
                            <div id="pet-display-${windowId}" style="position: relative; transition: all 0.3s ease;">
                                <img src="photos/mouse_cursor.png" alt="Mouse Cursor" style="width: 120px; height: 120px; object-fit: contain; filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.2));">
                                <div id="pet-outfit-${windowId}" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 60px; pointer-events: none;"></div>
                            </div>
                            
                            <!-- Floating hearts animation -->
                            <div id="hearts-container-${windowId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; overflow: hidden;"></div>
                            
                            <!-- Pet status indicator -->
                            <div id="pet-status-${windowId}" style="position: absolute; bottom: 5px; right: 5px; font-size: 20px; opacity: 0.7;"></div>
                        </div>
                        
                        <!-- Pet Stats -->
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 200px; margin-bottom: 15px;">
                            <div style="background: white; border: 2px inset #C0C0C0; padding: 10px; text-align: center; border-radius: 4px;">
                                <div style="font-size: 10px; color: #666; margin-bottom: 4px;">❤️ Happiness</div>
                                <div style="background: #E0E0E0; height: 8px; border-radius: 4px; overflow: hidden;">
                                    <div id="happiness-bar-${windowId}" style="background: linear-gradient(90deg, #FF6B6B 0%, #FF8E8E 100%); height: 100%; width: 85%; transition: width 0.5s ease;"></div>
                                </div>
                                <div style="font-size: 11px; font-weight: bold; margin-top: 4px;">
                                    <span id="happiness-${windowId}">85</span>%
                                </div>
                            </div>
                            <div style="background: white; border: 2px inset #C0C0C0; padding: 10px; text-align: center; border-radius: 4px;">
                                <div style="font-size: 10px; color: #666; margin-bottom: 4px;">⚡ Energy</div>
                                <div style="background: #E0E0E0; height: 8px; border-radius: 4px; overflow: hidden;">
                                    <div id="energy-bar-${windowId}" style="background: linear-gradient(90deg, #4ECDC4 0%, #44A08D 100%); height: 100%; width: 70%; transition: width 0.5s ease;"></div>
                                </div>
                                <div style="font-size: 11px; font-weight: bold; margin-top: 4px;">
                                    <span id="energy-${windowId}">70</span>%
                                </div>
                            </div>
                        </div>
                        
                        <!-- Pet Message -->
                        <div style="background: white; border: 2px inset #C0C0C0; padding: 12px; border-radius: 4px; min-height: 40px; display: flex; align-items: center; justify-content: center;">
                            <div id="pet-message-${windowId}" style="font-size: 11px; color: #333; text-align: center;">🖱️ Mouse cursor is ready for adventures!</div>
                        </div>
                    </div>
                    
                    <!-- Action Buttons -->
                    <div style="width: 150px; display: flex; flex-direction: column; gap: 8px;">
                        <div style="font-size: 10px; color: #666; margin-bottom: 5px; text-align: center;">Actions</div>
                        
                        <button id="feed-btn-${windowId}" onclick="TwigOS.feedPet('${windowId}')" class="pet-action-btn" style="background: linear-gradient(135deg, #FFD93D 0%, #FFB347 100%);">
                            🍖 Feed
                        </button>
                        
                        <button id="play-btn-${windowId}" onclick="TwigOS.playWithPet('${windowId}')" class="pet-action-btn" style="background: linear-gradient(135deg, #6BCF7F 0%, #4ECDC4 100%);">
                            🎾 Play
                        </button>
                        
                        <button id="sleep-btn-${windowId}" onclick="TwigOS.petSleep('${windowId}')" class="pet-action-btn" style="background: linear-gradient(135deg, #A8E6CF 0%, #88D8C0 100%);">
                            😴 Sleep
                        </button>
                        
                        <button id="dress-btn-${windowId}" onclick="TwigOS.dressUpPet('${windowId}')" class="pet-action-btn" style="background: linear-gradient(135deg, #FF9A9E 0%, #FECFEF 100%);">
                            👕 Dress Up
                        </button>
                        
                        <button id="train-btn-${windowId}" onclick="TwigOS.trainPet('${windowId}')" class="pet-action-btn" style="background: linear-gradient(135deg, #DDA0DD 0%, #E6E6FA 100%);">
                            🎯 Train
                        </button>
                        
                        <button id="explore-btn-${windowId}" onclick="TwigOS.exploreWithPet('${windowId}')" class="pet-action-btn" style="background: linear-gradient(135deg, #87CEEB 0%, #B0E0E6 100%);">
                            🗺️ Explore
                        </button>
                    </div>
                </div>
                
                <!-- Pet Stats History -->
                <div style="background: white; border-top: 1px solid #C0C0C0; padding: 8px; font-size: 10px; color: #666;">
                    <div style="display: flex; justify-content: space-between;">
                        <span>Level: <span id="pet-level-${windowId}">1</span></span>
                        <span>Experience: <span id="pet-exp-${windowId}">0</span>/100</span>
                        <span>Days: <span id="pet-days-${windowId}">1</span></span>
                    </div>
                </div>
            </div>
        `;
        
        // Add CSS for pet action buttons
        const style = document.createElement('style');
        style.textContent = `
            .pet-action-btn {
                padding: 12px 8px;
                font-size: 11px;
                font-weight: bold;
                border: 2px outset #C0C0C0;
                border-radius: 6px;
                cursor: pointer;
                transition: all 0.2s ease;
                color: #333;
                text-shadow: 1px 1px 1px rgba(255,255,255,0.5);
                box-shadow: 2px 2px 4px rgba(0,0,0,0.1);
            }
            .pet-action-btn:hover {
                transform: translateY(-2px);
                box-shadow: 3px 3px 6px rgba(0,0,0,0.2);
            }
            .pet-action-btn:active {
                transform: translateY(0);
                border-style: inset;
                box-shadow: 1px 1px 2px rgba(0,0,0,0.2);
            }
            .pet-action-btn:disabled {
                opacity: 0.5;
                cursor: not-allowed;
                transform: none;
            }
        `;
        document.head.appendChild(style);
        
        // Initialize pet data
        this.initializePetData(windowId);
        
        // Start pet idle animation
        this.startPetIdleAnimation(windowId);
    }
    
    /**
     * Create File Explorer application content
     */
    createFileExplorerApp(contentArea, windowId) {
        // Initialize file system data
        this.initializeFileSystem();
        
        contentArea.innerHTML = `
            <div id="fileexplorer-${windowId}" style="display: flex; flex-direction: column; height: 100%; background: #C0C0C0; font-family: 'MS Sans Serif', sans-serif; font-size: 11px;">
                <!-- Toolbar -->
                <div style="background: #C0C0C0; border-bottom: 1px solid #808080; padding: 4px; display: flex; align-items: center; gap: 4px;">
                    <button id="back-btn-${windowId}" onclick="TwigOS.navigateBack('${windowId}')" style="${this.getToolbarButtonStyle()}" disabled>◀</button>
                    <button id="forward-btn-${windowId}" onclick="TwigOS.navigateForward('${windowId}')" style="${this.getToolbarButtonStyle()}" disabled>▶</button>
                    <button id="up-btn-${windowId}" onclick="TwigOS.navigateUp('${windowId}')" style="${this.getToolbarButtonStyle()}">🔼</button>
                    <button onclick="TwigOS.navigateHome('${windowId}')" style="${this.getToolbarButtonStyle()}">🏠</button>
                    <div style="width: 1px; height: 18px; background: #808080; margin: 0 4px;"></div>
                    <button onclick="TwigOS.toggleView('${windowId}')" style="${this.getToolbarButtonStyle()}">📋</button>
                    <button onclick="TwigOS.refreshExplorer('${windowId}')" style="${this.getToolbarButtonStyle()}">🔄</button>
                </div>
                
                <!-- Address Bar -->
                <div style="background: #C0C0C0; border-bottom: 1px solid #808080; padding: 4px; display: flex; align-items: center; gap: 4px;">
                    <span style="font-size: 10px;">Address:</span>
                    <input id="address-bar-${windowId}" type="text" value="C:\\Desktop" readonly style="flex: 1; border: 1px inset #C0C0C0; padding: 2px 4px; font-size: 11px; background: white;">
                </div>
                
                <!-- Main Content Area -->
                <div style="flex: 1; display: flex; background: white;">
                    <!-- Folder Tree -->
                    <div id="folder-tree-${windowId}" style="width: 200px; border-right: 1px solid #808080; background: white; overflow-y: auto; padding: 4px;">
                        <div style="font-size: 10px; color: #666; margin-bottom: 4px;">🐕 ChihuahuaBook</div>
                    </div>
                    
                    <!-- Splitter -->
                    <div style="width: 4px; background: #C0C0C0; cursor: ew-resize; border-left: 1px solid #DFDFDF; border-right: 1px solid #808080;"></div>
                    
                    <!-- File List -->
                    <div id="file-list-${windowId}" style="flex: 1; overflow: auto; background: white;">
                        <!-- Files will be populated here -->
                    </div>
                </div>
                
                <!-- Status Bar -->
                <div id="status-bar-${windowId}" style="background: #C0C0C0; border-top: 1px solid #DFDFDF; padding: 2px 8px; font-size: 10px; color: #666;">
                    Ready • 0 items selected
                </div>
            </div>
        `;
        
        // Initialize explorer state
        this.initializeExplorerState(windowId);
        
        // Build folder tree
        this.buildFolderTree(windowId);
        
        // Navigate to initial location
        this.navigateToPath(windowId, 'Desktop');
        
        // Setup context menu
        this.setupExplorerContextMenu(windowId);
    }
    
    /**
     * Create TwigPaint application content
     */
    createPaintApp(contentArea, windowId) {
        contentArea.style.overflow = 'hidden';
        contentArea.style.padding = '0';
        
        contentArea.innerHTML = `
            <div id="paint-app-${windowId}" style="display: flex; flex-direction: column; height: 100%; background: #C0C0C0; font-family: 'MS Sans Serif', sans-serif; font-size: 11px;">
                <!-- Menu Bar -->
                <div style="background: #C0C0C0; border-bottom: 1px solid #808080; padding: 2px 4px; display: flex; align-items: center; gap: 8px;">
                    <span style="padding: 4px 8px; cursor: pointer;" onmouseover="this.style.background='#E0E0E0'" onmouseout="this.style.background='transparent'">File</span>
                    <span style="padding: 4px 8px; cursor: pointer;" onmouseover="this.style.background='#E0E0E0'" onmouseout="this.style.background='transparent'">Edit</span>
                    <span style="padding: 4px 8px; cursor: pointer;" onmouseover="this.style.background='#E0E0E0'" onmouseout="this.style.background='transparent'">View</span>
                    <span style="padding: 4px 8px; cursor: pointer;" onmouseover="this.style.background='#E0E0E0'" onmouseout="this.style.background='transparent'">Image</span>
                    <span style="padding: 4px 8px; cursor: pointer;" onmouseover="this.style.background='#E0E0E0'" onmouseout="this.style.background='transparent'">Options</span>
                    <span style="padding: 4px 8px; cursor: pointer;" onmouseover="this.style.background='#E0E0E0'" onmouseout="this.style.background='transparent'">Help</span>
                </div>
                
                <!-- Main Content Area -->
                <div style="flex: 1; display: flex; background: #C0C0C0;">
                    <!-- Tool Palette -->
                    <div id="tool-palette-${windowId}" style="width: 60px; background: #C0C0C0; border-right: 1px solid #808080; padding: 4px; display: grid; grid-template-columns: 1fr 1fr; gap: 2px;">
                        <!-- Tools will be populated here -->
                    </div>
                    
                    <!-- Canvas and Color Area -->
                    <div style="flex: 1; display: flex; flex-direction: column;">
                        <!-- Tool Options Bar -->
                        <div id="tool-options-${windowId}" style="background: #C0C0C0; border-bottom: 1px solid #808080; padding: 4px; display: flex; align-items: center; gap: 8px; min-height: 32px;">
                            <div style="display: flex; align-items: center; gap: 4px;">
                                <span style="font-size: 10px;">Size:</span>
                                <div id="size-options-${windowId}" style="display: flex; gap: 2px;">
                                    <!-- Size options will be populated here -->
                                </div>
                            </div>
                        </div>
                        
                        <!-- Canvas Area -->
                        <div style="flex: 1; display: flex; justify-content: center; align-items: center; background: #808080; padding: 8px;">
                            <div style="background: white; border: 2px inset #C0C0C0; display: flex; justify-content: center; align-items: center;">
                                <canvas id="paint-canvas-${windowId}" width="640" height="480" style="display: block; cursor: crosshair; background: white;"></canvas>
                            </div>
                        </div>
                        
                        <!-- Color Palette -->
                        <div style="background: #C0C0C0; border-top: 1px solid #DFDFDF; padding: 4px;">
                            <!-- Current Colors Display -->
                            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                                <div style="display: flex; gap: 2px;">
                                    <div id="current-color-1-${windowId}" style="width: 24px; height: 24px; border: 2px inset #C0C0C0; background: #000000; cursor: pointer;" title="Primary Color"></div>
                                    <div id="current-color-2-${windowId}" style="width: 24px; height: 24px; border: 2px inset #C0C0C0; background: #FFFFFF; cursor: pointer;" title="Secondary Color"></div>
                                </div>
                                <span style="font-size: 10px; color: #666;">Left: Primary | Right: Secondary</span>
                            </div>
                            
                            <!-- Color Swatches -->
                            <div id="color-palette-${windowId}" style="display: grid; grid-template-columns: repeat(8, 1fr); gap: 1px; max-width: 200px;">
                                <!-- Colors will be populated here -->
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Status Bar -->
                <div id="status-bar-${windowId}" style="background: #C0C0C0; border-top: 1px solid #DFDFDF; padding: 2px 8px; font-size: 10px; color: #666; display: flex; justify-content: space-between; align-items: center;">
                    <span id="status-text-${windowId}">Woof! Ready to paint! 🐕</span>
                    <div style="display: flex; gap: 8px;">
                        <button onclick="TwigOS.undoPaint('${windowId}')" style="${this.getPaintButtonStyle()}" title="Undo">↶</button>
                        <button onclick="TwigOS.redoPaint('${windowId}')" style="${this.getPaintButtonStyle()}" title="Redo">↷</button>
                        <button onclick="TwigOS.savePainting('${windowId}')" style="${this.getPaintButtonStyle()}" title="Save">💾</button>
                        <button onclick="TwigOS.clearCanvas('${windowId}')" style="${this.getPaintButtonStyle()}" title="Clear">🗑️</button>
                    </div>
                </div>
            </div>
        `;
        
        // Initialize paint application
        this.initializePaintApp(windowId);
    }

    /**
     * Create System Preferences application content
     */
    createSystemPreferencesApp(contentArea, windowId) {
        contentArea.innerHTML = `
            <div style="padding: 20px; background: white; height: 100%; overflow-y: auto;">
                <h2 style="margin: 0 0 20px 0; font-size: 16px; color: #000;">System Preferences</h2>
                
                <div style="margin-bottom: 20px;">
                    <h3 style="margin: 0 0 10px 0; font-size: 14px;">Desktop & Screen Saver</h3>
                    <div style="background: #F0F0F0; border: 1px solid #C0C0C0; padding: 15px;">
                        <div style="margin-bottom: 10px;">
                            <label style="font-size: 12px; display: block; margin-bottom: 5px;">Wallpaper Theme:</label>
                            <select id="wallpaper-theme-${windowId}" style="width: 200px; padding: 4px; font-size: 11px;" onchange="TwigOS.updateWallpaperOptions('${windowId}')">
                                <option value="default">Default (Classic)</option>
                                <option value="twig-pics">Twig Pics</option>
                                <option value="twigs-art">Twig's Art</option>
                                <option value="twigs-gf-jojoto">Twig's GF & Jojoto</option>
                                <option value="platinum">Platinum</option>
                                <option value="graphite">Graphite</option>
                            </select>
                        </div>
                        <div id="wallpaper-file-selector-${windowId}" style="margin-bottom: 10px; display: none;">
                            <label style="font-size: 12px; display: block; margin-bottom: 5px;">Select Photo:</label>
                            <select id="wallpaper-file-${windowId}" style="width: 200px; padding: 4px; font-size: 11px;">
                                <option value="">Choose a photo...</option>
                            </select>
                        </div>
                        <button onclick="TwigOS.changeWallpaper('${windowId}')" style="padding: 4px 12px; font-size: 11px;">Apply</button>
                    </div>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <h3 style="margin: 0 0 10px 0; font-size: 14px;">General</h3>
                    <div style="background: #F0F0F0; border: 1px solid #C0C0C0; padding: 15px;">
                        <div style="margin-bottom: 10px;">
                            <label style="font-size: 12px; display: block; margin-bottom: 5px;">
                                <input type="checkbox" id="animations-enabled-${windowId}" checked> Enable Animations
                            </label>
                        </div>
                        <div style="margin-bottom: 10px;">
                            <label style="font-size: 12px; display: block; margin-bottom: 5px;">
                                <input type="checkbox" id="sounds-enabled-${windowId}"> Enable System Sounds
                            </label>
                        </div>
                        <button onclick="TwigOS.savePreferences('${windowId}')" style="padding: 4px 12px; font-size: 11px;">Save Preferences</button>
                    </div>
                </div>
                
                <div style="margin-bottom: 20px;">
                    <h3 style="margin: 0 0 10px 0; font-size: 14px;">About TwigOS</h3>
                    <div style="background: #F0F0F0; border: 1px solid #C0C0C0; padding: 15px;">
                        <div style="font-size: 11px; line-height: 1.4;">
                            <div><strong>Version:</strong> 1.0.0</div>
                            <div><strong>Theme:</strong> Chihuahua Classic</div>
                            <div><strong>Build:</strong> Web Browser Edition</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Load saved preferences
        this.loadPreferences(windowId);
    }
    
    /**
     * Create What I Love application content
     */
    createWhatILoveApp(contentArea, windowId) {
        contentArea.innerHTML = `
            <div style="display: flex; flex-direction: column; height: 100%; background: white;">
                <div style="background: #C0C0C0; padding: 4px; border-bottom: 1px solid #808080; display: flex; gap: 4px;">
                    <button onclick="TwigOS.saveWhatILove('${windowId}')" style="padding: 2px 8px; font-size: 11px;">Save</button>
                    <button onclick="TwigOS.clearWhatILove('${windowId}')" style="padding: 2px 8px; font-size: 11px;">Clear</button>
                    <span style="margin-left: auto; font-size: 10px; color: #666;">🐕 Twig's personal thoughts!</span>
                </div>
                <textarea id="whatilove-text-${windowId}" style="flex: 1; border: none; padding: 8px; font-family: 'Courier New', monospace; font-size: 12px; resize: none; outline: none;" placeholder="Write what you love here... Woof! 🐕">I'm twig and i love cheese, cuddles and jojoto</textarea>
            </div>
        `;
        
        // Load saved content
        const savedContent = localStorage.getItem('twigos-whatilove');
        if (savedContent) {
            document.getElementById(`whatilove-text-${windowId}`).value = savedContent;
        }
    }
    
    /**
     * Create Photo Viewer application content
     */
    createPhotoViewerApp(contentArea, windowId) {
        contentArea.innerHTML = `
            <div style="display: flex; flex-direction: column; height: 100%; background: white;">
                <div style="background: #C0C0C0; padding: 4px; border-bottom: 1px solid #808080; display: flex; gap: 4px; align-items: center;">
                    <span style="font-size: 11px; color: #666;">📷 Photo Viewer</span>
                    <button onclick="TwigOS.refreshPhotoViewer('${windowId}')" style="padding: 2px 8px; font-size: 11px;">Refresh</button>
                    <span style="margin-left: auto; font-size: 10px; color: #666;">🐕 Browse Twig's photos!</span>
                </div>
                
                <div style="display: flex; height: calc(100% - 30px);">
                    <!-- Folder List -->
                    <div style="width: 200px; border-right: 1px solid #C0C0C0; background: #F0F0F0; overflow-y: auto;">
                        <div style="padding: 8px; font-size: 12px; font-weight: bold; border-bottom: 1px solid #C0C0C0;">Folders</div>
                        <div id="photo-folders-${windowId}" style="padding: 4px;">
                            <div class="photo-folder" data-folder="twig_pics" onclick="TwigOS.loadPhotoFolder('${windowId}', 'twig_pics')" style="padding: 8px; cursor: pointer; border-bottom: 1px solid #E0E0E0;">
                                📸 Twig Pics (12 photos)
                            </div>
                            <div class="photo-folder" data-folder="twigs_art" onclick="TwigOS.loadPhotoFolder('${windowId}', 'twigs_art')" style="padding: 8px; cursor: pointer; border-bottom: 1px solid #E0E0E0;">
                                🎨 Twig's Art (8 photos)
                            </div>
                            <div class="photo-folder" data-folder="twigs_gf_jojoto" onclick="TwigOS.loadPhotoFolder('${windowId}', 'twigs_gf_jojoto')" style="padding: 8px; cursor: pointer; border-bottom: 1px solid #E0E0E0;">
                                💕 Twig's GF & Jojoto (2 photos)
                            </div>
                        </div>
                    </div>
                    
                    <!-- Photo Grid -->
                    <div style="flex: 1; padding: 10px; overflow-y: auto;">
                        <div id="photo-grid-${windowId}" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px;">
                            <div style="text-align: center; color: #666; padding: 20px;">
                                Select a folder to view photos
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Load default folder
        this.loadPhotoFolder(windowId, 'twig_pics');
    }
    
    /**
     * Create About TwigOS application content
     */
    createAboutApp(contentArea, windowId) {
        contentArea.innerHTML = `
            <div style="text-align: center; padding: 16px; font-family: 'Monaco', monospace;">
                <div style="margin-bottom: 8px;">
                    <img src="photos/mouse_cursor.png" alt="Mouse Cursor" style="width: 64px; height: 64px; object-fit: contain; filter: drop-shadow(1px 1px 1px rgba(0,0,0,0.3));">
                </div>
                <div style="font-size: 18px; font-weight: bold; margin-bottom: 4px; color: #000000;">TwigOS v1.0</div>
                <div style="font-size: 12px; margin-bottom: 16px; color: #666666;">The Chihuahua-Powered Operating System</div>
                
                <div style="text-align: left; background: #FFFFFF; border: 1px solid #999999; padding: 12px; margin: 16px 0; font-size: 11px; line-height: 1.4;">
                    <div style="font-weight: bold; margin-bottom: 8px;">System Information:</div>
                    <div style="margin-bottom: 4px;">• OS Version: TwigOS v1.0</div>
                    <div style="margin-bottom: 4px;">• Architecture: Chihuahua-based</div>
                    <div style="margin-bottom: 4px;">• Memory: Unlimited puppy love</div>
                    <div style="margin-bottom: 4px;">• Storage: Your browser's heart</div>
                    <div style="margin-bottom: 8px;">• Network: Connected to the doghouse</div>
                    
                    <div style="font-weight: bold; margin-bottom: 8px;">Features:</div>
                    <div style="margin-bottom: 4px;">• Authentic Mac OS 9 experience</div>
                    <div style="margin-bottom: 4px;">• Classic window management</div>
                    <div style="margin-bottom: 4px;">• Built-in applications</div>
                    <div style="margin-bottom: 4px;">• Persistent storage</div>
                    <div style="margin-bottom: 8px;">• Resizable windows</div>
                    
                    <div style="font-style: italic; color: #666666;">Woof! Thanks for using TwigOS! 🐕</div>
                </div>
                
                <div style="font-size: 10px; color: #999999; margin-top: 16px;">
                    Copyright © 2024 Chihuahua Computing Corp.<br>
                    All barks reserved.
                </div>
            </div>
        `;
    }
    
    /**
     * Create Puppy Love dating application content
     */
    createPuppyLoveApp(contentArea, windowId) {
        contentArea.innerHTML = `
            <div style="display: flex; flex-direction: column; height: 100%; background: linear-gradient(135deg, #FFB6C1, #FFC0CB); font-family: 'Monaco', monospace;">
                <!-- Header -->
                <div style="background: linear-gradient(135deg, #FF69B4, #FF1493); color: white; padding: 8px; text-align: center; font-weight: bold; border-bottom: 2px solid #FF1493;">
                    💖 Puppy Love 💖
                    <div style="font-size: 10px; font-weight: normal; margin-top: 2px;">Find your perfect chihuahua match!</div>
                </div>
                
                <!-- Main Content -->
                <div id="puppylove-content-${windowId}" style="flex: 1; padding: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                    <!-- Profile Card -->
                    <div id="profile-card-${windowId}" style="width: 300px; background: white; border-radius: 15px; box-shadow: 0 4px 12px rgba(0,0,0,0.2); overflow: hidden; position: relative;">
                        <!-- Profile Image -->
                        <div style="height: 300px; background: url('photos/twigs_gf_jojoto/IMG_3932.jpeg') center/cover; position: relative;">
                            <div style="position: absolute; top: 15px; left: 15px; background: rgba(255,255,255,0.9); padding: 4px 8px; border-radius: 10px; font-size: 11px;">
                                💖 Perfect Match!
                            </div>
                        </div>
                        
                        <!-- Profile Info -->
                        <div style="padding: 20px; text-align: center;">
                            <div style="font-size: 18px; font-weight: bold; margin-bottom: 8px; color: #FF1493;">
                                Jojoto ✨
                            </div>
                            <div style="color: #666; font-size: 12px; margin-bottom: 12px;">
                                2 years old • Chihuahua Mix
                            </div>
                            <div style="background: #FFF0F5; padding: 10px; border-radius: 8px; font-size: 11px; color: #333; margin-bottom: 15px;">
                                "I love long walks, cheese treats, and cuddles! Looking for my forever chihuahua companion! 🥰"
                            </div>
                            
                            <!-- Match Buttons -->
                            <div style="display: flex; gap: 15px; justify-content: center;">
                                <button id="marry-btn-${windowId}" onclick="TwigOS.handlePuppyLoveChoice('${windowId}', 'marry')" 
                                        style="background: #FF69B4; color: white; border: none; padding: 12px 20px; border-radius: 25px; font-size: 12px; font-weight: bold; cursor: pointer; transition: all 0.2s;">
                                    💍 Marry
                                </button>
                                <button id="marryyyyy-btn-${windowId}" onclick="TwigOS.handlePuppyLoveChoice('${windowId}', 'marryyyyy')" 
                                        style="background: #FF1493; color: white; border: none; padding: 12px 20px; border-radius: 25px; font-size: 12px; font-weight: bold; cursor: pointer; transition: all 0.2s;">
                                    💖 Marryyyyy!
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <!-- View Profile Buttons -->
                    <div style="margin-top: 20px; display: flex; gap: 10px;">
                        <button onclick="TwigOS.showTwigProfile('${windowId}')" 
                                style="background: #87CEEB; color: white; border: none; padding: 8px 16px; border-radius: 15px; font-size: 11px; cursor: pointer;">
                            🐕 View Twig's Profile
                        </button>
                        <button onclick="TwigOS.showJojotoProfile('${windowId}')" 
                                style="background: #DDA0DD; color: white; border: none; padding: 8px 16px; border-radius: 15px; font-size: 11px; cursor: pointer;">
                            💕 View Jojoto's Profile
                        </button>
                    </div>
                </div>
                
                <!-- Chat Interface (hidden initially) -->
                <div id="chat-interface-${windowId}" style="display: none; flex: 1; flex-direction: column;">
                    <div style="flex: 1; padding: 15px; background: white; overflow-y: auto;">
                        <div id="chat-messages-${windowId}" style="display: flex; flex-direction: column; gap: 10px;">
                            <!-- Chat messages will appear here -->
                        </div>
                    </div>
                    
                    <!-- Chat Input -->
                    <div style="padding: 15px; background: #F0F0F0; border-top: 1px solid #DDD;">
                        <div style="display: flex; gap: 10px;">
                            <input id="chat-input-${windowId}" type="text" placeholder="Type a message..." 
                                   style="flex: 1; padding: 8px 12px; border: 1px solid #CCC; border-radius: 20px; font-size: 12px;" 
                                   onkeypress="if(event.key==='Enter') TwigOS.sendChatMessage('${windowId}')">
                            <button onclick="TwigOS.sendChatMessage('${windowId}')" 
                                    style="background: #FF69B4; color: white; border: none; padding: 8px 16px; border-radius: 20px; font-size: 12px; cursor: pointer;">
                                Send 💖
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Add hover effects to buttons
        setTimeout(() => {
            const marryBtn = document.getElementById(`marry-btn-${windowId}`);
            const marriyyBtn = document.getElementById(`marryyyyy-btn-${windowId}`);
            
            if (marryBtn) {
                marryBtn.addEventListener('mouseenter', () => {
                    marryBtn.style.transform = 'scale(1.1)';
                    marryBtn.style.boxShadow = '0 4px 8px rgba(255,105,180,0.4)';
                });
                marryBtn.addEventListener('mouseleave', () => {
                    marryBtn.style.transform = 'scale(1)';
                    marryBtn.style.boxShadow = 'none';
                });
            }
            
            if (marriyyBtn) {
                marriyyBtn.addEventListener('mouseenter', () => {
                    marriyyBtn.style.transform = 'scale(1.1)';
                    marriyyBtn.style.boxShadow = '0 4px 8px rgba(255,20,147,0.4)';
                });
                marriyyBtn.addEventListener('mouseleave', () => {
                    marriyyBtn.style.transform = 'scale(1)';
                    marriyyBtn.style.boxShadow = 'none';
                });
            }
        }, 100);
    }
    
    /**
     * Create Terminal application content
     */
    createTerminalApp(contentArea, windowId) {
        contentArea.innerHTML = `
            <div style="display: flex; flex-direction: column; height: 100%; background: #000000; color: #00FF00; font-family: 'Courier New', monospace; font-size: 12px;">
                <!-- Terminal Header -->
                <div style="background: #333333; color: #FFFFFF; padding: 4px 8px; border-bottom: 1px solid #555555; font-size: 11px;">
                    🐕 TwigTerminal v1.0 - Chihuahua Command Interface
                </div>
                
                <!-- Terminal Output -->
                <div id="terminal-output-${windowId}" style="flex: 1; padding: 8px; overflow-y: auto; white-space: pre-wrap;">Welcome to TwigTerminal! 🐕
A specialized command line interface for chihuahua needs.
Type 'help' to see available commands.

twig@twigos:~$ </div>
                
                <!-- Terminal Input -->
                <div style="background: #111111; padding: 8px; border-top: 1px solid #333333; display: flex; align-items: center;">
                    <span style="color: #00FF00; margin-right: 8px;">twig@twigos:~$</span>
                    <input id="terminal-input-${windowId}" type="text" 
                           style="flex: 1; background: transparent; border: none; color: #00FF00; font-family: 'Courier New', monospace; font-size: 12px; outline: none;" 
                           placeholder="Enter command..."
                           onkeypress="if(event.key==='Enter') TwigOS.executeTerminalCommand('${windowId}')">
                </div>
            </div>
        `;
        
        // Focus on input
        setTimeout(() => {
            const input = document.getElementById(`terminal-input-${windowId}`);
            if (input) input.focus();
        }, 100);
    }
    
    /**
     * Create Snake Game application content - Twig's Treat Hunt
     */
    createSnakeGameApp(contentArea, windowId) {
        contentArea.innerHTML = `
            <div style="display: flex; flex-direction: column; height: 100%; background: radial-gradient(circle at center, #1a0033 0%, #000011 50%, #000000 100%); font-family: 'Monaco', monospace; position: relative; overflow: hidden;">
                <!-- Starfield Background -->
                <div id="starfield-${windowId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1;"></div>
                
                <!-- Game Header -->
                <div style="background: linear-gradient(45deg, #ff0080, #8000ff, #0080ff, #00ff80, #ff8000); background-size: 300% 300%; animation: arcadeGlow 2s ease-in-out infinite alternate; color: white; padding: 12px; text-align: center; font-weight: bold; border-bottom: 3px solid #00ffff; position: relative; z-index: 2; text-shadow: 0 0 10px #00ffff;">
                    <div style="font-size: 18px; letter-spacing: 2px;">🚀 TWIG'S SPACE HUNT 🐕</div>
                    <div style="font-size: 11px; font-weight: normal; margin-top: 4px; color: #ffff00;">Collect cosmic treats in the void of space!</div>
                </div>
                
                <!-- Game Stats -->
                <div style="background: linear-gradient(90deg, #001122, #002244); padding: 10px; display: flex; justify-content: space-between; border-bottom: 2px solid #00ffff; font-size: 13px; position: relative; z-index: 2; color: white; text-shadow: 0 0 5px #00ffff;">
                    <div style="color: #00ff00;">SCORE: <span id="snake-score-${windowId}" style="font-weight: bold; color: #ffff00; text-shadow: 0 0 8px #ffff00;">0</span></div>
                    <div style="color: #ff8000;">LENGTH: <span id="snake-length-${windowId}" style="font-weight: bold; color: #ffff00; text-shadow: 0 0 8px #ffff00;">1</span></div>
                    <div style="color: #ff0080;">BEST: <span id="snake-high-score-${windowId}" style="font-weight: bold; color: #ffff00; text-shadow: 0 0 8px #ffff00;">0</span></div>
                </div>
                
                <!-- Game Canvas Container -->
                <div style="flex: 1; display: flex; justify-content: center; align-items: center; padding: 15px; position: relative; z-index: 2; min-height: 500px;">
                    <div id="snake-game-container-${windowId}" style="position: relative;">
                        <!-- Arcade Border -->
                        <div style="position: absolute; top: -15px; left: -15px; right: -15px; bottom: -15px; background: linear-gradient(45deg, #ff0080, #8000ff, #0080ff, #00ff80, #ff8000, #ff0080); background-size: 400% 400%; animation: arcadeGlow 3s ease-in-out infinite; border-radius: 20px; padding: 3px;">
                            <div style="width: 100%; height: 100%; background: #000011; border-radius: 17px; position: relative;">
                                <div style="position: absolute; top: 5px; left: 5px; right: 5px; bottom: 5px; border: 2px solid #00ffff; border-radius: 12px; box-shadow: 0 0 20px #00ffff inset;"></div>
                            </div>
                        </div>
                        <canvas id="snake-canvas-${windowId}" width="420" height="420" 
                                style="background: radial-gradient(circle at center, #001122 0%, #000011 100%); border-radius: 15px; position: relative; z-index: 3;"></canvas>
                        
                        <!-- Game Over Overlay -->
                        <div id="snake-game-over-${windowId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: radial-gradient(circle at center, rgba(255,0,128,0.2), rgba(0,0,0,0.9)); color: white; display: none; justify-content: center; align-items: center; flex-direction: column; border-radius: 15px; z-index: 10;">
                            <div style="text-align: center; background: rgba(0,0,0,0.7); padding: 30px; border-radius: 20px; border: 2px solid #ff0080; box-shadow: 0 0 30px #ff0080;">
                                <div style="font-size: 30px; margin-bottom: 15px; text-shadow: 0 0 15px #ff0080;">🚀💥</div>
                                <div style="font-size: 18px; font-weight: bold; margin-bottom: 10px; color: #ff0080; text-shadow: 0 0 10px #ff0080;">GAME OVER!</div>
                                <div id="snake-final-message-${windowId}" style="font-size: 13px; margin-bottom: 20px; color: #00ffff; text-shadow: 0 0 8px #00ffff;"></div>
                                <button onclick="window.TwigOS.restartSnakeGame('${windowId}')" 
                                        style="background: linear-gradient(45deg, #ff0080, #8000ff); color: white; border: none; padding: 12px 24px; border-radius: 25px; font-size: 14px; cursor: pointer; text-shadow: 0 0 5px #ffffff; box-shadow: 0 0 15px #ff0080; font-weight: bold;">
                                    🚀 PLAY AGAIN! 🐕
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Game Controls -->
                <div style="background: linear-gradient(90deg, #001122, #002244); padding: 15px; border-top: 2px solid #00ffff; text-align: center; position: relative; z-index: 2; flex-shrink: 0;">
                    <div style="margin-bottom: 10px;">
                        <button onclick="window.TwigOS.startSnakeGame('${windowId}')" id="snake-start-btn-${windowId}"
                                style="background: linear-gradient(45deg, #00ff00, #00ff80); color: #000000; border: none; padding: 10px 20px; border-radius: 20px; font-size: 13px; cursor: pointer; margin-right: 15px; font-weight: bold; text-shadow: none; box-shadow: 0 0 10px #00ff00;">
                            🚀 START MISSION
                        </button>
                        <button onclick="window.TwigOS.pauseSnakeGame('${windowId}')" id="snake-pause-btn-${windowId}"
                                style="background: linear-gradient(45deg, #ff8000, #ffff00); color: #000000; border: none; padding: 10px 20px; border-radius: 20px; font-size: 13px; cursor: pointer; font-weight: bold; text-shadow: none; box-shadow: 0 0 10px #ff8000;">
                            ⏸️ PAUSE
                        </button>
                    </div>
                    <div style="font-size: 11px; color: #00ffff; text-shadow: 0 0 5px #00ffff;">
                        Navigate Twig through space with WASD or Arrow Keys! 🚀🦴
                    </div>
                </div>
            </div>
        `;
        
        // Initialize game and verify global access
        setTimeout(() => {
            try {
                this.createStarfield(windowId);
                this.initializeSnakeGame(windowId);
                console.log('🐕 Snake game initialized successfully for window:', windowId);
                console.log('🐕 Global TwigOS available:', typeof window.TwigOS, window.TwigOS ? 'Yes' : 'No');
            } catch (error) {
                console.error('🐕 Error initializing Snake game:', error);
            }
        }, 100);
    }
    
    /**
     * Create TwigShop application content - Chihuahua Fashion Store
     */
    createTwigShopApp(contentArea, windowId) {
        contentArea.innerHTML = `
            <div style="display: flex; flex-direction: column; height: 100%; background: linear-gradient(135deg, #FFF5F8, #FFE4E6); font-family: 'Monaco', monospace;">
                <!-- Store Header -->
                <div style="background: linear-gradient(45deg, #FF69B4, #FF1493, #DC143C); color: white; padding: 12px; text-align: center; font-weight: bold; border-bottom: 3px solid #FF1493; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                    <div style="font-size: 20px; letter-spacing: 1px;">🛍️ TwigShop - Chihuahua Fashion 🐕</div>
                    <div style="font-size: 11px; font-weight: normal; margin-top: 4px; opacity: 0.9;">The world's cutest clothes for the world's smallest dogs!</div>
                </div>
                
                <!-- Navigation Bar -->
                <div style="background: #FFB6C1; padding: 10px; display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #FF69B4;">
                    <div style="display: flex; gap: 15px;">
                        <button onclick="window.TwigOS.showShopCategory('${windowId}', 'all')" id="category-all-${windowId}" class="category-btn active-category"
                                style="background: #FF1493; color: white; border: none; padding: 8px 15px; border-radius: 20px; font-size: 11px; cursor: pointer; font-weight: bold;">
                            🏠 All Items
                        </button>
                        <button onclick="window.TwigOS.showShopCategory('${windowId}', 'sweaters')" id="category-sweaters-${windowId}" class="category-btn"
                                style="background: #FFF; color: #FF1493; border: 2px solid #FF1493; padding: 8px 15px; border-radius: 20px; font-size: 11px; cursor: pointer; font-weight: bold;">
                            🧥 Sweaters
                        </button>
                        <button onclick="window.TwigOS.showShopCategory('${windowId}', 'costumes')" id="category-costumes-${windowId}" class="category-btn"
                                style="background: #FFF; color: #FF1493; border: 2px solid #FF1493; padding: 8px 15px; border-radius: 20px; font-size: 11px; cursor: pointer; font-weight: bold;">
                            🎭 Costumes
                        </button>
                        <button onclick="window.TwigOS.showShopCategory('${windowId}', 'dresses')" id="category-dresses-${windowId}" class="category-btn"
                                style="background: #FFF; color: #FF1493; border: 2px solid #FF1493; padding: 8px 15px; border-radius: 20px; font-size: 11px; cursor: pointer; font-weight: bold;">
                            👗 Dresses
                        </button>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span style="font-size: 11px; color: #8B008B;">Cart: <span id="cart-count-${windowId}" style="font-weight: bold;">0</span> items</span>
                        <button onclick="window.TwigOS.showShoppingCart('${windowId}')" 
                                style="background: #32CD32; color: white; border: none; padding: 8px 15px; border-radius: 20px; font-size: 11px; cursor: pointer; font-weight: bold;">
                            🛒 View Cart
                        </button>
                    </div>
                </div>
                
                <!-- Product Grid -->
                <div style="flex: 1; padding: 15px; overflow-y: auto;">
                    <div id="product-grid-${windowId}" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 15px;">
                        <!-- Products will be loaded here -->
                    </div>
                </div>
                
                <!-- Shopping Cart Overlay (hidden initially) -->
                <div id="shopping-cart-${windowId}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); display: none; justify-content: center; align-items: center; z-index: 100;">
                    <div style="background: white; border-radius: 15px; padding: 30px; max-width: 500px; max-height: 80%; overflow-y: auto; border: 3px solid #FF69B4;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px solid #FFB6C1; padding-bottom: 10px;">
                            <h2 style="margin: 0; color: #FF1493;">🛒 Twig's Shopping Cart</h2>
                            <button onclick="window.TwigOS.hideShoppingCart('${windowId}')" 
                                    style="background: #FF4444; color: white; border: none; padding: 5px 10px; border-radius: 10px; cursor: pointer;">
                                ✕
                            </button>
                        </div>
                        <div id="cart-items-${windowId}" style="margin-bottom: 20px;">
                            <!-- Cart items will appear here -->
                        </div>
                        <div style="border-top: 2px solid #FFB6C1; padding-top: 15px; text-align: center;">
                            <div style="font-size: 16px; font-weight: bold; color: #FF1493; margin-bottom: 15px;">
                                Total: $<span id="cart-total-${windowId}">0.00</span>
                            </div>
                            <button onclick="window.TwigOS.checkoutCart('${windowId}')" 
                                    style="background: linear-gradient(45deg, #32CD32, #228B22); color: white; border: none; padding: 12px 30px; border-radius: 25px; font-size: 14px; cursor: pointer; font-weight: bold;">
                                🐕 Checkout for Twig!
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Initialize shopping cart and load products
        setTimeout(() => {
            this.initializeTwigShop(windowId);
        }, 100);
    }
    
    /* ========================================
       APPLICATION HELPER METHODS
       ======================================== */
    
    // Notes app methods
    saveNote(windowId) {
        const textarea = document.getElementById(`notes-text-${windowId}`);
        if (textarea) {
            localStorage.setItem('twigos-notes', textarea.value);
            this.showSystemNotification('TwigNotes', 'Notes saved! Woof! 🐕');
        }
    }
    
    clearNote(windowId) {
        const textarea = document.getElementById(`notes-text-${windowId}`);
        if (textarea && confirm('Clear all notes? This cannot be undone! Woof!')) {
            textarea.value = '';
        }
    }
    
    // What I Love app methods
    saveWhatILove(windowId) {
        const textarea = document.getElementById(`whatilove-text-${windowId}`);
        if (textarea) {
            localStorage.setItem('twigos-whatilove', textarea.value);
            this.showSystemNotification('What I Love', 'Thoughts saved! Woof! 🐕');
        }
    }
    
    clearWhatILove(windowId) {
        const textarea = document.getElementById(`whatilove-text-${windowId}`);
        if (textarea && confirm('Clear all thoughts? This cannot be undone! Woof!')) {
            textarea.value = '';
        }
    }
    
    // Photo Viewer methods
    loadPhotoFolder(windowId, folderName) {
        const photoGrid = document.getElementById(`photo-grid-${windowId}`);
        if (!photoGrid) return;
        
        // Update active folder
        document.querySelectorAll('.photo-folder').forEach(folder => {
            folder.style.background = folder.dataset.folder === folderName ? '#E0E0E0' : 'transparent';
        });
        
        let photos = [];
        
        switch (folderName) {
            case 'twig_pics':
                photos = [
                    'photos/twig_pics/IMG_1150.jpg',
                    'photos/twig_pics/IMG_1174.jpeg',
                    'photos/twig_pics/IMG_2117.jpg',
                    'photos/twig_pics/IMG_2329.jpeg',
                    'photos/twig_pics/IMG_3869.jpg',
                    'photos/twig_pics/IMG_4380.jpg',
                    'photos/twig_pics/IMG_4428.jpg',
                    'photos/twig_pics/IMG_6384.jpg',
                    'photos/twig_pics/IMG_9522.jpg',
                    'photos/twig_pics/IMG_7759.jpeg',
                    'photos/twig_pics/IMG_6572.jpeg',
                    'photos/twig_pics/IMG_7347.jpeg'
                ];
                break;
            case 'twigs_art':
                photos = [
                    'photos/twigs_art/77B3F886-0EC5-470A-9727-449732BCC4AF.PNG',
                    'photos/twigs_art/D5286EE9-465E-4D2C-8841-927727999A0C.PNG',
                    'photos/twigs_art/6BB94897-79BC-42EC-9CD0-D1DEDC1B4329.PNG',
                    'photos/twigs_art/F3016339-8611-4E71-B353-A4B9D2428128.PNG',
                    'photos/twigs_art/A60FABFC-1B05-4904-A58F-8590190CEA95.PNG',
                    'photos/twigs_art/8977968E-9C50-42FD-A940-164D5C2958EA.PNG',
                    'photos/twigs_art/7B81398A-1C77-4692-A9A4-A9B54A489970.PNG',
                    'photos/twigs_art/FC8E84F0-1B72-4CEA-8C6B-26981D27A1D6.PNG'
                ];
                break;
            case 'twigs_gf_jojoto':
                photos = [
                    'photos/twigs_gf_jojoto/IMG_3932.jpeg',
                    'photos/twigs_gf_jojoto/IMG_6744.JPG'
                ];
                break;
        }
        
        // Create photo grid
        const photoHTML = photos.map((photo, index) => `
            <div class="photo-item" onclick="TwigOS.viewPhoto('${windowId}', '${photo}')" style="cursor: pointer; border: 1px solid #C0C0C0; padding: 4px; background: white; text-align: center;">
                <img src="${photo}" alt="Photo ${index + 1}" style="width: 100%; height: 120px; object-fit: cover; border: 1px solid #E0E0E0;">
                <div style="font-size: 10px; margin-top: 4px; color: #666;">Photo ${index + 1}</div>
            </div>
        `).join('');
        
        photoGrid.innerHTML = photoHTML;
    }
    
    viewPhoto(windowId, photoPath) {
        const photoName = photoPath.split('/').pop();
        this.createDialog('Photo Viewer', `
            <div style="text-align: center; padding: 20px;">
                <img src="${photoPath}" alt="${photoName}" style="max-width: 100%; max-height: 400px; object-fit: contain; border: 1px solid #C0C0C0;">
                <div style="margin-top: 10px; font-size: 12px; color: #666;">${photoName}</div>
            </div>
        `, [
            { text: 'Close', action: 'this.closeDialog()' }
        ]);
    }
    
    refreshPhotoViewer(windowId) {
        const activeFolder = document.querySelector('.photo-folder[style*="background: rgb(224, 224, 224)"]');
        if (activeFolder) {
            this.loadPhotoFolder(windowId, activeFolder.dataset.folder);
        }
    }
    
    // Pet app methods
    initializePetData(windowId) {
        const savedPet = localStorage.getItem('twigos-pet');
        if (savedPet) {
            this.petData = JSON.parse(savedPet);
        } else {
            this.petData = {
                happiness: 85,
                energy: 70,
                level: 1,
                experience: 0,
                days: 1,
                outfit: '🐕',
                lastInteraction: Date.now(),
                mood: 'happy',
                skills: {
                    agility: 10,
                    intelligence: 10,
                    strength: 10
                }
            };
        }
        this.updatePetDisplay(windowId);
    }
    
    updatePetDisplay(windowId) {
        const happiness = document.getElementById(`happiness-${windowId}`);
        const energy = document.getElementById(`energy-${windowId}`);
        const happinessBar = document.getElementById(`happiness-bar-${windowId}`);
        const energyBar = document.getElementById(`energy-bar-${windowId}`);
        const outfit = document.getElementById(`pet-outfit-${windowId}`);
        const status = document.getElementById(`pet-status-${windowId}`);
        const level = document.getElementById(`pet-level-${windowId}`);
        const exp = document.getElementById(`pet-exp-${windowId}`);
        const days = document.getElementById(`pet-days-${windowId}`);
        
        // Update stats
        if (happiness) happiness.textContent = Math.round(this.petData.happiness);
        if (energy) energy.textContent = Math.round(this.petData.energy);
        if (happinessBar) happinessBar.style.width = this.petData.happiness + '%';
        if (energyBar) energyBar.style.width = this.petData.energy + '%';
        if (level) level.textContent = this.petData.level;
        if (exp) exp.textContent = this.petData.experience;
        if (days) days.textContent = this.petData.days;
        
        // Update outfit
        if (outfit) outfit.textContent = this.petData.outfit;
        
        // Update status indicator based on mood
        if (status) {
            const statusEmojis = {
                'happy': '😊',
                'excited': '🤩',
                'sleepy': '😴',
                'hungry': '🍽️',
                'playful': '🎾',
                'tired': '😪'
            };
            status.textContent = statusEmojis[this.petData.mood] || '😊';
        }
        
        // Update pet mood based on stats
        this.updatePetMood(windowId);
    }
    
    feedPet(windowId) {
        this.petData.happiness = Math.min(100, this.petData.happiness + 15);
        this.petData.energy = Math.min(100, this.petData.energy + 10);
        this.petData.experience += 5;
        this.petData.lastInteraction = Date.now();
        this.petData.mood = 'happy';
        
        this.updatePetDisplay(windowId);
        this.savePetData();
        this.addExperience(windowId, 5);
        this.animatePetAction(windowId, 'feed');
        this.showFloatingHearts(windowId);
        this.showSystemNotification('ChiPet', 'Yum! *happy bark* 🍖');
    }
    
    playWithPet(windowId) {
        this.petData.happiness = Math.min(100, this.petData.happiness + 20);
        this.petData.energy = Math.max(0, this.petData.energy - 15);
        this.petData.experience += 10;
        this.petData.lastInteraction = Date.now();
        this.petData.mood = 'playful';
        this.petData.skills.agility += 2;
        
        this.updatePetDisplay(windowId);
        this.savePetData();
        this.addExperience(windowId, 10);
        this.animatePetAction(windowId, 'play');
        this.showFloatingHearts(windowId);
        this.showSystemNotification('ChiPet', 'Woof woof! So fun! 🎾');
    }
    
    petSleep(windowId) {
        this.petData.energy = Math.min(100, this.petData.energy + 25);
        this.petData.happiness = Math.min(100, this.petData.happiness + 5);
        this.petData.experience += 3;
        this.petData.lastInteraction = Date.now();
        this.petData.mood = 'sleepy';
        
        this.updatePetDisplay(windowId);
        this.savePetData();
        this.addExperience(windowId, 3);
        this.animatePetAction(windowId, 'sleep');
        this.showSystemNotification('ChiPet', 'Zzz... Sweet dreams! 😴');
    }
    
    dressUpPet(windowId) {
        const outfits = ['🐕', '🎀', '🎩', '👑', '🕶️', '🎭', '🦴', '🐕‍🦺', '🎪', '🎨', '🌟', '💎'];
        const randomOutfit = outfits[Math.floor(Math.random() * outfits.length)];
        this.petData.outfit = randomOutfit;
        this.petData.happiness = Math.min(100, this.petData.happiness + 10);
        this.petData.experience += 8;
        this.petData.lastInteraction = Date.now();
        this.petData.mood = 'excited';
        
        this.updatePetDisplay(windowId);
        this.savePetData();
        this.addExperience(windowId, 8);
        this.animatePetAction(windowId, 'dress');
        this.showFloatingHearts(windowId);
        this.showSystemNotification('ChiPet', 'Looking fabulous! Woof! ✨');
    }
    
    trainPet(windowId) {
        if (this.petData.energy < 20) {
            this.showSystemNotification('ChiPet', 'Too tired to train! 😴');
            return;
        }
        
        this.petData.happiness = Math.min(100, this.petData.happiness + 15);
        this.petData.energy = Math.max(0, this.petData.energy - 20);
        this.petData.experience += 15;
        this.petData.lastInteraction = Date.now();
        this.petData.mood = 'excited';
        this.petData.skills.intelligence += 3;
        this.petData.skills.strength += 2;
        
        this.updatePetDisplay(windowId);
        this.savePetData();
        this.addExperience(windowId, 15);
        this.animatePetAction(windowId, 'train');
        this.showFloatingHearts(windowId);
        this.showSystemNotification('ChiPet', 'Training complete! Smart pet! 🎯');
    }
    
    exploreWithPet(windowId) {
        if (this.petData.energy < 30) {
            this.showSystemNotification('ChiPet', 'Need more energy to explore! ⚡');
            return;
        }
        
        this.petData.happiness = Math.min(100, this.petData.happiness + 25);
        this.petData.energy = Math.max(0, this.petData.energy - 25);
        this.petData.experience += 20;
        this.petData.lastInteraction = Date.now();
        this.petData.mood = 'excited';
        this.petData.skills.agility += 3;
        this.petData.skills.intelligence += 2;
        
        this.updatePetDisplay(windowId);
        this.savePetData();
        this.addExperience(windowId, 20);
        this.animatePetAction(windowId, 'explore');
        this.showFloatingHearts(windowId);
        this.showSystemNotification('ChiPet', 'Adventure time! New discoveries! 🗺️');
    }
    
    savePetData() {
        localStorage.setItem('twigos-pet', JSON.stringify(this.petData));
    }
    
    /**
     * Save desktop icon positions to localStorage
     */
    saveDesktopIconPositions() {
        try {
            const positions = {};
            const icons = this.desktopIcons.querySelectorAll('.desktop-icon');
            
            icons.forEach(icon => {
                const appId = icon.dataset.app;
                if (appId) {
                    positions[appId] = {
                        x: parseInt(icon.style.left) || 0,
                        y: parseInt(icon.style.top) || 0
                    };
                }
            });
            
            StorageUtils.save('twigos-desktop-icon-positions', positions);
            Logger.success('Icon Positions', 'Desktop icon positions saved! Tiny paws are organized! 🐕');
        } catch (error) {
            Logger.error('Icon Positions Save', '¡Ay, chihuahua! Failed to save icon positions', { error });
        }
    }
    
    /**
     * Load desktop icon positions from localStorage
     * Returns object with positions or null if none saved
     */
    loadDesktopIconPositions() {
        const positions = StorageUtils.load('twigos-desktop-icon-positions', null);
        if (positions) {
            Logger.info('Icon Positions', 'Desktop icon positions loaded! Tiny paws remember! 🐕', positions);
        }
        return positions;
    }
    
    
    // Pet animation and helper methods
    animatePetAction(windowId, action) {
        const petDisplay = document.getElementById(`pet-display-${windowId}`);
        if (!petDisplay) return;
        
        // Add animation class
        petDisplay.style.transform = 'scale(1.1)';
        petDisplay.style.transition = 'all 0.3s ease';
        
        setTimeout(() => {
            petDisplay.style.transform = 'scale(1)';
        }, 300);
        
        // Add action-specific effects
        switch (action) {
            case 'feed':
                this.showFoodParticles(windowId);
                break;
            case 'play':
                this.showPlayBubbles(windowId);
                break;
            case 'sleep':
                this.showSleepZzz(windowId);
                break;
            case 'dress':
                this.showSparkles(windowId);
                break;
            case 'train':
                this.showTrainingEffects(windowId);
                break;
            case 'explore':
                this.showExplorationEffects(windowId);
                break;
        }
    }
    
    showFloatingHearts(windowId) {
        const container = document.getElementById(`hearts-container-${windowId}`);
        if (!container) return;
        
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const heart = document.createElement('div');
                heart.textContent = '❤️';
                heart.style.position = 'absolute';
                heart.style.left = Math.random() * 80 + 10 + '%';
                heart.style.top = '100%';
                heart.style.fontSize = '20px';
                heart.style.pointerEvents = 'none';
                heart.style.transition = 'all 2s ease-out';
                heart.style.opacity = '0.8';
                
                container.appendChild(heart);
                
                setTimeout(() => {
                    heart.style.top = '-20px';
                    heart.style.opacity = '0';
                }, 100);
                
                setTimeout(() => {
                    if (heart.parentNode) {
                        heart.parentNode.removeChild(heart);
                    }
                }, 2100);
            }, i * 200);
        }
    }
    
    showFoodParticles(windowId) {
        const container = document.getElementById(`hearts-container-${windowId}`);
        if (!container) return;
        
        const foods = ['🍖', '🥩', '🍗', '🥓'];
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const food = document.createElement('div');
                food.textContent = foods[Math.floor(Math.random() * foods.length)];
                food.style.position = 'absolute';
                food.style.left = Math.random() * 80 + 10 + '%';
                food.style.top = Math.random() * 80 + 10 + '%';
                food.style.fontSize = '16px';
                food.style.pointerEvents = 'none';
                food.style.transition = 'all 1s ease-out';
                
                container.appendChild(food);
                
                setTimeout(() => {
                    food.style.transform = 'scale(0)';
                    food.style.opacity = '0';
                }, 500);
                
                setTimeout(() => {
                    if (food.parentNode) {
                        food.parentNode.removeChild(food);
                    }
                }, 1500);
            }, i * 150);
        }
    }
    
    showPlayBubbles(windowId) {
        const container = document.getElementById(`hearts-container-${windowId}`);
        if (!container) return;
        
        for (let i = 0; i < 4; i++) {
            setTimeout(() => {
                const bubble = document.createElement('div');
                bubble.textContent = '🎾';
                bubble.style.position = 'absolute';
                bubble.style.left = Math.random() * 80 + 10 + '%';
                bubble.style.top = '100%';
                bubble.style.fontSize = '18px';
                bubble.style.pointerEvents = 'none';
                bubble.style.transition = 'all 1.5s ease-out';
                
                container.appendChild(bubble);
                
                setTimeout(() => {
                    bubble.style.top = '-20px';
                    bubble.style.transform = 'rotate(360deg)';
                }, 100);
                
                setTimeout(() => {
                    if (bubble.parentNode) {
                        bubble.parentNode.removeChild(bubble);
                    }
                }, 1600);
            }, i * 200);
        }
    }
    
    showSleepZzz(windowId) {
        const container = document.getElementById(`hearts-container-${windowId}`);
        if (!container) return;
        
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const zzz = document.createElement('div');
                zzz.textContent = '💤';
                zzz.style.position = 'absolute';
                zzz.style.right = '20px';
                zzz.style.top = '20px';
                zzz.style.fontSize = '24px';
                zzz.style.pointerEvents = 'none';
                zzz.style.transition = 'all 2s ease-out';
                zzz.style.opacity = '0.7';
                
                container.appendChild(zzz);
                
                setTimeout(() => {
                    zzz.style.top = '-20px';
                    zzz.style.opacity = '0';
                }, 1000);
                
                setTimeout(() => {
                    if (zzz.parentNode) {
                        zzz.parentNode.removeChild(zzz);
                    }
                }, 3000);
            }, i * 500);
        }
    }
    
    showSparkles(windowId) {
        const container = document.getElementById(`hearts-container-${windowId}`);
        if (!container) return;
        
        const sparkles = ['✨', '💫', '⭐', '🌟'];
        for (let i = 0; i < 6; i++) {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.textContent = sparkles[Math.floor(Math.random() * sparkles.length)];
                sparkle.style.position = 'absolute';
                sparkle.style.left = Math.random() * 80 + 10 + '%';
                sparkle.style.top = Math.random() * 80 + 10 + '%';
                sparkle.style.fontSize = '20px';
                sparkle.style.pointerEvents = 'none';
                sparkle.style.transition = 'all 1s ease-out';
                
                container.appendChild(sparkle);
                
                setTimeout(() => {
                    sparkle.style.transform = 'scale(0) rotate(180deg)';
                    sparkle.style.opacity = '0';
                }, 500);
                
                setTimeout(() => {
                    if (sparkle.parentNode) {
                        sparkle.parentNode.removeChild(sparkle);
                    }
                }, 1500);
            }, i * 100);
        }
    }
    
    showTrainingEffects(windowId) {
        const container = document.getElementById(`hearts-container-${windowId}`);
        if (!container) return;
        
        const effects = ['🎯', '💪', '🧠', '⚡'];
        for (let i = 0; i < 4; i++) {
            setTimeout(() => {
                const effect = document.createElement('div');
                effect.textContent = effects[Math.floor(Math.random() * effects.length)];
                effect.style.position = 'absolute';
                effect.style.left = Math.random() * 80 + 10 + '%';
                effect.style.top = Math.random() * 80 + 10 + '%';
                effect.style.fontSize = '22px';
                effect.style.pointerEvents = 'none';
                effect.style.transition = 'all 1.2s ease-out';
                
                container.appendChild(effect);
                
                setTimeout(() => {
                    effect.style.transform = 'scale(1.5)';
                    effect.style.opacity = '0';
                }, 600);
                
                setTimeout(() => {
                    if (effect.parentNode) {
                        effect.parentNode.removeChild(effect);
                    }
                }, 1800);
            }, i * 150);
        }
    }
    
    showExplorationEffects(windowId) {
        const container = document.getElementById(`hearts-container-${windowId}`);
        if (!container) return;
        
        const effects = ['🗺️', '🔍', '💎', '🌍'];
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const effect = document.createElement('div');
                effect.textContent = effects[Math.floor(Math.random() * effects.length)];
                effect.style.position = 'absolute';
                effect.style.left = Math.random() * 80 + 10 + '%';
                effect.style.top = Math.random() * 80 + 10 + '%';
                effect.style.fontSize = '20px';
                effect.style.pointerEvents = 'none';
                effect.style.transition = 'all 1.5s ease-out';
                
                container.appendChild(effect);
                
                setTimeout(() => {
                    effect.style.transform = 'scale(1.3) rotate(360deg)';
                    effect.style.opacity = '0';
                }, 800);
                
                setTimeout(() => {
                    if (effect.parentNode) {
                        effect.parentNode.removeChild(effect);
                    }
                }, 2000);
            }, i * 200);
        }
    }
    
    addExperience(windowId, amount) {
        this.petData.experience += amount;
        
        // Check for level up
        if (this.petData.experience >= 100) {
            this.petData.level++;
            this.petData.experience -= 100;
            this.petData.happiness = Math.min(100, this.petData.happiness + 10);
            this.showLevelUpAnimation(windowId);
            this.showSystemNotification('ChiPet', `Level Up! Your pet is now level ${this.petData.level}! 🎉`);
        }
        
        this.updatePetDisplay(windowId);
    }
    
    showLevelUpAnimation(windowId) {
        const container = document.getElementById(`hearts-container-${windowId}`);
        if (!container) return;
        
        const levelUp = document.createElement('div');
        levelUp.textContent = '🎉 LEVEL UP! 🎉';
        levelUp.style.position = 'absolute';
        levelUp.style.left = '50%';
        levelUp.style.top = '50%';
        levelUp.style.transform = 'translate(-50%, -50%)';
        levelUp.style.fontSize = '16px';
        levelUp.style.fontWeight = 'bold';
        levelUp.style.color = '#FFD700';
        levelUp.style.textShadow = '2px 2px 4px rgba(0,0,0,0.5)';
        levelUp.style.pointerEvents = 'none';
        levelUp.style.transition = 'all 2s ease-out';
        levelUp.style.zIndex = '1000';
        
        container.appendChild(levelUp);
        
        setTimeout(() => {
            levelUp.style.transform = 'translate(-50%, -50%) scale(1.5)';
            levelUp.style.opacity = '0';
        }, 1000);
        
        setTimeout(() => {
            if (levelUp.parentNode) {
                levelUp.parentNode.removeChild(levelUp);
            }
        }, 3000);
    }
    
    updatePetMood(windowId) {
        const message = document.getElementById(`pet-message-${windowId}`);
        if (!message) return;
        
        const messages = {
            'happy': ['🖱️ Ready for adventures!', '🖱️ Feeling great today!', '🖱️ Happy to see you!'],
            'excited': ['🖱️ So excited!', '🖱️ Can\'t wait to play!', '🖱️ Full of energy!'],
            'sleepy': ['🖱️ Getting tired...', '🖱️ Need some rest...', '🖱️ Yawn...'],
            'hungry': ['🖱️ Could use a snack...', '🖱️ Feeling peckish...', '🖱️ Hungry for treats!'],
            'playful': ['🖱️ Let\'s play!', '🖱️ So much fun!', '🖱️ Playtime!'],
            'tired': ['🖱️ Need energy...', '🖱️ Feeling worn out...', '🖱️ Time to rest...']
        };
        
        const moodMessages = messages[this.petData.mood] || messages.happy;
        const randomMessage = moodMessages[Math.floor(Math.random() * moodMessages.length)];
        message.textContent = randomMessage;
    }
    
    startPetIdleAnimation(windowId) {
        const petDisplay = document.getElementById(`pet-display-${windowId}`);
        if (!petDisplay) return;
        
        // Gentle floating animation
        setInterval(() => {
            if (this.petData.mood === 'sleepy' || this.petData.mood === 'tired') {
                petDisplay.style.transform = 'translateY(2px)';
                setTimeout(() => {
                    petDisplay.style.transform = 'translateY(0)';
                }, 1000);
            } else {
                petDisplay.style.transform = 'translateY(-2px)';
                setTimeout(() => {
                    petDisplay.style.transform = 'translateY(0)';
                }, 1000);
            }
        }, 3000);
    }
    
    /* ========================================
       TWIGPAINT APPLICATION METHODS
       ======================================== */
    
    /**
     * Get paint button style for consistent 90s look
     */
    getPaintButtonStyle() {
        return `
            padding: 2px 4px; 
            font-size: 10px; 
            border: 1px outset #C0C0C0; 
            background: #C0C0C0; 
            cursor: pointer;
            outline: none;
            min-width: 20px;
        `;
    }
    
    /**
     * Initialize paint application
     */
    initializePaintApp(windowId) {
        // Initialize paint state
        if (!this.paintStates) {
            this.paintStates = {};
        }
        
        this.paintStates[windowId] = {
            currentTool: 'pencil',
            currentSize: 1,
            primaryColor: '#000000',
            secondaryColor: '#FFFFFF',
            isDrawing: false,
            lastX: 0,
            lastY: 0,
            undoStack: [],
            redoStack: [],
            maxUndoSteps: 20
        };
        
        // Get canvas and context
        const canvas = document.getElementById(`paint-canvas-${windowId}`);
        const ctx = canvas.getContext('2d');
        
        // Set up canvas
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Create tool palette
        this.createToolPalette(windowId);
        
        // Create color palette
        this.createColorPalette(windowId);
        
        // Create size options
        this.createSizeOptions(windowId);
        
        // Set up canvas event listeners
        this.setupCanvasEvents(windowId, canvas, ctx);
        
        // Save initial state for undo
        this.saveCanvasState(windowId);
        
        // Update status
        this.updatePaintStatus(windowId, 'Tiny paws ready to create masterpieces! 🐕🎨');
    }
    
    /**
     * Create tool palette with all MS Paint tools
     */
    createToolPalette(windowId) {
        const palette = document.getElementById(`tool-palette-${windowId}`);
        const state = this.paintStates[windowId];
        
        const tools = [
            { id: 'select', icon: '⬚', title: 'Select' },
            { id: 'fill', icon: '🪣', title: 'Fill with Color' },
            { id: 'eyedropper', icon: '💧', title: 'Pick Color' },
            { id: 'magnifier', icon: '🔍', title: 'Magnifier' },
            { id: 'pencil', icon: '✏️', title: 'Pencil' },
            { id: 'brush', icon: '🖌️', title: 'Brush' },
            { id: 'spray', icon: '💨', title: 'Airbrush' },
            { id: 'text', icon: 'A', title: 'Text' },
            { id: 'line', icon: '📏', title: 'Line' },
            { id: 'curve', icon: '〰️', title: 'Curve' },
            { id: 'rectangle', icon: '▭', title: 'Rectangle' },
            { id: 'polygon', icon: '⬟', title: 'Polygon' },
            { id: 'ellipse', icon: '⭕', title: 'Ellipse/Circle' },
            { id: 'rounded', icon: '▢', title: 'Rounded Rectangle' },
            { id: 'chihuahua', icon: '🐕', title: 'Chihuahua Stamp' },
            { id: 'eraser', icon: '🧽', title: 'Eraser' }
        ];
        
        tools.forEach(tool => {
            const button = document.createElement('div');
            button.className = 'paint-tool';
            button.dataset.tool = tool.id;
            button.title = tool.title;
            button.style.cssText = `
                width: 24px;
                height: 24px;
                border: 2px ${state.currentTool === tool.id ? 'inset' : 'outset'} #C0C0C0;
                background: ${state.currentTool === tool.id ? '#B0B0B0' : '#C0C0C0'};
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                font-size: 12px;
                user-select: none;
            `;
            button.textContent = tool.icon;
            
            button.addEventListener('click', () => {
                this.selectTool(windowId, tool.id);
            });
            
            palette.appendChild(button);
        });
    }
    
    /**
     * Create color palette with standard MS Paint colors plus chihuahua themes
     */
    createColorPalette(windowId) {
        const palette = document.getElementById(`color-palette-${windowId}`);
        
        // Standard MS Paint colors with chihuahua additions
        const colors = [
            '#000000', '#FFFFFF', '#C0C0C0', '#808080',
            '#FF0000', '#800000', '#FFFF00', '#808000',
            '#00FF00', '#008000', '#00FFFF', '#008080',
            '#0000FF', '#000080', '#FF00FF', '#800080',
            // Chihuahua-themed colors
            '#8B4513', '#A0522D', '#D2691E', '#CD853F',
            '#DEB887', '#F4A460', '#D2B48C', '#BC8F8F'
        ];
        
        colors.forEach(color => {
            const swatch = document.createElement('div');
            swatch.style.cssText = `
                width: 20px;
                height: 16px;
                background: ${color};
                border: 1px inset #C0C0C0;
                cursor: pointer;
            `;
            
            swatch.addEventListener('click', (e) => {
                if (e.button === 0) { // Left click
                    this.setPrimaryColor(windowId, color);
                }
            });
            
            swatch.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                this.setSecondaryColor(windowId, color);
            });
            
            palette.appendChild(swatch);
        });
    }
    
    /**
     * Create size options for tools
     */
    createSizeOptions(windowId) {
        const container = document.getElementById(`size-options-${windowId}`);
        const state = this.paintStates[windowId];
        const sizes = [1, 3, 5, 8];
        
        sizes.forEach(size => {
            const button = document.createElement('div');
            button.style.cssText = `
                width: 20px;
                height: 20px;
                border: 1px ${state.currentSize === size ? 'inset' : 'outset'} #C0C0C0;
                background: ${state.currentSize === size ? '#B0B0B0' : '#C0C0C0'};
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                font-size: 8px;
            `;
            
            // Create size indicator
            const indicator = document.createElement('div');
            indicator.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                background: black;
                border-radius: 50%;
            `;
            
            button.appendChild(indicator);
            button.addEventListener('click', () => {
                this.setToolSize(windowId, size);
            });
            
            container.appendChild(button);
        });
    }
    
    /**
     * Set up canvas event listeners for drawing
     */
    setupCanvasEvents(windowId, canvas, ctx) {
        const state = this.paintStates[windowId];
        
        // Mouse down - start drawing
        canvas.addEventListener('mousedown', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            state.isDrawing = true;
            state.lastX = x;
            state.lastY = y;
            
            // Handle different tools
            this.handleToolStart(windowId, ctx, x, y, e.button);
        });
        
        // Mouse move - continue drawing
        canvas.addEventListener('mousemove', (e) => {
            if (!state.isDrawing) return;
            
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            this.handleToolMove(windowId, ctx, x, y);
            
            state.lastX = x;
            state.lastY = y;
        });
        
        // Mouse up - stop drawing
        canvas.addEventListener('mouseup', () => {
            if (state.isDrawing) {
                state.isDrawing = false;
                this.saveCanvasState(windowId);
                this.updatePaintStatus(windowId, 'Woof! Great drawing! 🐕✨');
            }
        });
        
        // Mouse leave - stop drawing
        canvas.addEventListener('mouseleave', () => {
            state.isDrawing = false;
        });
        
        // Prevent context menu on canvas
        canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }
    
    /**
     * Handle tool start (mouse down)
     */
    handleToolStart(windowId, ctx, x, y, button) {
        const state = this.paintStates[windowId];
        const color = button === 0 ? state.primaryColor : state.secondaryColor;
        
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = state.currentSize;
        
        // Store start position for shape tools
        state.startX = x;
        state.startY = y;
        state.mouseButton = button;
        
        switch (state.currentTool) {
            case 'pencil':
            case 'brush':
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x, y);
                ctx.stroke();
                break;
                
            case 'fill':
                this.floodFill(ctx, x, y, color);
                break;
                
            case 'eyedropper':
                this.pickColor(windowId, ctx, x, y, button);
                break;
                
            case 'spray':
                this.sprayPaint(ctx, x, y, color, state.currentSize);
                break;
                
            case 'eraser':
                ctx.save();
                ctx.globalCompositeOperation = 'destination-out';
                ctx.beginPath();
                ctx.arc(x, y, state.currentSize * 2, 0, 2 * Math.PI);
                ctx.fill();
                ctx.restore();
                break;
                
            case 'chihuahua':
                this.drawChihuahuaStamp(ctx, x, y);
                break;
                
            case 'line':
            case 'rectangle':
            case 'ellipse':
            case 'rounded':
                // Shape tools - save the current canvas state for preview
                state.previewImageData = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
                break;
                
            case 'text':
                this.handleTextTool(windowId, ctx, x, y);
                break;
                
            case 'select':
                this.startSelection(windowId, ctx, x, y);
                break;
        }
    }
    
    /**
     * Handle tool move (mouse drag)
     */
    handleToolMove(windowId, ctx, x, y) {
        const state = this.paintStates[windowId];
        
        switch (state.currentTool) {
            case 'pencil':
            case 'brush':
                ctx.beginPath();
                ctx.moveTo(state.lastX, state.lastY);
                ctx.lineTo(x, y);
                ctx.stroke();
                break;
                
            case 'spray':
                this.sprayPaint(ctx, x, y, ctx.strokeStyle, state.currentSize);
                break;
                
            case 'eraser':
                ctx.save();
                ctx.globalCompositeOperation = 'destination-out';
                ctx.beginPath();
                ctx.arc(x, y, state.currentSize * 2, 0, 2 * Math.PI);
                ctx.fill();
                ctx.restore();
                break;
                
            case 'line':
                this.previewLine(windowId, ctx, state.startX, state.startY, x, y);
                break;
                
            case 'rectangle':
                this.previewRectangle(windowId, ctx, state.startX, state.startY, x, y);
                break;
                
            case 'ellipse':
                this.previewEllipse(windowId, ctx, state.startX, state.startY, x, y);
                break;
                
            case 'rounded':
                this.previewRoundedRectangle(windowId, ctx, state.startX, state.startY, x, y);
                break;
                
            case 'select':
                this.updateSelection(windowId, ctx, x, y);
                break;
        }
    }
    
    /**
     * Flood fill algorithm for paint bucket tool
     */
    floodFill(ctx, startX, startY, fillColor) {
        const canvas = ctx.canvas;
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        const startPos = (startY * canvas.width + startX) * 4;
        const startR = data[startPos];
        const startG = data[startPos + 1];
        const startB = data[startPos + 2];
        const startA = data[startPos + 3];
        
        // Convert fill color to RGB
        const fillRGB = this.hexToRgb(fillColor);
        if (!fillRGB) return;
        
        // If colors are the same, don't fill
        if (startR === fillRGB.r && startG === fillRGB.g && startB === fillRGB.b) {
            return;
        }
        
        const stack = [[startX, startY]];
        const visited = new Set();
        
        while (stack.length > 0) {
            const [x, y] = stack.pop();
            const key = `${x},${y}`;
            
            if (visited.has(key) || x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) {
                continue;
            }
            
            const pos = (y * canvas.width + x) * 4;
            const r = data[pos];
            const g = data[pos + 1];
            const b = data[pos + 2];
            const a = data[pos + 3];
            
            if (r !== startR || g !== startG || b !== startB || a !== startA) {
                continue;
            }
            
            visited.add(key);
            
            // Fill pixel
            data[pos] = fillRGB.r;
            data[pos + 1] = fillRGB.g;
            data[pos + 2] = fillRGB.b;
            data[pos + 3] = 255;
            
            // Add neighbors to stack
            stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
        }
        
        ctx.putImageData(imageData, 0, 0);
    }
    
    /**
     * Spray paint effect
     */
    sprayPaint(ctx, x, y, color, size) {
        const density = 20;
        const radius = size * 3;
        
        ctx.fillStyle = color;
        
        for (let i = 0; i < density; i++) {
            const offsetX = (Math.random() - 0.5) * radius * 2;
            const offsetY = (Math.random() - 0.5) * radius * 2;
            
            if (offsetX * offsetX + offsetY * offsetY <= radius * radius) {
                ctx.fillRect(x + offsetX, y + offsetY, 1, 1);
            }
        }
    }
    
    /**
     * Pick color from canvas (eyedropper tool)
     */
    pickColor(windowId, ctx, x, y, button) {
        const imageData = ctx.getImageData(x, y, 1, 1);
        const data = imageData.data;
        const color = `rgb(${data[0]}, ${data[1]}, ${data[2]})`;
        const hexColor = this.rgbToHex(data[0], data[1], data[2]);
        
        if (button === 0) {
            this.setPrimaryColor(windowId, hexColor);
        } else {
            this.setSecondaryColor(windowId, hexColor);
        }
        
        this.updatePaintStatus(windowId, `Picked color: ${hexColor} 🎨`);
    }
    
    /**
     * Draw chihuahua stamp
     */
    drawChihuahuaStamp(ctx, x, y) {
        ctx.save();
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🐕', x, y);
        ctx.restore();
    }
    
    /**
     * Select a tool
     */
    selectTool(windowId, toolId) {
        const state = this.paintStates[windowId];
        state.currentTool = toolId;
        
        // Update tool buttons
        const palette = document.getElementById(`tool-palette-${windowId}`);
        const buttons = palette.querySelectorAll('.paint-tool');
        
        buttons.forEach(button => {
            const isSelected = button.dataset.tool === toolId;
            button.style.border = `2px ${isSelected ? 'inset' : 'outset'} #C0C0C0`;
            button.style.background = isSelected ? '#B0B0B0' : '#C0C0C0';
        });
        
        // Update cursor and status
        const canvas = document.getElementById(`paint-canvas-${windowId}`);
        switch (toolId) {
            case 'pencil':
                canvas.style.cursor = 'crosshair';
                this.updatePaintStatus(windowId, 'Pencil selected - tiny precise lines! ✏️');
                break;
            case 'brush':
                canvas.style.cursor = 'crosshair';
                this.updatePaintStatus(windowId, 'Brush selected - smooth strokes! 🖌️');
                break;
            case 'fill':
                canvas.style.cursor = 'crosshair';
                this.updatePaintStatus(windowId, 'Fill bucket ready - splash of color! 🪣');
                break;
            case 'eraser':
                canvas.style.cursor = 'crosshair';
                this.updatePaintStatus(windowId, 'Eraser ready - oops fixer! 🧽');
                break;
            case 'spray':
                canvas.style.cursor = 'crosshair';
                this.updatePaintStatus(windowId, 'Airbrush selected - misty magic! 💨');
                break;
            case 'chihuahua':
                canvas.style.cursor = 'crosshair';
                this.updatePaintStatus(windowId, 'Chihuahua stamp ready - add tiny paws! 🐕');
                break;
            case 'eyedropper':
                canvas.style.cursor = 'crosshair';
                this.updatePaintStatus(windowId, 'Color picker - click to sample! 💧');
                break;
            default:
                canvas.style.cursor = 'crosshair';
                this.updatePaintStatus(windowId, `${toolId} selected - woof! 🐕`);
        }
    }
    
    /**
     * Set tool size
     */
    setToolSize(windowId, size) {
        const state = this.paintStates[windowId];
        state.currentSize = size;
        
        // Update size buttons
        const container = document.getElementById(`size-options-${windowId}`);
        const buttons = container.children;
        
        for (let i = 0; i < buttons.length; i++) {
            const button = buttons[i];
            const isSelected = [1, 3, 5, 8][i] === size;
            button.style.border = `1px ${isSelected ? 'inset' : 'outset'} #C0C0C0`;
            button.style.background = isSelected ? '#B0B0B0' : '#C0C0C0';
        }
        
        this.updatePaintStatus(windowId, `Size set to ${size}px - perfect for tiny details! 🐾`);
    }
    
    /**
     * Set primary color
     */
    setPrimaryColor(windowId, color) {
        const state = this.paintStates[windowId];
        state.primaryColor = color;
        
        const colorDisplay = document.getElementById(`current-color-1-${windowId}`);
        if (colorDisplay) {
            colorDisplay.style.background = color;
        }
        
        this.updatePaintStatus(windowId, `Primary color: ${color} 🎨`);
    }
    
    /**
     * Set secondary color
     */
    setSecondaryColor(windowId, color) {
        const state = this.paintStates[windowId];
        state.secondaryColor = color;
        
        const colorDisplay = document.getElementById(`current-color-2-${windowId}`);
        if (colorDisplay) {
            colorDisplay.style.background = color;
        }
        
        this.updatePaintStatus(windowId, `Secondary color: ${color} 🎨`);
    }
    
    /**
     * Save canvas state for undo
     */
    saveCanvasState(windowId) {
        const state = this.paintStates[windowId];
        const canvas = document.getElementById(`paint-canvas-${windowId}`);
        
        if (canvas) {
            const dataURL = canvas.toDataURL();
            state.undoStack.push(dataURL);
            
            // Limit undo stack size
            if (state.undoStack.length > state.maxUndoSteps) {
                state.undoStack.shift();
            }
            
            // Clear redo stack when new action is performed
            state.redoStack = [];
        }
    }
    
    /**
     * Undo last action
     */
    undoPaint(windowId) {
        const state = this.paintStates[windowId];
        
        if (state.undoStack.length > 1) {
            const current = state.undoStack.pop();
            state.redoStack.push(current);
            
            const previous = state.undoStack[state.undoStack.length - 1];
            this.restoreCanvasState(windowId, previous);
            
            this.updatePaintStatus(windowId, 'Undid last action - oops fixed! ↶');
        } else {
            this.updatePaintStatus(windowId, 'Nothing to undo - canvas is clean! 🐕');
        }
    }
    
    /**
     * Redo last undone action
     */
    redoPaint(windowId) {
        const state = this.paintStates[windowId];
        
        if (state.redoStack.length > 0) {
            const next = state.redoStack.pop();
            state.undoStack.push(next);
            
            this.restoreCanvasState(windowId, next);
            
            this.updatePaintStatus(windowId, 'Redid action - back on track! ↷');
        } else {
            this.updatePaintStatus(windowId, 'Nothing to redo - all caught up! 🐕');
        }
    }
    
    /**
     * Restore canvas from data URL
     */
    restoreCanvasState(windowId, dataURL) {
        const canvas = document.getElementById(`paint-canvas-${windowId}`);
        const ctx = canvas.getContext('2d');
        
        const img = new Image();
        img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
        };
        img.src = dataURL;
    }
    
    /**
     * Clear entire canvas
     */
    clearCanvas(windowId) {
        if (confirm('Clear the entire canvas? This cannot be undone! Woof!')) {
            const canvas = document.getElementById(`paint-canvas-${windowId}`);
            const ctx = canvas.getContext('2d');
            
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            this.saveCanvasState(windowId);
            this.updatePaintStatus(windowId, 'Canvas cleared - fresh start! 🐕✨');
        }
    }
    
    /**
     * Save painting to localStorage
     */
    savePainting(windowId) {
        const canvas = document.getElementById(`paint-canvas-${windowId}`);
        if (canvas) {
            const dataURL = canvas.toDataURL();
            localStorage.setItem('twigos-painting', dataURL);
            this.updatePaintStatus(windowId, 'Masterpiece saved! Woof! 💾🐕');
        }
    }
    
    /**
     * Update paint status message
     */
    updatePaintStatus(windowId, message) {
        const statusText = document.getElementById(`status-text-${windowId}`);
        if (statusText) {
            statusText.textContent = message;
        }
    }
    
    /**
     * Utility functions for color conversion
     */
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
    
    rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }
    
    /* ========================================
       FILE EXPLORER METHODS
       ======================================== */
    
    /**
     * Initialize the simulated file system
     * Creates a chihuahua-themed folder structure
     */
    initializeFileSystem() {
        if (this.fileSystem) return; // Already initialized
        
        this.fileSystem = {
            'Desktop': {
                type: 'folder',
                icon: '🖥️',
                children: {
                    'File Explorer.lnk': { type: 'file', icon: '📁', size: '1 KB', modified: '12/25/2024 2:30 PM' },
                    'TwigNotes.lnk': { type: 'file', icon: '📝', size: '1 KB', modified: '12/25/2024 2:30 PM' },
                    'ChiPet.lnk': { type: 'file', icon: '<img src="photos/mouse_cursor.png" alt="Mouse Cursor" style="width: 16px; height: 16px; object-fit: contain;">', size: '1 KB', modified: '12/25/2024 2:30 PM' },
                    'My Bone Collection.txt': { type: 'file', icon: '📄', size: '2 KB', modified: '12/20/2024 10:15 AM' }
                }
            },
            'Documents': {
                type: 'folder',
                icon: '📁',
                children: {
                    'Chihuahua Care Guide.txt': { type: 'file', icon: '📄', size: '15 KB', modified: '12/20/2024 3:45 PM' },
                    'Tiny Dog Training Tips.doc': { type: 'file', icon: '📄', size: '8 KB', modified: '12/18/2024 9:20 AM' },
                    'Bark Dictionary.txt': { type: 'file', icon: '📄', size: '5 KB', modified: '12/15/2024 11:30 AM' },
                    'My Diary.txt': { type: 'file', icon: '📝', size: '3 KB', modified: '12/24/2024 8:45 PM' },
                    'Chihuahua Facts': {
                        type: 'folder',
                        icon: '📁',
                        children: {
                            'Size Comparison.txt': { type: 'file', icon: '📄', size: '2 KB', modified: '12/10/2024 2:15 PM' },
                            'Famous Chihuahuas.txt': { type: 'file', icon: '📄', size: '6 KB', modified: '12/12/2024 4:20 PM' }
                        }
                    }
                }
            },
            'Pictures': {
                type: 'folder',
                icon: '🖼️',
                children: {
                    'Chihuahua Selfies': {
                        type: 'folder',
                        icon: '📁',
                        children: {
                            'tiny_but_fierce.jpg': { type: 'file', icon: '🖼️', size: '245 KB', modified: '12/22/2024 6:30 PM' },
                            'wearing_sweater.jpg': { type: 'file', icon: '🖼️', size: '198 KB', modified: '12/21/2024 4:15 PM' },
                            'big_attitude.jpg': { type: 'file', icon: '🖼️', size: '312 KB', modified: '12/20/2024 7:45 AM' }
                        }
                    },
                    'Vacation Photos': {
                        type: 'folder',
                        icon: '📁',
                        children: {
                            'beach_day.jpg': { type: 'file', icon: '🖼️', size: '425 KB', modified: '11/15/2024 2:30 PM' },
                            'park_adventure.jpg': { type: 'file', icon: '🖼️', size: '358 KB', modified: '11/15/2024 3:45 PM' }
                        }
                    },
                    'family_portrait.jpg': { type: 'file', icon: '🖼️', size: '567 KB', modified: '12/25/2024 12:00 PM' }
                }
            },
            'Programs': {
                type: 'folder',
                icon: '💾',
                children: {
                    'TwigOS System': {
                        type: 'folder',
                        icon: '📁',
                        children: {
                            'File Explorer.exe': { type: 'file', icon: '📁', size: '45 KB', modified: '12/25/2024 1:00 PM' },
                            'TwigNotes.exe': { type: 'file', icon: '📝', size: '32 KB', modified: '12/25/2024 1:00 PM' },
                            'ChiPet.exe': { type: 'file', icon: '<img src="photos/mouse_cursor.png" alt="Mouse Cursor" style="width: 16px; height: 16px; object-fit: contain;">', size: '28 KB', modified: '12/25/2024 1:00 PM' }
                        }
                    },
                    'Games': {
                        type: 'folder',
                        icon: '🎮',
                        children: {
                            'Chihuahua Solitaire.exe': { type: 'file', icon: '🎮', size: '156 KB', modified: '12/10/2024 8:30 AM' },
                            'Tiny Dog Racing.exe': { type: 'file', icon: '🎮', size: '89 KB', modified: '12/05/2024 3:20 PM' }
                        }
                    }
                }
            },
            'ChiPet': {
                type: 'folder',
                icon: '🐕',
                children: {
                    'Outfits': {
                        type: 'folder',
                        icon: '👗',
                        children: {
                            'bow_tie.png': { type: 'file', icon: '🖼️', size: '12 KB', modified: '12/15/2024 4:20 PM' },
                            'winter_sweater.png': { type: 'file', icon: '🖼️', size: '18 KB', modified: '12/01/2024 10:15 AM' },
                            'party_hat.png': { type: 'file', icon: '🖼️', size: '9 KB', modified: '12/20/2024 7:30 PM' }
                        }
                    },
                    'Health Records': {
                        type: 'folder',
                        icon: '📋',
                        children: {
                            'feeding_schedule.txt': { type: 'file', icon: '📄', size: '3 KB', modified: '12/24/2024 9:00 AM' },
                            'happiness_log.txt': { type: 'file', icon: '📄', size: '8 KB', modified: '12/25/2024 2:15 PM' }
                        }
                    },
                    'Treats Inventory.txt': { type: 'file', icon: '🍖', size: '2 KB', modified: '12/23/2024 6:45 PM' }
                }
            }
        };
    }
    
    /**
     * Initialize explorer state for a window
     */
    initializeExplorerState(windowId) {
        if (!this.explorerStates) {
            this.explorerStates = {};
        }
        
        this.explorerStates[windowId] = {
            currentPath: 'Desktop',
            history: ['Desktop'],
            historyIndex: 0,
            viewMode: 'list', // 'list' or 'icons'
            selectedItems: [],
            clipboard: null,
            clipboardAction: null // 'cut' or 'copy'
        };
    }
    
    /**
     * Get toolbar button style for consistent 90s look
     */
    getToolbarButtonStyle() {
        return `
            padding: 3px 6px; 
            font-size: 12px; 
            border: 1px outset #C0C0C0; 
            background: #C0C0C0; 
            cursor: pointer;
            outline: none;
        `;
    }
    
    /**
     * Build the folder tree navigation
     */
    buildFolderTree(windowId) {
        const treeContainer = document.getElementById(`folder-tree-${windowId}`);
        if (!treeContainer) return;
        
        const tree = document.createElement('div');
        tree.style.marginTop = '8px';
        
        // Add root folders
        Object.keys(this.fileSystem).forEach(folderName => {
            const folder = this.fileSystem[folderName];
            if (folder.type === 'folder') {
                const folderElement = this.createTreeFolder(windowId, folderName, folder, 0);
                tree.appendChild(folderElement);
            }
        });
        
        treeContainer.appendChild(tree);
    }
    
    /**
     * Create a folder element for the tree
     */
    createTreeFolder(windowId, name, folder, indent) {
        const folderDiv = document.createElement('div');
        folderDiv.style.marginLeft = (indent * 12) + 'px';
        
        const header = document.createElement('div');
        header.style.cssText = `
            padding: 1px 2px; 
            cursor: pointer; 
            user-select: none; 
            font-size: 11px;
            display: flex;
            align-items: center;
            gap: 2px;
        `;
        
        header.innerHTML = `<span>▶</span><span>${folder.icon}</span><span>${name}</span>`;
        
        header.addEventListener('click', () => {
            this.navigateToPath(windowId, name);
            this.toggleTreeFolder(header, windowId, name, folder, indent);
        });
        
        folderDiv.appendChild(header);
        return folderDiv;
    }
    
    /**
     * Toggle folder expansion in tree
     */
    toggleTreeFolder(header, windowId, name, folder, indent) {
        const arrow = header.querySelector('span');
        const folderDiv = header.parentElement;
        
        if (arrow.textContent === '▶') {
            // Expand
            arrow.textContent = '▼';
            
            // Add subfolders
            if (folder.children) {
                Object.keys(folder.children).forEach(childName => {
                    const child = folder.children[childName];
                    if (child.type === 'folder') {
                        const childElement = this.createTreeFolder(windowId, childName, child, indent + 1);
                        folderDiv.appendChild(childElement);
                    }
                });
            }
        } else {
            // Collapse
            arrow.textContent = '▶';
            
            // Remove subfolders
            const children = Array.from(folderDiv.children).slice(1);
            children.forEach(child => child.remove());
        }
    }
    
    /**
     * Navigate to a specific path
     */
    navigateToPath(windowId, path) {
        const state = this.explorerStates[windowId];
        if (!state) return;
        
        // Update history if this is a new navigation
        if (path !== state.currentPath) {
            state.history = state.history.slice(0, state.historyIndex + 1);
            state.history.push(path);
            state.historyIndex = state.history.length - 1;
        }
        
        state.currentPath = path;
        state.selectedItems = [];
        
        this.updateAddressBar(windowId, path);
        this.updateFileList(windowId);
        this.updateNavigationButtons(windowId);
        this.updateStatusBar(windowId);
    }
    
    /**
     * Update the address bar
     */
    updateAddressBar(windowId, path) {
        const addressBar = document.getElementById(`address-bar-${windowId}`);
        if (addressBar) {
            addressBar.value = `C:\\${path.replace(/\//g, '\\')}`;
        }
    }
    
    /**
     * Update the file list view
     */
    updateFileList(windowId) {
        const fileListContainer = document.getElementById(`file-list-${windowId}`);
        const state = this.explorerStates[windowId];
        if (!fileListContainer || !state) return;
        
        const currentFolder = this.getCurrentFolder(state.currentPath);
        if (!currentFolder || !currentFolder.children) {
            fileListContainer.innerHTML = '<div style="padding: 20px; text-align: center; color: #666;">¡Ay, chihuahua! No files here, just tumbleweeds and tiny paw prints 🐾</div>';
            return;
        }
        
        // Create file list
        const fileList = document.createElement('div');
        fileList.style.cssText = state.viewMode === 'list' ? 
            'display: table; width: 100%; font-size: 11px;' :
            'display: flex; flex-wrap: wrap; padding: 8px; gap: 8px;';
        
        // Add files and folders
        Object.keys(currentFolder.children).forEach((itemName, index) => {
            const item = currentFolder.children[itemName];
            const itemElement = this.createFileListItem(windowId, itemName, item, state.viewMode, index);
            fileList.appendChild(itemElement);
        });
        
        fileListContainer.innerHTML = '';
        fileListContainer.appendChild(fileList);
    }
    
    /**
     * Create a file list item
     */
    createFileListItem(windowId, name, item, viewMode, index) {
        const state = this.explorerStates[windowId];
        
        if (viewMode === 'list') {
            const row = document.createElement('div');
            row.style.cssText = `
                display: table-row;
                background: ${index % 2 === 0 ? 'white' : '#F0F0F0'};
                cursor: pointer;
            `;
            
            row.innerHTML = `
                <div style="display: table-cell; padding: 2px 8px; border-bottom: 1px solid #E0E0E0;">${item.icon} ${name}</div>
                <div style="display: table-cell; padding: 2px 8px; border-bottom: 1px solid #E0E0E0; width: 80px;">${item.size || ''}</div>
                <div style="display: table-cell; padding: 2px 8px; border-bottom: 1px solid #E0E0E0; width: 140px;">${item.modified || ''}</div>
            `;
            
            this.setupFileItemEvents(windowId, row, name, item);
            return row;
        } else {
            // Icon view
            const iconDiv = document.createElement('div');
            iconDiv.style.cssText = `
                width: 64px;
                text-align: center;
                cursor: pointer;
                padding: 4px;
                font-size: 10px;
            `;
            
            iconDiv.innerHTML = `
                <div style="font-size: 32px; margin-bottom: 2px;">${item.icon}</div>
                <div style="word-wrap: break-word;">${name}</div>
            `;
            
            this.setupFileItemEvents(windowId, iconDiv, name, item);
            return iconDiv;
        }
    }
    
    /**
     * Setup event handlers for file items
     */
    setupFileItemEvents(windowId, element, name, item) {
        const state = this.explorerStates[windowId];
        
        // Single click - select
        element.addEventListener('click', (e) => {
            e.stopPropagation();
            
            if (!e.ctrlKey) {
                state.selectedItems = [];
                document.querySelectorAll(`#file-list-${windowId} .selected`).forEach(el => {
                    el.classList.remove('selected');
                });
            }
            
            element.classList.add('selected');
            element.style.background = '#0078D4';
            element.style.color = 'white';
            
            if (!state.selectedItems.includes(name)) {
                state.selectedItems.push(name);
            }
            
            this.updateStatusBar(windowId);
        });
        
        // Double click - open
        element.addEventListener('dblclick', () => {
            if (item.type === 'folder') {
                const newPath = state.currentPath + '/' + name;
                this.navigateToPath(windowId, newPath);
            } else {
                this.openFile(windowId, name, item);
            }
        });
        
        // Right click - context menu
        element.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.showFileContextMenu(windowId, e.clientX, e.clientY, name, item);
        });
    }
    
    /**
     * Get current folder object from path
     */
    getCurrentFolder(path) {
        const parts = path.split('/').filter(p => p);
        let current = this.fileSystem;
        
        for (const part of parts) {
            if (current[part] && current[part].type === 'folder') {
                current = current[part].children || {};
            } else {
                return null;
            }
        }
        
        return { children: current };
    }
    
    /**
     * Navigation methods
     */
    navigateBack(windowId) {
        const state = this.explorerStates[windowId];
        if (state.historyIndex > 0) {
            state.historyIndex--;
            const path = state.history[state.historyIndex];
            state.currentPath = path;
            this.updateAddressBar(windowId, path);
            this.updateFileList(windowId);
            this.updateNavigationButtons(windowId);
            this.updateStatusBar(windowId);
        }
    }
    
    navigateForward(windowId) {
        const state = this.explorerStates[windowId];
        if (state.historyIndex < state.history.length - 1) {
            state.historyIndex++;
            const path = state.history[state.historyIndex];
            state.currentPath = path;
            this.updateAddressBar(windowId, path);
            this.updateFileList(windowId);
            this.updateNavigationButtons(windowId);
            this.updateStatusBar(windowId);
        }
    }
    
    navigateUp(windowId) {
        const state = this.explorerStates[windowId];
        const pathParts = state.currentPath.split('/').filter(p => p);
        
        if (pathParts.length > 1) {
            pathParts.pop();
            const parentPath = pathParts.join('/');
            this.navigateToPath(windowId, parentPath);
        } else if (pathParts.length === 1) {
            // Go to root
            this.navigateToPath(windowId, 'Desktop');
        }
    }
    
    navigateHome(windowId) {
        this.navigateToPath(windowId, 'Desktop');
    }
    
    /**
     * Update navigation button states
     */
    updateNavigationButtons(windowId) {
        const state = this.explorerStates[windowId];
        const backBtn = document.getElementById(`back-btn-${windowId}`);
        const forwardBtn = document.getElementById(`forward-btn-${windowId}`);
        const upBtn = document.getElementById(`up-btn-${windowId}`);
        
        if (backBtn) {
            backBtn.disabled = state.historyIndex <= 0;
        }
        if (forwardBtn) {
            forwardBtn.disabled = state.historyIndex >= state.history.length - 1;
        }
        if (upBtn) {
            const pathParts = state.currentPath.split('/').filter(p => p);
            upBtn.disabled = pathParts.length === 0;
        }
    }
    
    /**
     * Toggle between list and icon view
     */
    toggleView(windowId) {
        const state = this.explorerStates[windowId];
        state.viewMode = state.viewMode === 'list' ? 'icons' : 'list';
        this.updateFileList(windowId);
    }
    
    /**
     * Refresh explorer view
     */
    refreshExplorer(windowId) {
        this.updateFileList(windowId);
        this.showSystemNotification('File Explorer', 'Tiny paws refreshed the view! Woof! 🐕');
    }
    
    /**
     * Update status bar
     */
    updateStatusBar(windowId) {
        const state = this.explorerStates[windowId];
        const statusBar = document.getElementById(`status-bar-${windowId}`);
        
        if (statusBar) {
            const currentFolder = this.getCurrentFolder(state.currentPath);
            const itemCount = currentFolder && currentFolder.children ? Object.keys(currentFolder.children).length : 0;
            const selectedCount = state.selectedItems.length;
            
            let statusText = 'Ready';
            if (selectedCount > 0) {
                statusText += ` • ${selectedCount} item${selectedCount > 1 ? 's' : ''} selected`;
            } else {
                statusText += ` • ${itemCount} item${itemCount !== 1 ? 's' : ''}`;
            }
            
            statusBar.textContent = statusText;
        }
    }
    
    /**
     * Open a file (show file info dialog)
     */
    openFile(windowId, name, item) {
        const fileInfo = `
File: ${name}
Type: ${item.type === 'folder' ? 'Folder' : 'File'}
Size: ${item.size || 'Unknown'}
Modified: ${item.modified || 'Unknown'}

¡Ay, chihuahua! This is just a simulation - tiny paws can't actually open files yet! 🐾

But imagine the possibilities:
• Text files could open in TwigNotes
• Images could show in a picture viewer
• Programs could launch their applications

Maybe in TwigOS v2.0! Woof! 🐕
        `;
        
        alert(fileInfo);
    }
    
    /**
     * Setup context menu for explorer
     */
    setupExplorerContextMenu(windowId) {
        const fileList = document.getElementById(`file-list-${windowId}`);
        
        if (!fileList) {
            console.log(`🐕 File list not found for window ${windowId}, skipping context menu setup`);
            return;
        }
        
        // Right-click on empty space
        fileList.addEventListener('contextmenu', (e) => {
            if (e.target === fileList || e.target.closest('.file-item') === null) {
                e.preventDefault();
                this.showFolderContextMenu(windowId, e.clientX, e.clientY);
            }
        });
    }
    
    /**
     * Show context menu for files
     */
    showFileContextMenu(windowId, x, y, fileName, item) {
        // Simple alert for now - could be enhanced with actual context menu
        const actions = [
            'Open',
            '---',
            'Cut',
            'Copy',
            '---',
            'Delete',
            'Rename',
            '---',
            'Properties'
        ];
        
        const action = prompt(`¡Ay, chihuahua! Right-click menu for "${fileName}":\n\n` + 
                             actions.join('\n') + 
                             '\n\nTiny paws are working on a proper context menu! For now, type an action:',
                             'Properties');
        
        if (action) {
            this.handleFileAction(windowId, action.toLowerCase(), fileName, item);
        }
    }
    
    /**
     * Show context menu for folder background
     */
    showFolderContextMenu(windowId, x, y) {
        const actions = [
            'Refresh',
            '---',
            'Paste',
            '---',
            'New Folder',
            '---',
            'Properties'
        ];
        
        const action = prompt(`¡Ay, chihuahua! Folder context menu:\n\n` + 
                             actions.join('\n') + 
                             '\n\nTiny paws are working on a proper context menu! For now, type an action:',
                             'Refresh');
        
        if (action) {
            this.handleFolderAction(windowId, action.toLowerCase());
        }
    }
    
    /**
     * Handle file actions
     */
    handleFileAction(windowId, action, fileName, item) {
        const state = this.explorerStates[windowId];
        
        switch (action) {
            case 'open':
                this.openFile(windowId, fileName, item);
                break;
            case 'copy':
                state.clipboard = { name: fileName, item: item };
                state.clipboardAction = 'copy';
                this.showSystemNotification('File Explorer', `Copied "${fileName}" to clipboard! Woof! 📋`);
                break;
            case 'cut':
                state.clipboard = { name: fileName, item: item };
                state.clipboardAction = 'cut';
                this.showSystemNotification('File Explorer', `Cut "${fileName}" to clipboard! Woof! ✂️`);
                break;
            case 'properties':
                this.openFile(windowId, fileName, item);
                break;
            default:
                this.showSystemNotification('File Explorer', `¡Ay, chihuahua! "${action}" is not implemented yet! Tiny paws are still working on it! 🐾`);
        }
    }
    
    /**
     * Handle folder actions
     */
    handleFolderAction(windowId, action) {
        switch (action) {
            case 'refresh':
                this.refreshExplorer(windowId);
                break;
            case 'paste':
                const state = this.explorerStates[windowId];
                if (state.clipboard) {
                    this.showSystemNotification('File Explorer', `¡Ay, chihuahua! Pasted "${state.clipboard.name}"! (Well, pretended to!) 🐾`);
                } else {
                    this.showSystemNotification('File Explorer', 'Nothing to paste! Clipboard is empty like a food bowl! 🐕');
                }
                break;
            default:
                this.showSystemNotification('File Explorer', `¡Ay, chihuahua! "${action}" is not implemented yet! Tiny paws are still working on it! 🐾`);
        }
    }
    
    /* ========================================
       UTILITY METHODS
       ======================================== */
    
    /**
     * Show a system notification (like Windows 95 message boxes)
     */
    showSystemNotification(title, message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'system-notification';
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #DDDDDD;
            border: 1px solid #000000;
            padding: 8px 12px;
            font-size: 12px;
            z-index: 3000;
            box-shadow: 2px 2px 6px rgba(0, 0, 0, 0.4);
            max-width: 300px;
        `;
        
        notification.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 4px;">${title}</div>
            <div>${message}</div>
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 3000);
    }
    
    /**
     * Utility: Create dialog box
     */
    createDialog(title, content, buttons = []) {
        const overlay = document.createElement('div');
        overlay.className = 'dialog-overlay';
        
        const dialog = document.createElement('div');
        dialog.className = 'dialog-box';
        
        dialog.innerHTML = `
            <div class="dialog-title-bar">${title}</div>
            <div class="dialog-content">${content}</div>
            <div class="dialog-buttons">
                ${buttons.map(btn => `<button onclick="${btn.action}">${btn.text}</button>`).join('')}
            </div>
        `;
        
        overlay.appendChild(dialog);
        document.body.appendChild(overlay);
        
        return overlay;
    }
    
    /**
     * Utility: Show confirmation dialog
     */
    showConfirmDialog(title, message, onConfirm, onCancel) {
        const overlay = this.createDialog(title, message, [
            { text: 'Cancel', action: 'this.closeDialog()' },
            { text: 'OK', action: 'this.confirmDialog()' }
        ]);
        
        // Add event handlers
        overlay.querySelector('button').onclick = () => {
            document.body.removeChild(overlay);
            if (onCancel) onCancel();
        };
        
        overlay.querySelectorAll('button')[1].onclick = () => {
            document.body.removeChild(overlay);
            if (onConfirm) onConfirm();
        };
    }
    
    /**
     * Utility: Generate unique ID
     */
    generateId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    /**
     * Utility: Debounce function calls
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    /**
     * Utility: Throttle function calls
     */
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
    
    /**
     * Update wallpaper file options when theme changes
     */
    updateWallpaperOptions(windowId) {
        const themeSelect = document.getElementById(`wallpaper-theme-${windowId}`);
        const fileSelector = document.getElementById(`wallpaper-file-selector-${windowId}`);
        const fileSelect = document.getElementById(`wallpaper-file-${windowId}`);
        
        if (!themeSelect || !fileSelector || !fileSelect) return;
        
        const theme = themeSelect.value;
        
        // Hide file selector for non-photo themes
        if (theme === 'default' || theme === 'platinum' || theme === 'graphite') {
            fileSelector.style.display = 'none';
            return;
        }
        
        // Show file selector and populate options
        fileSelector.style.display = 'block';
        fileSelect.innerHTML = '<option value="">Choose a photo...</option>';
        
        let photos = [];
        switch (theme) {
            case 'twig-pics':
                photos = [
                    { path: 'photos/twig_pics/IMG_1150.jpg', name: 'IMG_1150.jpg' },
                    { path: 'photos/twig_pics/IMG_1174.jpeg', name: 'IMG_1174.jpeg' },
                    { path: 'photos/twig_pics/IMG_2117.jpg', name: 'IMG_2117.jpg' },
                    { path: 'photos/twig_pics/IMG_2329.jpeg', name: 'IMG_2329.jpeg' },
                    { path: 'photos/twig_pics/IMG_3869.jpg', name: 'IMG_3869.jpg' },
                    { path: 'photos/twig_pics/IMG_4380.jpg', name: 'IMG_4380.jpg' },
                    { path: 'photos/twig_pics/IMG_4428.jpg', name: 'IMG_4428.jpg' },
                    { path: 'photos/twig_pics/IMG_6384.jpg', name: 'IMG_6384.jpg' },
                    { path: 'photos/twig_pics/IMG_9522.jpg', name: 'IMG_9522.jpg' },
                    { path: 'photos/twig_pics/IMG_7759.jpeg', name: 'IMG_7759.jpeg' },
                    { path: 'photos/twig_pics/IMG_6572.jpeg', name: 'IMG_6572.jpeg' },
                    { path: 'photos/twig_pics/IMG_7347.jpeg', name: 'IMG_7347.jpeg' }
                ];
                break;
            case 'twigs-art':
                photos = [
                    { path: 'photos/twigs_art/77B3F886-0EC5-470A-9727-449732BCC4AF.PNG', name: '77B3F886-0EC5-470A-9727-449732BCC4AF.PNG' },
                    { path: 'photos/twigs_art/D5286EE9-465E-4D2C-8841-927727999A0C.PNG', name: 'D5286EE9-465E-4D2C-8841-927727999A0C.PNG' },
                    { path: 'photos/twigs_art/6BB94897-79BC-42EC-9CD0-D1DEDC1B4329.PNG', name: '6BB94897-79BC-42EC-9CD0-D1DEDC1B4329.PNG' },
                    { path: 'photos/twigs_art/F3016339-8611-4E71-B353-A4B9D2428128.PNG', name: 'F3016339-8611-4E71-B353-A4B9D2428128.PNG' },
                    { path: 'photos/twigs_art/A60FABFC-1B05-4904-A58F-8590190CEA95.PNG', name: 'A60FABFC-1B05-4904-A58F-8590190CEA95.PNG' },
                    { path: 'photos/twigs_art/8977968E-9C50-42FD-A940-164D5C2958EA.PNG', name: '8977968E-9C50-42FD-A940-164D5C2958EA.PNG' },
                    { path: 'photos/twigs_art/7B81398A-1C77-4692-A9A4-A9B54A489970.PNG', name: '7B81398A-1C77-4692-A9A4-A9B54A489970.PNG' },
                    { path: 'photos/twigs_art/FC8E84F0-1B72-4CEA-8C6B-26981D27A1D6.PNG', name: 'FC8E84F0-1B72-4CEA-8C6B-26981D27A1D6.PNG' }
                ];
                break;
            case 'twigs-gf-jojoto':
                photos = [
                    { path: 'photos/twigs_gf_jojoto/IMG_3932.jpeg', name: 'IMG_3932.jpeg' },
                    { path: 'photos/twigs_gf_jojoto/IMG_6744.JPG', name: 'IMG_6744.JPG' }
                ];
                break;
        }
        
        // Add photo options to dropdown
        photos.forEach(photo => {
            const option = document.createElement('option');
            option.value = photo.path;
            option.textContent = photo.name;
            fileSelect.appendChild(option);
        });
    }
    
    /**
     * Change wallpaper theme
     */
    changeWallpaper(windowId) {
        const themeSelect = document.getElementById(`wallpaper-theme-${windowId}`);
        const fileSelect = document.getElementById(`wallpaper-file-${windowId}`);
        if (!themeSelect) return;
        
        const theme = themeSelect.value;
        const selectedFile = fileSelect ? fileSelect.value : '';
        const wallpaper = document.getElementById('wallpaper');
        if (!wallpaper) {
            console.error('🐕 Wallpaper element not found!');
            return;
        }
        
        // Remove existing theme classes and background image
        wallpaper.classList.remove('platinum', 'graphite');
        wallpaper.style.backgroundImage = 'none';
        
        // Apply new theme
        if (theme === 'twig-pics' || theme === 'twigs-art' || theme === 'twigs-gf-jojoto') {
            if (selectedFile) {
                // Use selected file
                wallpaper.style.backgroundImage = `url('${selectedFile}')`;
                wallpaper.style.backgroundSize = 'cover';
                wallpaper.style.backgroundPosition = 'center';
            } else {
                // Use random file from the theme
                let photos = [];
                switch (theme) {
                    case 'twig-pics':
                        photos = [
                            'photos/twig_pics/IMG_1150.jpg',
                            'photos/twig_pics/IMG_1174.jpeg',
                            'photos/twig_pics/IMG_2117.jpg',
                            'photos/twig_pics/IMG_2329.jpeg',
                            'photos/twig_pics/IMG_3869.jpg',
                            'photos/twig_pics/IMG_4380.jpg',
                            'photos/twig_pics/IMG_4428.jpg',
                            'photos/twig_pics/IMG_6384.jpg',
                            'photos/twig_pics/IMG_9522.jpg',
                            'photos/twig_pics/IMG_7759.jpeg',
                            'photos/twig_pics/IMG_6572.jpeg',
                            'photos/twig_pics/IMG_7347.jpeg'
                        ];
                        break;
                    case 'twigs-art':
                        photos = [
                            'photos/twigs_art/77B3F886-0EC5-470A-9727-449732BCC4AF.PNG',
                            'photos/twigs_art/D5286EE9-465E-4D2C-8841-927727999A0C.PNG',
                            'photos/twigs_art/6BB94897-79BC-42EC-9CD0-D1DEDC1B4329.PNG',
                            'photos/twigs_art/F3016339-8611-4E71-B353-A4B9D2428128.PNG',
                            'photos/twigs_art/A60FABFC-1B05-4904-A58F-8590190CEA95.PNG',
                            'photos/twigs_art/8977968E-9C50-42FD-A940-164D5C2958EA.PNG',
                            'photos/twigs_art/7B81398A-1C77-4692-A9A4-A9B54A489970.PNG',
                            'photos/twigs_art/FC8E84F0-1B72-4CEA-8C6B-26981D27A1D6.PNG'
                        ];
                        break;
                    case 'twigs-gf-jojoto':
                        photos = [
                            'photos/twigs_gf_jojoto/IMG_3932.jpeg',
                            'photos/twigs_gf_jojoto/IMG_6744.JPG'
                        ];
                        break;
                }
                const randomPic = photos[Math.floor(Math.random() * photos.length)];
                wallpaper.style.backgroundImage = `url('${randomPic}')`;
                wallpaper.style.backgroundSize = 'cover';
                wallpaper.style.backgroundPosition = 'center';
            }
        } else if (theme === 'platinum') {
            wallpaper.classList.add('platinum');
        } else if (theme === 'graphite') {
            wallpaper.classList.add('graphite');
        }
        
        // Save preference
        localStorage.setItem('twigos-wallpaper', theme);
        if (selectedFile) {
            localStorage.setItem('twigos-wallpaper-file', selectedFile);
        }
        
        this.showSystemNotification('System Preferences', 'Wallpaper changed! Woof! 🐕');
    }
    
    /**
     * Load saved preferences
     */
    loadPreferences(windowId) {
        // Load wallpaper theme
        const savedTheme = localStorage.getItem('twigos-wallpaper');
        if (savedTheme) {
            const select = document.getElementById(`wallpaper-theme-${windowId}`);
            if (select) {
                select.value = savedTheme;
                // Update file options for photo themes
                this.updateWallpaperOptions(windowId);
                
                // Load saved file selection
                const savedFile = localStorage.getItem('twigos-wallpaper-file');
                if (savedFile && (savedTheme === 'twig-pics' || savedTheme === 'twigs-art' || savedTheme === 'twigs-gf-jojoto')) {
                    const fileSelect = document.getElementById(`wallpaper-file-${windowId}`);
                    if (fileSelect) {
                        fileSelect.value = savedFile;
                    }
                }
                
                this.changeWallpaper(windowId);
            }
        }
        
        // Load other preferences
        const animationsEnabled = localStorage.getItem('twigos-animations') !== 'false';
        const soundsEnabled = localStorage.getItem('twigos-sounds') === 'true';
        
        const animationsCheckbox = document.getElementById(`animations-enabled-${windowId}`);
        const soundsCheckbox = document.getElementById(`sounds-enabled-${windowId}`);
        
        if (animationsCheckbox) animationsCheckbox.checked = animationsEnabled;
        if (soundsCheckbox) soundsCheckbox.checked = soundsEnabled;
    }
    
    /**
     * Save preferences
     */
    savePreferences(windowId) {
        const animationsCheckbox = document.getElementById(`animations-enabled-${windowId}`);
        const soundsCheckbox = document.getElementById(`sounds-enabled-${windowId}`);
        
        if (animationsCheckbox) {
            localStorage.setItem('twigos-animations', animationsCheckbox.checked.toString());
        }
        
        if (soundsCheckbox) {
            localStorage.setItem('twigos-sounds', soundsCheckbox.checked.toString());
        }
        
        this.showSystemNotification('System Preferences', 'Preferences saved! Woof! ⚙️');
    }
    
    // Puppy Love app methods
    handlePuppyLoveChoice(windowId, choice) {
        const profileCard = document.getElementById(`profile-card-${windowId}`);
        const contentArea = document.getElementById(`puppylove-content-${windowId}`);
        const chatInterface = document.getElementById(`chat-interface-${windowId}`);
        
        if (!profileCard || !contentArea || !chatInterface) return;
        
        // Add heart animation effect
        this.addHeartAnimation(profileCard);
        
        // Show choice feedback
        let message = choice === 'marry' ? 
            "💍 It's a match! Twig wants to marry you!" : 
            "💖💖💖 IT'S A SUPER MATCH! Twig wants to MARRYYYYY you!";
        
        // Create match notification
        profileCard.innerHTML = `
            <div style="padding: 40px; text-align: center; background: linear-gradient(135deg, #FFB6C1, #FF69B4); color: white; height: 300px; display: flex; flex-direction: column; justify-content: center; align-items: center;">
                <div style="font-size: 48px; margin-bottom: 20px; animation: heartBeat 1s infinite;">💖</div>
                <div style="font-size: 16px; font-weight: bold; margin-bottom: 10px;">IT'S A MATCH!</div>
                <div style="font-size: 12px; margin-bottom: 20px;">${message}</div>
                <div style="font-size: 11px; opacity: 0.9;">Opening chat in 3 seconds...</div>
            </div>
        `;
        
        // Start chat after animation
        setTimeout(() => {
            contentArea.style.display = 'none';
            chatInterface.style.display = 'flex';
            this.initializeChat(windowId, choice);
        }, 3000);
    }
    
    addHeartAnimation(element) {
        // Create floating hearts animation
        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                const heart = document.createElement('div');
                heart.innerHTML = '💖';
                heart.style.position = 'absolute';
                heart.style.left = Math.random() * 100 + '%';
                heart.style.top = '100%';
                heart.style.fontSize = '20px';
                heart.style.pointerEvents = 'none';
                heart.style.animation = 'floatUp 2s ease-out forwards';
                heart.style.zIndex = '9999';
                
                element.appendChild(heart);
                
                setTimeout(() => {
                    if (heart.parentNode) {
                        heart.parentNode.removeChild(heart);
                    }
                }, 2000);
            }, i * 200);
        }
    }
    
    initializeChat(windowId, choice) {
        const chatMessages = document.getElementById(`chat-messages-${windowId}`);
        if (!chatMessages) return;
        
        // Load saved chat or create initial messages
        const savedChat = localStorage.getItem(`twigos-puppylove-chat-${windowId}`);
        if (savedChat) {
            chatMessages.innerHTML = savedChat;
        } else {
            // Initial conversation based on choice
            const initialMessages = choice === 'marry' ? [
                { sender: 'jojoto', message: 'OMG! We matched! 💍 I am so excited!', time: this.getCurrentTime() },
                { sender: 'jojoto', message: 'I love cheese too! And long naps in the sun ☀️', time: this.getCurrentTime() },
                { sender: 'twig', message: 'Woof! This is perfect! Want to plan our wedding? 🐕💒', time: this.getCurrentTime() }
            ] : [
                { sender: 'jojoto', message: 'YESSSSS! MARRYYYYY! 💖💖💖💖', time: this.getCurrentTime() },
                { sender: 'jojoto', message: 'I have been waiting for you my whole life! 🥺💕', time: this.getCurrentTime() },
                { sender: 'twig', message: 'WOOOOOF! Let\'s have the biggest wedding ever! 🎊🐕', time: this.getCurrentTime() }
            ];
            
            this.displayChatMessages(windowId, initialMessages);
        }
    }
    
    sendChatMessage(windowId) {
        const chatInput = document.getElementById(`chat-input-${windowId}`);
        const chatMessages = document.getElementById(`chat-messages-${windowId}`);
        
        if (!chatInput || !chatMessages || !chatInput.value.trim()) return;
        
        const message = chatInput.value.trim();
        chatInput.value = '';
        
        // Add Twig's message
        this.addChatMessage(windowId, 'twig', message);
        
        // Generate Jojoto's response after a delay
        setTimeout(() => {
            const response = this.generateJojotoResponse(message);
            this.addChatMessage(windowId, 'jojoto', response);
        }, 1000 + Math.random() * 2000); // Random delay 1-3 seconds
    }
    
    addChatMessage(windowId, sender, message) {
        const chatMessages = document.getElementById(`chat-messages-${windowId}`);
        if (!chatMessages) return;
        
        const messageDiv = document.createElement('div');
        const isJojoto = sender === 'jojoto';
        
        messageDiv.style.display = 'flex';
        messageDiv.style.justifyContent = isJojoto ? 'flex-start' : 'flex-end';
        messageDiv.style.marginBottom = '10px';
        
        messageDiv.innerHTML = `
            <div style="max-width: 80%; padding: 8px 12px; border-radius: 18px; font-size: 12px; ${
                isJojoto ? 
                'background: #F0F0F0; color: #333; margin-right: 20px;' : 
                'background: #FF69B4; color: white; margin-left: 20px;'
            }">
                <div style="font-weight: bold; font-size: 10px; margin-bottom: 4px; opacity: 0.8;">
                    ${isJojoto ? '💕 Jojoto' : '🐕 Twig'}
                </div>
                <div>${message}</div>
                <div style="font-size: 9px; opacity: 0.7; margin-top: 4px; text-align: right;">
                    ${this.getCurrentTime()}
                </div>
            </div>
        `;
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        // Save chat
        localStorage.setItem(`twigos-puppylove-chat-${windowId}`, chatMessages.innerHTML);
    }
    
    generateJojotoResponse(userMessage) {
        const responses = [
            "That sounds wonderful! 💕",
            "I love that idea! 🥰",
            "You're so sweet! 😍",
            "Aww, you make me so happy! 💖",
            "I can't wait to spend forever with you! 🐕💍",
            "You're the best chihuahua ever! 🌟",
            "Want to go for a walk together? 🚶‍♀️🐕",
            "I brought you some cheese! 🧀💕",
            "Your fur looks so shiny today! ✨",
            "Let's cuddle by the fireplace! 🔥😴",
            "I love your little paws! 🐾💕",
            "Woof woof! (That means I love you!) 💖",
            "Should we pick out matching collars? 💍✨",
            "You make my tail wag so much! 🐕💕"
        ];
        
        // Simple keyword responses
        const message = userMessage.toLowerCase();
        if (message.includes('love')) return "I love you too! 💖💖💖";
        if (message.includes('marry') || message.includes('wedding')) return "Yes! Let's plan the perfect chihuahua wedding! 💒🐕";
        if (message.includes('cheese')) return "Cheese is my favorite! Let's share some! 🧀💕";
        if (message.includes('walk')) return "I'd love to go on a walk with you! 🚶‍♀️🐕";
        if (message.includes('cute') || message.includes('adorable')) return "You're the cutest! 🥰💕";
        
        return responses[Math.floor(Math.random() * responses.length)];
    }
    
    displayChatMessages(windowId, messages) {
        const chatMessages = document.getElementById(`chat-messages-${windowId}`);
        if (!chatMessages) return;
        
        messages.forEach(msg => {
            this.addChatMessage(windowId, msg.sender, msg.message);
        });
    }
    
    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    showTwigProfile(windowId) {
        const contentArea = document.getElementById(`puppylove-content-${windowId}`);
        if (!contentArea) return;
        
        contentArea.innerHTML = `
            <div style="width: 300px; background: white; border-radius: 15px; box-shadow: 0 4px 12px rgba(0,0,0,0.2); overflow: hidden;">
                <div style="height: 300px; background: url('photos/twig_pics/IMG_1150.jpg') center/cover;"></div>
                <div style="padding: 20px; text-align: center;">
                    <div style="font-size: 18px; font-weight: bold; margin-bottom: 8px; color: #87CEEB;">
                        Twig 🐕
                    </div>
                    <div style="color: #666; font-size: 12px; margin-bottom: 12px;">
                        2 years old • Pure Chihuahua
                    </div>
                    <div style="background: #F0F8FF; padding: 10px; border-radius: 8px; font-size: 11px; color: #333;">
                        "I love cheese, cuddles, and my girlfriend Jojoto! Looking for fun adventures and lots of treats! 🧀💕"
                    </div>
                </div>
            </div>
            <button onclick="TwigOS.backToMainPuppyLove('${windowId}')" 
                    style="margin-top: 15px; background: #FF69B4; color: white; border: none; padding: 8px 16px; border-radius: 15px; cursor: pointer;">
                ← Back to Matching
            </button>
        `;
    }
    
    showJojotoProfile(windowId) {
        const contentArea = document.getElementById(`puppylove-content-${windowId}`);
        if (!contentArea) return;
        
        contentArea.innerHTML = `
            <div style="width: 300px; background: white; border-radius: 15px; box-shadow: 0 4px 12px rgba(0,0,0,0.2); overflow: hidden;">
                <div style="height: 300px; background: url('photos/twigs_gf_jojoto/IMG_6744.JPG') center/cover;"></div>
                <div style="padding: 20px; text-align: center;">
                    <div style="font-size: 18px; font-weight: bold; margin-bottom: 8px; color: #DDA0DD;">
                        Jojoto 💕
                    </div>
                    <div style="color: #666; font-size: 12px; margin-bottom: 12px;">
                        2 years old • Chihuahua Mix
                    </div>
                    <div style="background: #FFF0F5; padding: 10px; border-radius: 8px; font-size: 11px; color: #333;">
                        "I'm sweet, playful, and love making new friends! My favorite things are cheese, sunny naps, and playing fetch! 🌞🎾"
                    </div>
                </div>
            </div>
            <button onclick="TwigOS.backToMainPuppyLove('${windowId}')" 
                    style="margin-top: 15px; background: #FF69B4; color: white; border: none; padding: 8px 16px; border-radius: 15px; cursor: pointer;">
                ← Back to Matching
            </button>
        `;
    }
    
    backToMainPuppyLove(windowId) {
        // Recreate the main app interface
        this.createPuppyLoveApp(document.getElementById(`puppylove-content-${windowId}`).parentElement, windowId);
    }
    
    // Sound System
    initializeSoundSystem() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            console.log('🔊 Sound system initialized!');
        } catch (error) {
            console.log('🔇 Sound system not available:', error);
            this.soundsEnabled = false;
        }
    }
    
    playSound(type, frequency = 440, duration = 200, volume = 0.1) {
        if (!this.soundsEnabled || !this.audioContext) return;
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = type; // 'sine', 'square', 'sawtooth', 'triangle'
            oscillator.frequency.value = frequency;
            
            gainNode.gain.value = volume;
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration / 1000);
            
            oscillator.start();
            oscillator.stop(this.audioContext.currentTime + duration / 1000);
        } catch (error) {
            console.log('🔇 Sound playback error:', error);
        }
    }
    
    playBarkSound() {
        // Create a bark-like sound with multiple frequencies
        if (!this.soundsEnabled || !this.audioContext) return;
        
        // First bark
        setTimeout(() => this.playSound('sawtooth', 200, 150, 0.2), 0);
        setTimeout(() => this.playSound('square', 300, 100, 0.1), 50);
        
        // Second bark
        setTimeout(() => this.playSound('sawtooth', 180, 150, 0.2), 200);
        setTimeout(() => this.playSound('square', 280, 100, 0.1), 250);
        
        // Third bark
        setTimeout(() => this.playSound('sawtooth', 220, 150, 0.2), 400);
        setTimeout(() => this.playSound('square', 320, 100, 0.1), 450);
    }
    
    playZoomiesSound() {
        // Fast-paced excited sound
        if (!this.soundsEnabled || !this.audioContext) return;
        
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                this.playSound('triangle', 400 + (i * 50), 80, 0.08);
            }, i * 100);
        }
    }
    
    playTreatSound() {
        // Happy successful sound
        if (!this.soundsEnabled || !this.audioContext) return;
        
        this.playSound('sine', 523, 200, 0.1); // C5
        setTimeout(() => this.playSound('sine', 659, 200, 0.1), 200); // E5
        setTimeout(() => this.playSound('sine', 784, 300, 0.1), 400); // G5
    }
    
    playSleepSound() {
        // Gentle, sleepy sound
        if (!this.soundsEnabled || !this.audioContext) return;
        
        this.playSound('sine', 220, 800, 0.05); // Low, gentle tone
        setTimeout(() => this.playSound('sine', 196, 1000, 0.03), 400);
    }
    
    playAlertSound() {
        // Alert/warning sound
        if (!this.soundsEnabled || !this.audioContext) return;
        
        for (let i = 0; i < 4; i++) {
            setTimeout(() => {
                this.playSound('square', 800, 150, 0.1);
                setTimeout(() => this.playSound('square', 600, 150, 0.1), 200);
            }, i * 400);
        }
    }
    
    playVacuumSound() {
        // Scary vacuum monster sound
        if (!this.soundsEnabled || !this.audioContext) return;
        
        // Low rumbling sound
        this.playSound('sawtooth', 60, 1000, 0.08);
        setTimeout(() => this.playSound('sawtooth', 80, 800, 0.06), 200);
        setTimeout(() => this.playSound('sawtooth', 50, 600, 0.04), 600);
    }
    
    playCuddleSound() {
        // Sweet, content sound
        if (!this.soundsEnabled || !this.audioContext) return;
        
        this.playSound('sine', 349, 400, 0.08); // F4
        setTimeout(() => this.playSound('sine', 392, 400, 0.08), 300); // G4
        setTimeout(() => this.playSound('sine', 440, 600, 0.08), 600); // A4
    }
    
    playWalkiesSound() {
        // Excited, energetic sound
        if (!this.soundsEnabled || !this.audioContext) return;
        
        // Quick ascending notes
        const notes = [262, 294, 330, 349, 392, 440, 494, 523]; // C major scale
        notes.forEach((freq, i) => {
            setTimeout(() => this.playSound('triangle', freq, 120, 0.1), i * 80);
        });
    }
    
    playCheeseSound() {
        // Delicious cheese sound
        if (!this.soundsEnabled || !this.audioContext) return;
        
        this.playSound('sine', 440, 300, 0.1);
        setTimeout(() => this.playSound('sine', 554, 300, 0.1), 250);
        setTimeout(() => this.playSound('sine', 659, 400, 0.1), 500);
    }
    
    // Terminal app methods
    executeTerminalCommand(windowId) {
        const input = document.getElementById(`terminal-input-${windowId}`);
        const output = document.getElementById(`terminal-output-${windowId}`);
        
        if (!input || !output) return;
        
        const command = input.value.trim();
        if (!command) return;
        
        // Add command to output
        output.textContent += command + '\n';
        
        // Process command
        const response = this.processChihuahuaCommand(command, windowId);
        output.textContent += response + '\n\ntwig@twigos:~$ ';
        
        // Clear input and scroll to bottom
        input.value = '';
        output.scrollTop = output.scrollHeight;
    }
    
    processChihuahuaCommand(command, windowId) {
        const cmd = command.toLowerCase().trim();
        
        switch(cmd) {
            case 'help':
                return `Available Chihuahua Commands:
🐕 Basic Commands:
  woof           - Bark to assert dominance
  cheese         - Order emergency cheese delivery
  nap            - Take a power nap (dims screen)
  zoomies        - Get the zoomies (shake windows)
  patrol         - Patrol the house for threats
  
🏠 House Management:
  guard          - Guard the house from mailman
  doorbell       - Bark at suspicious doorbell sounds
  vacuum         - Hide from the evil vacuum monster
  
💕 Social Commands:
  cuddle         - Request cuddles from humans
  walkies        - Request immediate walk
  treats         - Demand treats with puppy eyes
  
🎮 Fun Commands:
  clear          - Clear terminal
  whoami         - Display chihuahua identity
  status         - Check chihuahua status`;

            case 'woof':
                this.playBarkSound();
                this.showSystemNotification('Twig says:', 'WOOF WOOF! 🐕 (I am the boss here!)');
                return 'WOOF WOOF WOOF! 🐕\nBarking complete. Dominance asserted.';

            case 'cheese':
                this.playCheeseSound();
                this.showSystemNotification('Emergency Cheese Alert!', '🧀 Cheese delivery requested!');
                return 'Emergency cheese delivery initiated! 🧀\nExpected delivery time: 30 seconds\nCheese type: Extra sharp cheddar (your favorite)';

            case 'nap':
                this.playSleepSound();
                this.dimScreenForNap();
                return 'Initiating power nap mode... 😴\nScreen dimmed. Zzz... zzz... zzz...\nNap complete! Feeling refreshed! ⚡';

            case 'zoomies':
                this.playZoomiesSound();
                this.triggerZoomies();
                return 'ZOOMIES ACTIVATED! 🏃‍♂️💨\nRunning in circles at maximum speed!\n*bouncing off furniture*\n*sliding on hardwood floors*\nZoomies complete. Need water.';

            case 'patrol':
                this.playAlertSound();
                this.showSystemNotification('House Patrol', '🚨 Beginning security sweep');
                return 'Beginning house patrol... 🚨\nChecking front door... Clear.\nChecking windows... Suspicious squirrel detected!\nChecking food bowl... EMERGENCY: Bowl is only 90% full!\nPatrol complete. House secured.';

            case 'guard':
                this.playBarkSound();
                this.showSystemNotification('Guard Mode', '🛡️ Now protecting house from mailman');
                return 'Guard mode activated! 🛡️\nWatching for threats...\nMailman spotted! Initiating defense protocol!\nBARK BARK BARK BARK BARK!\nThreat neutralized. Mailman has retreated.';

            case 'doorbell':
                this.playBarkSound();
                this.showSystemNotification('ALERT!', '🔔 Doorbell detected - initiating bark protocol');
                return 'DING DONG detected! 🔔\nInitiating maximum alert status!\nWOOF WOOF WOOF WOOF WOOF!\nWho dares approach our domain?!\nStanding guard at door until threat assessment complete.';

            case 'vacuum':
                this.playVacuumSound();
                this.showSystemNotification('DANGER!', '🤖 Vacuum monster detected - hiding!');
                return 'VACUUM MONSTER DETECTED! 🤖\nInitiating emergency hiding protocol!\n*runs to bedroom*\n*hides under bed*\n*trembles in fear*\nIs... is it gone? Coast clear? Slowly emerging...';

            case 'cuddle':
                this.playCuddleSound();
                this.showSystemNotification('Cuddle Request', '🤗 Puppy eyes activated');
                return 'Activating maximum puppy eyes... 🥺\n*tilts head adorably*\n*makes tiny whimpering sounds*\n*climbs onto lap without permission*\nCuddle protocol successful! Warmth acquired.';

            case 'walkies':
                this.playWalkiesSound();
                this.showSystemNotification('WALKIES!', '🚶‍♂️ Walk time requested!');
                return 'WALKIES DETECTED! 🚶‍♂️\n*tail wagging intensifies*\n*jumping up and down*\n*running to get leash*\n*spinning in circles*\nLET\'S GO LET\'S GO LET\'S GO!';

            case 'treats':
                this.playTreatSound();
                this.showSystemNotification('Treat Alert!', '🦴 Puppy eyes at maximum power');
                return 'Activating irresistible puppy eyes... 🥺\n*sits perfectly*\n*tilts head at optimal angle*\n*makes tiny hungry sounds*\nTreat acquisition successful! Nom nom nom! 🦴';

            case 'clear':
                const output = document.getElementById(`terminal-output-${windowId}`);
                if (output) {
                    output.textContent = 'Welcome to TwigTerminal! 🐕\nA specialized command line interface for chihuahua needs.\nType \'help\' to see available commands.\n\ntwig@twigos:~$ ';
                }
                return '';

            case 'whoami':
                return 'You are Twig! 🐕\nBreed: Chihuahua (100% pure sass)\nAge: 2 years old\nWeight: 4.5 lbs of pure attitude\nSkills: Professional lap warmer, Expert treat detector, Master of puppy eyes\nFavorites: Cheese, Jojoto, warm blankets, being the boss\nDislikes: Vacuum cleaners, mailmen, not being the center of attention';

            case 'status':
                return this.getChihuahuaStatus();

            default:
                return `bash: ${command}: command not found\nTry 'help' to see available chihuahua commands! 🐕`;
        }
    }
    
    dimScreenForNap() {
        // Create overlay for nap mode
        const overlay = document.createElement('div');
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.background = 'rgba(0,0,0,0.7)';
        overlay.style.zIndex = '9999';
        overlay.style.pointerEvents = 'none';
        overlay.style.transition = 'opacity 1s ease';
        
        document.body.appendChild(overlay);
        
        // Remove after 3 seconds
        setTimeout(() => {
            overlay.style.opacity = '0';
            setTimeout(() => {
                document.body.removeChild(overlay);
            }, 1000);
        }, 3000);
    }
    
    triggerZoomies() {
        // Make all windows shake for zoomies effect
        const windows = document.querySelectorAll('.window');
        windows.forEach(window => {
            window.style.animation = 'zoomiesShake 0.5s ease-in-out 6';
        });
    }
    
    getChihuahuaStatus() {
        const statuses = [
            'Status: Very good boy! 🐕\nEnergy: 95% (ready for zoomies)\nHappiness: 100% (just saw cheese)\nSassiness: Maximum level\nThreat level: Orange (suspicious squirrel activity)',
            
            'Status: Sleepy chihuahua 😴\nEnergy: 30% (nap needed)\nHappiness: 85% (could use more treats)\nSassiness: Moderate (saving energy)\nThreat level: Green (all quiet)',
            
            'Status: ALERT! 🚨\nEnergy: 150% (zoomies incoming)\nHappiness: 90% (mailman defeated)\nSassiness: Critical levels\nThreat level: Red (vacuum in vicinity)'
        ];
        
        return statuses[Math.floor(Math.random() * statuses.length)];
    }
    
    // TwigShop app methods
    initializeTwigShop(windowId) {
        // Initialize shopping cart
        if (!this.shoppingCarts) this.shoppingCarts = {};
        this.shoppingCarts[windowId] = [];
        
        // Load all products
        this.loadShopProducts(windowId, 'all');
        
        console.log('🛍️ TwigShop initialized for window:', windowId);
    }
    
    getShopProducts() {
        return [
            // Sweaters & Hoodies
            {
                id: 'sweater-thermal-pink',
                name: 'Thermal Pink Sweater',
                category: 'sweaters',
                price: 24.99,
                description: 'Cozy thermal protection for tiny chihuahuas! Perfect for cold weather.',
                color: '#FFB6C1',
                emoji: '🧥'
            },
            {
                id: 'hoodie-alaskan-army',
                name: 'Alaskan Army Parka',
                category: 'sweaters', 
                price: 39.99,
                description: 'Water-resistant winter coat designed for the smallest warriors!',
                color: '#8FBC8F',
                emoji: '🧥'
            },
            {
                id: 'sweater-cable-knit',
                name: 'Cable Knit Sweater',
                category: 'sweaters',
                price: 29.99,
                description: 'Classic cable knit design that keeps Twig warm and stylish.',
                color: '#DDA0DD',
                emoji: '🧶'
            },
            {
                id: 'hoodie-follow-me',
                name: 'Follow Me Hoodie',
                category: 'sweaters',
                price: 22.99,
                description: 'Stylish hoodie perfect for walks and showing off chihuahua attitude!',
                color: '#87CEEB',
                emoji: '👕'
            },
            
            // Costumes & Halloween
            {
                id: 'costume-vampire',
                name: 'Vampire Devil Costume',
                category: 'costumes',
                price: 18.99,
                description: 'Spooky vampire costume perfect for Halloween chihuahua adventures!',
                color: '#8B0000',
                emoji: '🧛'
            },
            {
                id: 'costume-shark',
                name: 'Shark Attack Costume',
                category: 'costumes',
                price: 16.99,
                description: 'Fierce shark costume that will make other dogs think twice!',
                color: '#4682B4',
                emoji: '🦈'
            },
            {
                id: 'costume-ladybug',
                name: 'Cute Ladybug Outfit',
                category: 'costumes',
                price: 15.99,
                description: 'Adorable ladybug costume with wings - perfect for garden parties!',
                color: '#DC143C',
                emoji: '🐞'
            },
            {
                id: 'costume-yoda',
                name: 'Jedi Master Yoda',
                category: 'costumes',
                price: 21.99,
                description: 'Strong with the Force, this little chihuahua will be!',
                color: '#9ACD32',
                emoji: '🗡️'
            },
            {
                id: 'costume-guitar',
                name: 'Rock Star Guitar',
                category: 'costumes',
                price: 19.99,
                description: 'Transform Twig into a rock legend with this guitar costume!',
                color: '#FFD700',
                emoji: '🎸'
            },
            
            // Dresses & Tutus
            {
                id: 'dress-princess-tutu',
                name: 'Princess Tutu Dress',
                category: 'dresses',
                price: 27.99,
                description: 'Elegant tutu dress with sparkles - perfect for special occasions!',
                color: '#FFB6C1',
                emoji: '👗'
            },
            {
                id: 'dress-strawberry-cotton',
                name: 'Strawberry Cotton Dress',
                category: 'dresses',
                price: 23.99,
                description: 'Sweet strawberry print dress made with soft cotton for comfort.',
                color: '#FF69B4',
                emoji: '🍓'
            },
            {
                id: 'dress-butterfly-wings',
                name: 'Butterfly Wings Dress',
                category: 'dresses',
                price: 32.99,
                description: 'Magical butterfly dress with detachable wings for garden parties!',
                color: '#DDA0DD',
                emoji: '🦋'
            },
            {
                id: 'dress-birthday-princess',
                name: 'Birthday Princess Gown',
                category: 'dresses',
                price: 35.99,
                description: 'Special occasion gown perfect for birthday celebrations!',
                color: '#FFD700',
                emoji: '🎂'
            },
            {
                id: 'dress-lace-vest',
                name: 'Lace Tutu Vest',
                category: 'dresses',
                price: 26.99,
                description: 'Delicate lace vest with tutu skirt - elegance for tiny fashionistas!',
                color: '#F0F8FF',
                emoji: '🎀'
            }
        ];
    }
    
    loadShopProducts(windowId, category) {
        const productGrid = document.getElementById(`product-grid-${windowId}`);
        if (!productGrid) return;
        
        const products = this.getShopProducts();
        const filteredProducts = category === 'all' ? products : products.filter(p => p.category === category);
        
        productGrid.innerHTML = '';
        
        filteredProducts.forEach(product => {
            const productCard = document.createElement('div');
            productCard.style.cssText = `
                background: white;
                border-radius: 15px;
                padding: 15px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                border: 2px solid #FFB6C1;
                transition: transform 0.2s ease, box-shadow 0.2s ease;
                cursor: pointer;
            `;
            
            productCard.innerHTML = `
                <div style="text-align: center; margin-bottom: 10px;">
                    <div style="width: 120px; height: 120px; background: ${product.color}; margin: 0 auto 10px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 48px; border: 2px solid #FF69B4;">
                        ${product.emoji}
                    </div>
                    <div style="font-size: 14px; font-weight: bold; color: #FF1493; margin-bottom: 5px;">
                        ${product.name}
                    </div>
                    <div style="font-size: 11px; color: #666; margin-bottom: 10px; line-height: 1.3;">
                        ${product.description}
                    </div>
                    <div style="font-size: 16px; font-weight: bold; color: #32CD32; margin-bottom: 10px;">
                        $${product.price}
                    </div>
                    <button onclick="window.TwigOS.addToCart('${windowId}', '${product.id}')" 
                            style="background: linear-gradient(45deg, #FF69B4, #FF1493); color: white; border: none; padding: 8px 15px; border-radius: 20px; font-size: 11px; cursor: pointer; font-weight: bold; width: 100%;">
                        🛒 Add to Cart
                    </button>
                </div>
            `;
            
            // Add hover effects
            productCard.addEventListener('mouseenter', () => {
                productCard.style.transform = 'translateY(-5px)';
                productCard.style.boxShadow = '0 8px 20px rgba(255,105,180,0.3)';
            });
            
            productCard.addEventListener('mouseleave', () => {
                productCard.style.transform = 'translateY(0)';
                productCard.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
            });
            
            productGrid.appendChild(productCard);
        });
    }
    
    showShopCategory(windowId, category) {
        // Update active button
        const buttons = document.querySelectorAll(`#category-all-${windowId}, #category-sweaters-${windowId}, #category-costumes-${windowId}, #category-dresses-${windowId}`);
        buttons.forEach(btn => {
            btn.style.background = '#FFF';
            btn.style.color = '#FF1493';
            btn.style.border = '2px solid #FF1493';
        });
        
        const activeBtn = document.getElementById(`category-${category}-${windowId}`);
        if (activeBtn) {
            activeBtn.style.background = '#FF1493';
            activeBtn.style.color = 'white';
            activeBtn.style.border = 'none';
        }
        
        // Load products for category
        this.loadShopProducts(windowId, category);
    }
    
    addToCart(windowId, productId) {
        const products = this.getShopProducts();
        const product = products.find(p => p.id === productId);
        
        if (!product) return;
        
        // Add to cart
        if (!this.shoppingCarts[windowId]) this.shoppingCarts[windowId] = [];
        
        // Check if item already in cart
        const existingItem = this.shoppingCarts[windowId].find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.shoppingCarts[windowId].push({
                ...product,
                quantity: 1
            });
        }
        
        // Update cart count
        this.updateCartDisplay(windowId);
        
        // Play happy sound and show notification
        this.playTreatSound();
        this.showSystemNotification('TwigShop', `Added ${product.name} to cart! Woof! 🛍️`);
    }
    
    updateCartDisplay(windowId) {
        const cart = this.shoppingCarts[windowId] || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        const cartCountElement = document.getElementById(`cart-count-${windowId}`);
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
        }
    }
    
    showShoppingCart(windowId) {
        const cartOverlay = document.getElementById(`shopping-cart-${windowId}`);
        const cartItemsContainer = document.getElementById(`cart-items-${windowId}`);
        const cartTotalElement = document.getElementById(`cart-total-${windowId}`);
        
        if (!cartOverlay || !cartItemsContainer || !cartTotalElement) return;
        
        const cart = this.shoppingCarts[windowId] || [];
        
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #666;">
                    <div style="font-size: 48px; margin-bottom: 15px;">🛒</div>
                    <div style="font-size: 14px;">Twig's cart is empty!</div>
                    <div style="font-size: 12px; margin-top: 5px;">Add some cute clothes for the little chihuahua! 🐕</div>
                </div>
            `;
            cartTotalElement.textContent = '0.00';
        } else {
            let cartHTML = '';
            let total = 0;
            
            cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                total += itemTotal;
                
                cartHTML += `
                    <div style="display: flex; align-items: center; padding: 10px; border-bottom: 1px solid #FFB6C1; gap: 15px;">
                        <div style="width: 60px; height: 60px; background: ${item.color}; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 24px; border: 2px solid #FF69B4;">
                            ${item.emoji}
                        </div>
                        <div style="flex: 1;">
                            <div style="font-weight: bold; color: #FF1493; font-size: 12px;">${item.name}</div>
                            <div style="color: #666; font-size: 11px;">$${item.price} × ${item.quantity}</div>
                        </div>
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <button onclick="window.TwigOS.removeFromCart('${windowId}', '${item.id}')" 
                                    style="background: #FF4444; color: white; border: none; padding: 4px 8px; border-radius: 5px; font-size: 10px; cursor: pointer;">
                                −
                            </button>
                            <span style="font-weight: bold; color: #32CD32;">$${itemTotal.toFixed(2)}</span>
                        </div>
                    </div>
                `;
            });
            
            cartItemsContainer.innerHTML = cartHTML;
            cartTotalElement.textContent = total.toFixed(2);
        }
        
        cartOverlay.style.display = 'flex';
    }
    
    hideShoppingCart(windowId) {
        const cartOverlay = document.getElementById(`shopping-cart-${windowId}`);
        if (cartOverlay) {
            cartOverlay.style.display = 'none';
        }
    }
    
    removeFromCart(windowId, productId) {
        if (!this.shoppingCarts[windowId]) return;
        
        const itemIndex = this.shoppingCarts[windowId].findIndex(item => item.id === productId);
        if (itemIndex !== -1) {
            const item = this.shoppingCarts[windowId][itemIndex];
            if (item.quantity > 1) {
                item.quantity -= 1;
            } else {
                this.shoppingCarts[windowId].splice(itemIndex, 1);
            }
            
            this.updateCartDisplay(windowId);
            this.showShoppingCart(windowId); // Refresh cart display
        }
    }
    
    checkoutCart(windowId) {
        const cart = this.shoppingCarts[windowId] || [];
        
        if (cart.length === 0) {
            this.showSystemNotification('TwigShop', 'Cart is empty! Add some clothes for Twig first! 🐕');
            return;
        }
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        // Play success sound
        this.playTreatSound();
        
        // Show success message
        this.showSystemNotification('TwigShop - Order Complete! 🎉', 
            `Woof! Twig's ${itemCount} new clothes are on their way! Total: $${total.toFixed(2)} 🚚🐕`);
        
        // Clear cart
        this.shoppingCarts[windowId] = [];
        this.updateCartDisplay(windowId);
        this.hideShoppingCart(windowId);
    }
    
    // Create animated starfield background
    createStarfield(windowId) {
        const starfield = document.getElementById(`starfield-${windowId}`);
        if (!starfield) return;
        
        // Create 100 stars
        for (let i = 0; i < 100; i++) {
            const star = document.createElement('div');
            star.style.position = 'absolute';
            star.style.width = Math.random() * 3 + 1 + 'px';
            star.style.height = star.style.width;
            star.style.backgroundColor = '#ffffff';
            star.style.borderRadius = '50%';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.opacity = Math.random() * 0.8 + 0.2;
            star.style.animation = `twinkle ${Math.random() * 3 + 2}s ease-in-out infinite alternate`;
            
            // Add some colored stars
            if (Math.random() < 0.2) {
                const colors = ['#ff0080', '#8000ff', '#0080ff', '#00ff80', '#ffff00'];
                star.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                star.style.boxShadow = `0 0 10px ${star.style.backgroundColor}`;
            }
            
            starfield.appendChild(star);
        }
    }
    
    // Snake Game methods - Twig's Treat Hunt
    initializeSnakeGame(windowId) {
        const canvas = document.getElementById(`snake-canvas-${windowId}`);
        if (!canvas) {
            console.error('🐕 Canvas not found for Snake game:', windowId);
            return;
        }
        
        const ctx = canvas.getContext('2d');
        const gridSize = 30; // Bigger grid for more visible Twig
        const tileCount = canvas.width / gridSize;
        
        console.log('🐕 Initializing Snake game for window:', windowId, 'Canvas size:', canvas.width, 'x', canvas.height);
        
        // Game state
        const gameState = {
            windowId: windowId,
            canvas: canvas,
            ctx: ctx,
            gridSize: gridSize,
            tileCount: tileCount,
            snake: [{ x: 10, y: 10 }],
            dx: 0,
            dy: 0,
            treat: { x: 0, y: 0 },
            score: 0,
            gameRunning: false,
            gamePaused: false,
            gameLoop: null
        };
        
        // Store game state
        if (!this.snakeGames) this.snakeGames = {};
        this.snakeGames[windowId] = gameState;
        
        // Load high score
        const highScore = localStorage.getItem('twigos-snake-high-score') || 0;
        document.getElementById(`snake-high-score-${windowId}`).textContent = highScore;
        
        // Set up event listeners
        this.setupSnakeControls(windowId);
        
        // Generate first treat
        this.generateTreat(windowId);
        
        // Draw initial state
        this.drawSnakeGame(windowId);
    }
    
    setupSnakeControls(windowId) {
        const gameState = this.snakeGames[windowId];
        if (!gameState) return;
        
        // Keyboard controls
        const handleKeyPress = (e) => {
            if (!gameState.gameRunning || gameState.gamePaused) return;
            
            switch(e.key.toLowerCase()) {
                case 'w':
                case 'arrowup':
                    if (gameState.dy !== 1) {
                        gameState.dx = 0;
                        gameState.dy = -1;
                    }
                    break;
                case 's':
                case 'arrowdown':
                    if (gameState.dy !== -1) {
                        gameState.dx = 0;
                        gameState.dy = 1;
                    }
                    break;
                case 'a':
                case 'arrowleft':
                    if (gameState.dx !== 1) {
                        gameState.dx = -1;
                        gameState.dy = 0;
                    }
                    break;
                case 'd':
                case 'arrowright':
                    if (gameState.dx !== -1) {
                        gameState.dx = 1;
                        gameState.dy = 0;
                    }
                    break;
            }
            e.preventDefault();
        };
        
        // Add event listener
        document.addEventListener('keydown', handleKeyPress);
        
        // Store reference to remove later
        gameState.keyHandler = handleKeyPress;
    }
    
    startSnakeGame(windowId) {
        console.log('🐕 Starting Snake game for window:', windowId);
        console.log('🐕 Available games:', this.snakeGames ? Object.keys(this.snakeGames) : 'No games found');
        
        const gameState = this.snakeGames[windowId];
        if (!gameState) {
            console.error('🐕 Game state not found for window:', windowId);
            return;
        }
        
        if (gameState.gameRunning) {
            this.pauseSnakeGame(windowId);
            return;
        }
        
        gameState.gameRunning = true;
        gameState.gamePaused = false;
        
        // Reset game if it was over
        if (gameState.snake.length === 0 || gameState.snake.length > 1) {
            this.resetSnakeGame(windowId);
        }
        
        // Start moving right
        gameState.dx = 1;
        gameState.dy = 0;
        
        // Update button
        const startBtn = document.getElementById(`snake-start-btn-${windowId}`);
        if (startBtn) startBtn.textContent = '🛑 ABORT MISSION';
        
        // Start game loop
        gameState.gameLoop = setInterval(() => {
            this.updateSnakeGame(windowId);
        }, 150);
        
        this.playTreatSound(); // Happy start sound
    }
    
    pauseSnakeGame(windowId) {
        const gameState = this.snakeGames[windowId];
        if (!gameState) return;
        
        if (gameState.gameRunning && !gameState.gamePaused) {
            gameState.gamePaused = true;
            clearInterval(gameState.gameLoop);
            
            const pauseBtn = document.getElementById(`snake-pause-btn-${windowId}`);
            if (pauseBtn) pauseBtn.textContent = '▶️ RESUME';
        } else if (gameState.gamePaused) {
            gameState.gamePaused = false;
            gameState.gameLoop = setInterval(() => {
                this.updateSnakeGame(windowId);
            }, 150);
            
            const pauseBtn = document.getElementById(`snake-pause-btn-${windowId}`);
            if (pauseBtn) pauseBtn.textContent = '⏸️ PAUSE';
        }
    }
    
    restartSnakeGame(windowId) {
        this.resetSnakeGame(windowId);
        document.getElementById(`snake-game-over-${windowId}`).style.display = 'none';
        this.startSnakeGame(windowId);
    }
    
    resetSnakeGame(windowId) {
        const gameState = this.snakeGames[windowId];
        if (!gameState) return;
        
        // Stop game
        if (gameState.gameLoop) {
            clearInterval(gameState.gameLoop);
        }
        
        // Reset state
        gameState.snake = [{ x: 10, y: 10 }];
        gameState.dx = 0;
        gameState.dy = 0;
        gameState.score = 0;
        gameState.gameRunning = false;
        gameState.gamePaused = false;
        
        // Update UI
        document.getElementById(`snake-score-${windowId}`).textContent = '0';
        document.getElementById(`snake-length-${windowId}`).textContent = '1';
        
        const startBtn = document.getElementById(`snake-start-btn-${windowId}`);
        if (startBtn) startBtn.textContent = '🚀 START MISSION';
        
        const pauseBtn = document.getElementById(`snake-pause-btn-${windowId}`);
        if (pauseBtn) pauseBtn.textContent = '⏸️ PAUSE';
        
        // Generate new treat
        this.generateTreat(windowId);
        this.drawSnakeGame(windowId);
    }
    
    updateSnakeGame(windowId) {
        const gameState = this.snakeGames[windowId];
        if (!gameState || !gameState.gameRunning || gameState.gamePaused) return;
        
        const head = { x: gameState.snake[0].x + gameState.dx, y: gameState.snake[0].y + gameState.dy };
        
        // Check wall collision
        if (head.x < 0 || head.x >= gameState.tileCount || head.y < 0 || head.y >= gameState.tileCount) {
            this.endSnakeGame(windowId, 'Woof! Twig ran into the wall!');
            return;
        }
        
        // Check self collision
        for (let segment of gameState.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.endSnakeGame(windowId, 'Oops! Twig got tangled up!');
                return;
            }
        }
        
        gameState.snake.unshift(head);
        
        // Check treat collision
        if (head.x === gameState.treat.x && head.y === gameState.treat.y) {
            gameState.score += 10;
            this.generateTreat(windowId);
            this.playTreatSound();
            
            // Update UI
            document.getElementById(`snake-score-${windowId}`).textContent = gameState.score;
            document.getElementById(`snake-length-${windowId}`).textContent = gameState.snake.length;
        } else {
            gameState.snake.pop();
        }
        
        this.drawSnakeGame(windowId);
    }
    
    generateTreat(windowId) {
        const gameState = this.snakeGames[windowId];
        if (!gameState) return;
        
        let treatPosition;
        do {
            treatPosition = {
                x: Math.floor(Math.random() * gameState.tileCount),
                y: Math.floor(Math.random() * gameState.tileCount)
            };
        } while (gameState.snake.some(segment => segment.x === treatPosition.x && segment.y === treatPosition.y));
        
        gameState.treat = treatPosition;
    }
    
    drawSnakeGame(windowId) {
        const gameState = this.snakeGames[windowId];
        if (!gameState) return;
        
        const ctx = gameState.ctx;
        const gridSize = gameState.gridSize;
        
        // Clear canvas with space background
        ctx.fillStyle = '#000011';
        ctx.fillRect(0, 0, gameState.canvas.width, gameState.canvas.height);
        
        // Add subtle space atmosphere
        const gradient = ctx.createRadialGradient(
            gameState.canvas.width/2, gameState.canvas.height/2, 0,
            gameState.canvas.width/2, gameState.canvas.height/2, gameState.canvas.width/2
        );
        gradient.addColorStop(0, 'rgba(0, 17, 34, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 0, 17, 0.8)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, gameState.canvas.width, gameState.canvas.height);
        
        // Draw snake with glow effects
        gameState.snake.forEach((segment, index) => {
            const x = segment.x * gridSize;
            const y = segment.y * gridSize;
            
            if (index === 0) {
                // Draw Twig's space helmet glow
                ctx.shadowColor = '#00ffff';
                ctx.shadowBlur = 15;
                ctx.fillStyle = '#00ffff';
                ctx.fillRect(x - 2, y - 2, gridSize + 4, gridSize + 4);
                ctx.shadowBlur = 0;
                
                // Draw Twig's head (bigger and more detailed)
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(x + 2, y + 2, gridSize - 4, gridSize - 4);
                
                // Space helmet
                ctx.strokeStyle = '#00ffff';
                ctx.lineWidth = 2;
                ctx.strokeRect(x + 1, y + 1, gridSize - 2, gridSize - 2);
                
                // Draw detailed face
                ctx.fillStyle = '#000000';
                // Bigger eyes
                ctx.fillRect(x + 6, y + 8, 4, 4);
                ctx.fillRect(x + 16, y + 8, 4, 4);
                
                // Eye shine
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(x + 7, y + 9, 2, 2);
                ctx.fillRect(x + 17, y + 9, 2, 2);
                
                // Nose
                ctx.fillStyle = '#000000';
                ctx.fillRect(x + 12, y + 15, 4, 3);
                
                // Ears (bigger)
                ctx.fillStyle = '#654321';
                ctx.fillRect(x + 3, y, 5, 8);
                ctx.fillRect(x + 18, y, 5, 8);
                
                // Ear tips
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(x + 4, y + 2, 3, 4);
                ctx.fillRect(x + 19, y + 2, 3, 4);
                
            } else {
                // Draw glowing body segments
                const colors = ['#ff0080', '#8000ff', '#0080ff', '#00ff80', '#ff8000'];
                const color = colors[index % colors.length];
                
                ctx.shadowColor = color;
                ctx.shadowBlur = 10;
                ctx.fillStyle = color;
                ctx.fillRect(x + 4, y + 4, gridSize - 8, gridSize - 8);
                ctx.shadowBlur = 0;
                
                // Inner glow
                ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.fillRect(x + 6, y + 6, gridSize - 12, gridSize - 12);
            }
        });
        
        // Draw cosmic treat (glowing bone)
        const tx = gameState.treat.x * gridSize;
        const ty = gameState.treat.y * gridSize;
        
        // Treat glow effect
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 20;
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(tx - 2, ty - 2, gridSize + 4, gridSize + 4);
        ctx.shadowBlur = 0;
        
        // Draw detailed cosmic bone
        ctx.fillStyle = '#FFD700';
        // Main shaft
        ctx.fillRect(tx + 4, ty + 12, gridSize - 8, 6);
        
        // Bone ends
        ctx.fillRect(tx + 2, ty + 8, 6, 14);
        ctx.fillRect(tx + gridSize - 8, ty + 8, 6, 14);
        
        // Bone details with glow
        ctx.fillStyle = '#FFFF80';
        ctx.fillRect(tx + 5, ty + 13, gridSize - 10, 4);
        ctx.fillRect(tx + 3, ty + 10, 4, 10);
        ctx.fillRect(tx + gridSize - 7, ty + 10, 4, 10);
        
        // Sparkle effect on treat
        const sparkles = [
            {x: tx - 5, y: ty - 5}, {x: tx + gridSize + 2, y: ty - 3},
            {x: tx - 3, y: ty + gridSize + 2}, {x: tx + gridSize, y: ty + gridSize}
        ];
        
        ctx.fillStyle = '#FFFFFF';
        sparkles.forEach(sparkle => {
            ctx.fillRect(sparkle.x, sparkle.y, 2, 2);
            ctx.fillRect(sparkle.x - 1, sparkle.y + 1, 4, 1);
            ctx.fillRect(sparkle.x + 1, sparkle.y - 1, 1, 4);
        });
    }
    
    endSnakeGame(windowId, message) {
        const gameState = this.snakeGames[windowId];
        if (!gameState) return;
        
        gameState.gameRunning = false;
        clearInterval(gameState.gameLoop);
        
        // Check high score
        const currentHighScore = parseInt(localStorage.getItem('twigos-snake-high-score') || 0);
        if (gameState.score > currentHighScore) {
            localStorage.setItem('twigos-snake-high-score', gameState.score.toString());
            document.getElementById(`snake-high-score-${windowId}`).textContent = gameState.score;
            message += '\n🎉 New High Score! Twig is so proud!';
        }
        
        // Show game over screen
        document.getElementById(`snake-final-message-${windowId}`).textContent = message;
        document.getElementById(`snake-game-over-${windowId}`).style.display = 'flex';
        
        // Reset buttons
        const startBtn = document.getElementById(`snake-start-btn-${windowId}`);
        if (startBtn) startBtn.textContent = '🚀 START MISSION';
        
        const pauseBtn = document.getElementById(`snake-pause-btn-${windowId}`);
        if (pauseBtn) pauseBtn.textContent = '⏸️ PAUSE';
        
        // Play sad sound
        this.playSound('triangle', 200, 500, 0.1);
        setTimeout(() => this.playSound('triangle', 150, 800, 0.08), 500);
    }
}

// Export the class for module use
export default TwigOperatingSystem;

// Make TwigOS globally accessible for app methods and initialize on DOM load
document.addEventListener('DOMContentLoaded', function() {
    try {
        // Create our main OS instance
        window.TwigOS = new TwigOperatingSystem();
        console.log('🐕 TwigOS v1.0 Started! Classic Mac style!');
    } catch (error) {
        console.error('🐕 Error starting TwigOS:', error);
        console.error('Stack trace:', error.stack);
    }
});