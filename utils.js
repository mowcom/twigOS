/**
 * TwigOS Utility Functions - Helper functions for our chihuahua OS! 🐕
 * Reduces repetitive code and keeps things DRY
 */

import { MESSAGES, THEME } from './constants.js';

/**
 * Chihuahua-themed logging functions
 */
export const Logger = {
    success(context, message, details = {}) {
        console.log(`🐕 ${context}: ${message}`, details);
    },
    
    error(context, error, details = {}) {
        console.error(`🐕 ${context}:`, error, details);
    },
    
    info(context, message, details = {}) {
        console.log(`🐕 ${context}: ${message}`, details);
    }
};

/**
 * HTML Generation Utilities
 */
export const HTMLGenerator = {
    /**
     * Creates a window toolbar with buttons
     */
    createToolbar(buttons, windowId) {
        return `
            <div class="toolbar">
                ${buttons.map(btn => this.createButton(btn, windowId)).join('')}
            </div>
        `;
    },

    /**
     * Creates a button element
     */
    createButton(config, windowId = '') {
        const { text, action, icon = '', className = 'toolbar-button' } = config;
        const onClickAction = action.includes('(') ? action : `${action}('${windowId}')`;
        
        return `
            <button class="${className}" onclick="${onClickAction}">
                ${icon ? `<span class="button-icon">${icon}</span>` : ''}
                <span class="button-text">${text}</span>
            </button>
        `;
    },

    /**
     * Creates a file/folder item for file explorer
     */
    createFileItem(name, item, isSelected = false) {
        const selectedClass = isSelected ? 'selected' : '';
        const icon = item.type === 'folder' ? '📁' : this.getFileIcon(name);
        
        return `
            <div class="file-item ${selectedClass}" data-name="${name}">
                <div class="file-icon">${icon}</div>
                <div class="file-name">${name}</div>
                <div class="file-size">${item.type === 'folder' ? '--' : this.formatFileSize(item.size || 0)}</div>
            </div>
        `;
    },

    /**
     * Creates a status bar
     */
    createStatusBar(leftText = '', rightText = '') {
        return `
            <div class="status-bar">
                <div class="status-left">${leftText}</div>
                <div class="status-right">${rightText}</div>
            </div>
        `;
    },

    /**
     * Creates a dialog box
     */
    createDialog(title, content, buttons = []) {
        return `
            <div class="dialog-overlay">
                <div class="dialog-box">
                    <div class="dialog-header">
                        <span class="dialog-title">${title}</span>
                    </div>
                    <div class="dialog-content">${content}</div>
                    <div class="dialog-buttons">
                        ${buttons.map(btn => this.createButton(btn)).join('')}
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Gets appropriate icon for file type
     */
    getFileIcon(filename) {
        const ext = filename.split('.').pop()?.toLowerCase();
        const iconMap = {
            'txt': '📄',
            'md': '📝',
            'js': '⚙️',
            'css': '🎨',
            'html': '🌐',
            'jpg': '🖼️',
            'jpeg': '🖼️',
            'png': '🖼️',
            'gif': '🖼️',
            'mp3': '🎵',
            'wav': '🎵',
            'mp4': '🎬',
            'avi': '🎬'
        };
        return iconMap[ext] || '📄';
    },

    /**
     * Formats file size in human-readable format
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
};

/**
 * Menu System Utilities
 */
export const MenuUtils = {
    /**
     * Creates a menu item element
     */
    createMenuItem(text, action, options = {}) {
        const { icon = '', separator = false, enabled = true, windowId = '' } = options;
        
        if (separator) {
            return '<div class="menu-separator"></div>';
        }
        
        const enabledClass = enabled ? '' : 'disabled';
        const onClickAction = action.includes('(') ? action : `${action}('${windowId}')`;
        
        return `
            <div class="menu-option ${enabledClass}" data-action="${action}" onclick="${onClickAction}">
                ${icon ? `<span class="menu-icon">${icon}</span>` : ''}
                <span class="menu-text">${text}</span>
            </div>
        `;
    },

    /**
     * Creates a dropdown menu
     */
    createDropdownMenu(menuItems, menuId) {
        return `
            <div class="dropdown-menu" id="${menuId}">
                <div class="dropdown-content">
                    ${menuItems.map(item => {
                        if (typeof item === 'string') {
                            return this.createMenuItem('', '', { separator: true });
                        }
                        return this.createMenuItem(item.text, item.action, item.options || {});
                    }).join('')}
                </div>
            </div>
        `;
    },

    /**
     * Standard menu configurations
     */
    getStandardMenus() {
        return {
            file: [
                { text: 'New', action: 'newFile', options: { icon: '📄' } },
                { text: 'Open...', action: 'openFile', options: { icon: '📂' } },
                { text: 'Save', action: 'saveFile', options: { icon: '💾' } },
                'separator',
                { text: 'Print...', action: 'printFile', options: { icon: '🖨️' } },
                'separator',
                { text: 'Quit', action: 'quitApp', options: { icon: '❌' } }
            ],
            edit: [
                { text: 'Undo', action: 'undo', options: { icon: '↶' } },
                { text: 'Redo', action: 'redo', options: { icon: '↷' } },
                'separator',
                { text: 'Cut', action: 'cut', options: { icon: '✂️' } },
                { text: 'Copy', action: 'copy', options: { icon: '📋' } },
                { text: 'Paste', action: 'paste', options: { icon: '📌' } },
                { text: 'Select All', action: 'selectAll', options: { icon: '🔘' } }
            ],
            view: [
                { text: 'as Icons', action: 'viewAsIcons', options: { icon: '🔳' } },
                { text: 'as List', action: 'viewAsList', options: { icon: '📋' } },
                { text: 'as Small Icons', action: 'viewAsSmallIcons', options: { icon: '🔹' } }
            ]
        };
    }
};

/**
 * Window Management Utilities
 */
export const WindowUtils = {
    /**
     * Calculates centered window position
     */
    getCenteredPosition(width, height) {
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        
        return {
            x: Math.max(0, (screenWidth - parseInt(width)) / 2),
            y: Math.max(22, (screenHeight - parseInt(height)) / 2) // Account for menu bar
        };
    },

    /**
     * Generates unique window ID
     */
    generateWindowId(appId) {
        return `${appId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    },

    /**
     * Creates window chrome (title bar, controls, etc.)
     */
    createWindowChrome(title, windowId, hasMinimize = true, hasMaximize = true) {
        return `
            <div class="window-title-bar">
                <div class="window-title">${title}</div>
                <div class="window-controls">
                    ${hasMinimize ? '<div class="window-control minimize-button">−</div>' : ''}
                    ${hasMaximize ? '<div class="window-control maximize-button">+</div>' : ''}
                    <div class="window-control close-button">×</div>
                </div>
            </div>
        `;
    }
};

/**
 * Event Handling Utilities
 */
export const EventUtils = {
    /**
     * Debounces a function call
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
    },

    /**
     * Throttles a function call
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Prevents event bubbling and default behavior
     */
    stopEvent(event) {
        event.preventDefault();
        event.stopPropagation();
    }
};

/**
 * Device Detection and Mobile Utilities
 */
export const DeviceUtils = {
    /**
     * Detect if the device is mobile
     */
    isMobile() {
        const isMobileWidth = window.innerWidth <= 768;
        const isMobileAgent = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const result = isMobileWidth || isMobileAgent;
        
        console.log(`🐕 Mobile Detection: width=${window.innerWidth}, isMobileWidth=${isMobileWidth}, isMobileAgent=${isMobileAgent}, result=${result}`);
        
        return result;
    },

    /**
     * Detect if the device is tablet
     */
    isTablet() {
        return window.innerWidth > 768 && window.innerWidth <= 1024;
    },

    /**
     * Detect if the device supports touch
     */
    isTouchDevice() {
        return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    },

    /**
     * Get device orientation
     */
    getOrientation() {
        return window.innerHeight > window.innerWidth ? 'portrait' : 'landscape';
    },

    /**
     * Get viewport dimensions
     */
    getViewport() {
        return {
            width: window.innerWidth,
            height: window.innerHeight,
            ratio: window.innerWidth / window.innerHeight
        };
    },

    /**
     * Check if device is in standalone mode (PWA)
     */
    isStandalone() {
        return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
    },

    /**
     * Get safe area insets for devices with notches
     */
    getSafeAreaInsets() {
        const style = getComputedStyle(document.documentElement);
        return {
            top: parseInt(style.getPropertyValue('--safe-area-inset-top') || '0'),
            right: parseInt(style.getPropertyValue('--safe-area-inset-right') || '0'),
            bottom: parseInt(style.getPropertyValue('--safe-area-inset-bottom') || '0'),
            left: parseInt(style.getPropertyValue('--safe-area-inset-left') || '0')
        };
    }
};

/**
 * Touch and Gesture Utilities
 */
export const TouchUtils = {
    /**
     * Add touch event handlers with fallback to mouse events
     */
    addTouchHandler(element, handlers) {
        const isTouchDevice = DeviceUtils.isTouchDevice();
        
        if (isTouchDevice) {
            if (handlers.start) {
                element.addEventListener('touchstart', handlers.start, { passive: false });
            }
            if (handlers.move) {
                element.addEventListener('touchmove', handlers.move, { passive: false });
            }
            if (handlers.end) {
                element.addEventListener('touchend', handlers.end, { passive: false });
            }
        } else {
            if (handlers.start) {
                element.addEventListener('mousedown', handlers.start);
            }
            if (handlers.move) {
                element.addEventListener('mousemove', handlers.move);
            }
            if (handlers.end) {
                element.addEventListener('mouseup', handlers.end);
            }
        }
    },

    /**
     * Get touch/mouse position from event
     */
    getEventPosition(event) {
        if (event.touches && event.touches.length > 0) {
            return {
                x: event.touches[0].clientX,
                y: event.touches[0].clientY
            };
        }
        return {
            x: event.clientX,
            y: event.clientY
        };
    },

    /**
     * Detect long press gesture
     */
    addLongPressHandler(element, callback, duration = 500) {
        let timeout;
        let startPos = null;
        const threshold = 10; // pixels

        const start = (event) => {
            startPos = this.getEventPosition(event);
            timeout = setTimeout(() => {
                callback(event);
            }, duration);
        };

        const move = (event) => {
            if (startPos) {
                const currentPos = this.getEventPosition(event);
                const distance = Math.sqrt(
                    Math.pow(currentPos.x - startPos.x, 2) + 
                    Math.pow(currentPos.y - startPos.y, 2)
                );
                
                if (distance > threshold) {
                    clearTimeout(timeout);
                    startPos = null;
                }
            }
        };

        const end = () => {
            clearTimeout(timeout);
            startPos = null;
        };

        this.addTouchHandler(element, {
            start: start,
            move: move,
            end: end
        });
    },

    /**
     * Add swipe gesture detection
     */
    addSwipeHandler(element, callbacks, threshold = 50) {
        let startPos = null;
        let startTime = null;

        const start = (event) => {
            startPos = this.getEventPosition(event);
            startTime = Date.now();
        };

        const end = (event) => {
            if (!startPos || !startTime) return;

            const endPos = this.getEventPosition(event);
            const deltaX = endPos.x - startPos.x;
            const deltaY = endPos.y - startPos.y;
            const deltaTime = Date.now() - startTime;

            if (deltaTime > 1000) return; // Too slow

            const absX = Math.abs(deltaX);
            const absY = Math.abs(deltaY);

            if (absX > threshold || absY > threshold) {
                if (absX > absY) {
                    // Horizontal swipe
                    if (deltaX > 0 && callbacks.right) {
                        callbacks.right(event);
                    } else if (deltaX < 0 && callbacks.left) {
                        callbacks.left(event);
                    }
                } else {
                    // Vertical swipe
                    if (deltaY > 0 && callbacks.down) {
                        callbacks.down(event);
                    } else if (deltaY < 0 && callbacks.up) {
                        callbacks.up(event);
                    }
                }
            }

            startPos = null;
            startTime = null;
        };

        this.addTouchHandler(element, {
            start: start,
            end: end
        });
    }
};

/**
 * Storage Utilities for localStorage management
 */
export const StorageUtils = {
    /**
     * Safely save data to localStorage with chihuahua logging
     */
    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            Logger.success('Storage', `Data saved for key: ${key}`);
            return true;
        } catch (error) {
            Logger.error('Storage Save', error, { key });
            return false;
        }
    },

    /**
     * Safely load data from localStorage
     */
    load(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            if (data) {
                const parsed = JSON.parse(data);
                Logger.info('Storage', `Data loaded for key: ${key}`);
                return parsed;
            }
            return defaultValue;
        } catch (error) {
            Logger.error('Storage Load', error, { key });
            return defaultValue;
        }
    },

    /**
     * Remove data from localStorage
     */
    remove(key) {
        try {
            localStorage.removeItem(key);
            Logger.info('Storage', `Data removed for key: ${key}`);
            return true;
        } catch (error) {
            Logger.error('Storage Remove', error, { key });
            return false;
        }
    }
};