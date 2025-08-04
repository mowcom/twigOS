# 🐕 TwigOS - Classic Mac OS 9 Emulator

A **chihuahua-powered** classic Mac OS 9 emulator built with modern modular JavaScript, HTML, and CSS. Experience the authentic feel of classic Mac OS with modern web technologies and draggable desktop icons!

## 🎯 **What is TwigOS?**

TwigOS is a **faithful recreation** of the classic Mac OS 9 interface, featuring:

- **Authentic Mac OS 9 styling** with pixelated retro aesthetic
- **Draggable desktop icons** with position persistence
- **Functional window management** with resize, minimize, maximize
- **App-specific menus** that adapt to each application
- **Minimized window dock** at the bottom (classic Mac style)
- **Smooth animations** and subtle design feedback
- **12 built-in applications** with real functionality
- **Modular architecture** with constants and utilities

## 🚀 **Quick Start**

### **Option 1: Desktop App (Recommended)**
**Prerequisites:**
- Node.js (version 14 or higher)
- npm (comes with Node.js)

**Installation & Running:**
1. **Clone or download** the project files
2. **Navigate** to the project directory:
   ```bash
   cd twigOS
   ```
3. **Install dependencies**:
   ```bash
   npm install
   ```
4. **Run the desktop app**:
   ```bash
   npm start
   ```
5. **For development with DevTools**:
   ```bash
   npm run dev
   ```

**Build for Distribution:**
```bash
# Build for macOS
npm run build-mac

# Build for Windows  
npm run build-win

# Build for Linux
npm run build-linux
```

### **Option 2: Web Browser (Original)**
**Prerequisites:**
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Python 3.x (for local development server)

**Installation & Running:**
1. **Clone or download** the project files
2. **Navigate** to the project directory:
   ```bash
   cd twigOS
   ```
3. **Start the development server**:
   ```bash
   python3 -m http.server 8001
   ```
4. **Open your browser** and go to:
   ```
   http://localhost:8001
   ```

**Alternative Server Options:**
- **Node.js**: `npx http-server -p 8001`
- **PHP**: `php -S localhost:8001`
- **Any static file server** will work!

## 🎮 **How to Use**

### **Desktop Icons**
- **Double-click** any desktop icon to launch an application
- **Click and drag** icons to reposition them anywhere on the desktop
- **Position persistence** - icon positions are saved and restored between sessions
- **Smart drag detection** - prevents accidental drags during double-clicks
- **Visual feedback** - icons become semi-transparent while dragging
- Icons are initially positioned on the right side (authentic Mac OS style)

### **Window Management**
- **Drag** window title bars to move windows
- **Resize** windows using the corner handles
- **Minimize** windows (they appear in the dock at bottom)
- **Maximize** windows using the maximize button
- **Close** windows using the close button

### **Menu Bar**
- **File, Edit, View, Special** menus adapt to the active application
- **Apple menu** (🍎) shows all available applications
- **System clock** shows current time

### **Applications**

TwigOS includes **12 fully functional applications** with authentic Mac OS styling:

#### 📝 **TwigNotes**
- Simple text editor with localStorage persistence
- **File → New**: Clear the note
- **File → Save**: Save to localStorage
- **Edit → Select All**: Select all text
- Auto-saves content between sessions

#### 📁 **File Explorer**
- Browse a simulated hierarchical file system
- **Multiple view modes**: Icons, List, Small Icons
- **Navigation**: Back, Forward, Up, Home buttons
- **Context menus** (right-click on files/folders)
- **Copy/Cut/Paste** functionality
- **Tree view** for folder navigation

#### 🎨 **TwigPaint**
- Full-featured drawing application with authentic paint program feel
- **Multiple tools**: Pencil, brush, spray paint, fill bucket, stamps
- **Color palette** with primary/secondary color selection
- **Brush sizes** - multiple pen thickness options
- **Undo/Redo** functionality
- **File → New**: Clear canvas
- **File → Save**: Save artwork to localStorage

#### 🐕 **ChiPet** (Virtual Chihuahua Simulator)
- Interactive virtual pet with Twig the chihuahua
- **Feed, Play, Sleep, Dress Up, Train, Explore** actions
- **Health/Happiness/Hunger** stats system with decay
- **Experience points** and level progression
- **Personality system** with random chihuahua behaviors
- **Persistent save data** - your pet remembers everything!

#### ⚙️ **System Preferences**
- Customize your TwigOS experience
- **Wallpaper themes**: Choose from multiple chihuahua-themed backgrounds
- **Custom photo wallpapers** from Twig's photo collections
- **Animation settings** toggle
- **Sound preferences** configuration
- Settings persist between sessions

#### ℹ️ **About TwigOS**
- System information and version details
- **Credits** and development information
- **Chihuahua facts** and personality details
- Classic Mac OS style about dialog

#### 📝 **What I Love** 
- Twig's personal journal and thoughts
- Pre-populated with chihuahua personality content
- **Edit and save** Twig's favorite things
- Persistent text storage

#### 📷 **Photo Viewer**
- Browse Twig's extensive photo collection
- **Multiple photo galleries**: Personal pics, artwork, and more
- **Slideshow functionality** 
- **Zoom and navigation** controls
- Authentic image viewer interface

#### 💖 **Puppy Love** (Dating/Chat App)
- Interactive chat with Jojoto (Twig's girlfriend)
- **Real-time conversation** simulation
- **Personality-driven responses** 
- **Chat history** persistence
- **Relationship simulator** mechanics

#### ⚡ **TwigTerminal**
- Chihuahua-themed command line interface
- **Custom commands**: help, woof, treats, status, and more
- **Authentic terminal** styling with green text
- **Command history** and auto-completion
- **Fun chihuahua personality** in all responses

#### 🐍 **Twig's Treat Hunt** (Snake Game)
- Classic snake game with chihuahua twist
- **Collect treats** instead of dots
- **High score** tracking with localStorage
- **Authentic pixel graphics**
- **Game over** animations and sound effects

#### 🛍️ **TwigShop** (Fashion Store)
- Chihuahua fashion and accessories store
- **Product catalog** with cute outfits and accessories
- **Shopping cart** functionality
- **Product details** and pricing
- **Responsive design** with hover effects

## 🎨 **Design Features**

### **Authentic Mac OS 9 Styling**
- **Pixelated rendering** for retro feel
- **Classic color palette** (grays, blacks, whites)
- **Authentic fonts** (Monaco, Menlo)
- **Striped patterns** and classic UI elements

### **Smooth Animations**
- **Window opening** with scale and fade effects
- **Focus animations** with shadow pulses
- **Minimize animations** with scale-down effects
- **Menu dropdowns** with slide animations
- **Desktop icon clicks** with scale feedback

### **Interactive Elements**
- **Hover effects** on all clickable elements
- **Focus states** for accessibility
- **Smooth transitions** throughout the interface
- **Authentic cursors** for different interactions

## 🏗️ **Architecture**

### **File Structure**
```
twigOS/
├── index.html          # Main HTML structure
├── styles.css          # All styling and animations
├── twigos.js          # Core OS and application logic
├── constants.js       # Configuration constants and magic numbers
├── utils.js           # Utility functions and helpers
├── main.js            # Electron main process (desktop app)
├── package.json       # Dependencies and scripts
├── photos/            # Image assets
│   ├── twig_pics/     # Desktop photos
│   ├── twigs_art/     # Artwork
│   └── twigs_gf_jojoto/ # Additional images
└── README.md          # This file
```

### **Modular Architecture (Refactored)**

#### **ES6 Modules System**
- **constants.js**: All magic numbers, timing, colors, and configuration
- **utils.js**: Reusable utility functions for HTML generation, logging, storage
- **twigos.js**: Main OS class with imports from modules
- **Improved maintainability** with separated concerns

#### **Constants Module** (`constants.js`)
```javascript
// Window configuration, timing, desktop layout, app defaults
export const WINDOW_CONFIG = { /* ... */ };
export const TIMING = { /* ... */ };
export const DESKTOP_LAYOUT = { /* ... */ };
```

#### **Utilities Module** (`utils.js`)
```javascript
// Logger, HTMLGenerator, MenuUtils, WindowUtils, StorageUtils
export const Logger = { /* ... */ };
export const HTMLGenerator = { /* ... */ };
```

#### **TwigOperatingSystem Class** (Refactored)
- **Main OS controller** with modular imports
- **Window management** with Map-based storage
- **Desktop icon dragging** with position persistence
- **Event system** for user interactions
- **Application registry** and launcher
- **Menu system** with app-specific functionality

#### **Desktop Icon System**
- **Draggable icons** with smart click/drag detection
- **Position persistence** using localStorage
- **Visual feedback** during drag operations
- **Boundary constraints** to keep icons on screen
- **Collision detection** and smooth animations

#### **Application System**
- **12 full applications** with unique functionality
- **Consistent API** for all applications
- **Window chrome** generation with utilities
- **Content area** population per app
- **Individual save/load** systems per app

#### **Window Management**
- **Resizable windows** with corner handles
- **Draggable windows** with title bar (similar to icon dragging)
- **Focus system** with z-index management
- **Minimized dock** at bottom of screen
- **Maximize/restore** functionality
- **Smart boundary constraints**

## 🔧 **Development**

### **Modular Development Approach**

With the new modular architecture, development is more organized:

1. **Configuration changes** go in `constants.js`
2. **Utility functions** go in `utils.js` 
3. **Main OS logic** stays in `twigos.js`
4. **Styling** goes in `styles.css`

### **Adding New Applications**

1. **Add app defaults** to `constants.js`:
   ```javascript
   export const APP_DEFAULTS = {
       myapp: { width: '500px', height: '400px' },
       // ... other apps
   };
   ```

2. **Register the app** in `registerBuiltInApps()`:
   ```javascript
   this.registerApplication('myapp', {
       name: 'My App',
       icon: '🎯',
       defaultWidth: APP_DEFAULTS.myapp.width,
       defaultHeight: APP_DEFAULTS.myapp.height,
       createContent: this.createMyApp.bind(this)
   });
   ```

3. **Add desktop icon position** to `constants.js`:
   ```javascript
   export const DESKTOP_LAYOUT = {
       ICON_POSITIONS: [
           { app: 'myapp', x: -100, y: 430 },
           // ... other positions
       ]
   };
   ```

4. **Create the app method** in `twigos.js`:
   ```javascript
   createMyApp(contentArea, windowId) {
       contentArea.innerHTML = HTMLGenerator.createToolbar([
           { text: 'Action', action: 'myAppAction' }
       ], windowId) + `<div>My app content</div>`;
   }
   ```

5. **Add menu functionality** in `handleMenuAction()` if needed

### **Styling Guidelines**

- **Use classic Mac colors**: `#DDDDDD`, `#999999`, `#000000`
- **No border-radius** for authentic look
- **Pixelated fonts**: Monaco, Menlo, monospace
- **Subtle animations**: 100-300ms duration
- **Hardware acceleration**: Use `transform` and `opacity`

### **Performance Optimizations**

- **Event delegation** for multiple elements
- **Map-based storage** for window management
- **Debounced/throttled** functions for smooth interactions
- **Hardware-accelerated** animations
- **Efficient DOM queries** with cached elements

## 🐛 **Known Issues & Limitations**

### **Browser Compatibility**
- **WebKit scrollbars** styling only works in WebKit browsers
- **Some CSS features** may not work in older browsers
- **Performance** varies by browser implementation

### **Functionality Limitations**
- **File system** is simulated (no real file access)
- **Print functionality** shows notifications only
- **Network features** not implemented
- **System dialogs** use simple alerts for now

### **Future Enhancements**
- **Real file system** integration (currently simulated)
- **More applications** (calculator, calendar, text editor enhancements)
- **Drag & drop between applications** 
- **Desktop icon snap-to-grid** functionality
- **More authentic** dialog boxes and system alerts
- **Keyboard shortcuts** implementation (Cmd+N, Cmd+S, etc.)
- **Window snapping** and automatic arrangement
- **Sound effects** for system events (clicks, drags, notifications)
- **Icon grouping** and folders on desktop
- **Multiple desktop spaces** or workspaces

### **Recently Implemented** ✅
- ✅ **Desktop icon dragging** with position persistence
- ✅ **Modular architecture** with constants and utilities
- ✅ **12 full applications** with unique functionality
- ✅ **System preferences** panel with wallpaper and settings
- ✅ **Virtual pet simulator** with persistent data
- ✅ **File explorer** with hierarchical navigation
- ✅ **Paint application** with multiple tools
- ✅ **Terminal emulator** with custom commands
- ✅ **Snake game** with high scores
- ✅ **Shopping interface** with product catalogs

## 🤝 **Contributing**

### **Code Style & Architecture**
- **ES6 Modules**: Import constants and utilities for better organization
- **Consistent naming**: camelCase for variables, PascalCase for classes
- **Constants over magic numbers**: Use `TIMING.ANIMATION_DURATION` instead of `300`
- **Utility functions**: Leverage `HTMLGenerator`, `Logger`, `StorageUtils` for common tasks
- **Clear comments**: Document complex logic, especially drag/drop algorithms
- **Modular functions**: Keep functions focused and small
- **Error handling**: Use `Logger.error()` with context and chihuahua personality
- **Separation of concerns**: Configuration in constants, utilities in utils, core logic in main

### **Refactoring Benefits**
The recent modular refactor provides:
- **Maintainability**: Easy to adjust timing, colors, and dimensions
- **Reusability**: Common HTML patterns and storage operations centralized
- **Consistency**: Standardized logging, error handling, and UI generation
- **Testability**: Utility functions can be tested independently
- **Extensibility**: New apps can leverage existing utilities and constants

### **Testing**
- **Test in multiple browsers**: Chrome, Firefox, Safari, Edge
- **Test window management**: Resize, minimize, maximize, drag windows
- **Test desktop icon dragging**: Click and drag icons, position persistence
- **Test all 12 applications**: Launch, functionality, save/load features  
- **Test menu functionality**: All app-specific menus and actions
- **Test animations**: Ensure smooth performance and visual feedback
- **Test localStorage**: Icon positions, app data, preferences persistence
- **Test error handling**: Missing elements, invalid data, edge cases

## 📝 **License**

This project is open source and available under the MIT License.

## 🙏 **Credits**

- **Inspired by** classic Mac OS 9 interface
- **Built with** vanilla JavaScript, HTML, CSS
- **Icons and assets** created specifically for TwigOS
- **Chihuahua theme** adds personality and charm

## 🐕 **About the Chihuahua Theme**

TwigOS embraces the chihuahua theme throughout:
- **🐕 Emoji** used for system elements
- **"Woof!" messages** in notifications
- **Chihuahua personality** in ChiPet app
- **Playful language** in error messages
- **Tiny paws references** in file operations

This adds a unique, charming personality to the classic Mac OS experience!

---

**Enjoy your chihuahua-powered computing experience! 🐕✨** 