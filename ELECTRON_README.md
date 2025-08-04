# 🐕 TwigOS Desktop App

Convert your TwigOS web project into a native desktop application using Electron!

## 🚀 **Quick Start**

### **Prerequisites**
- Node.js (version 14 or higher)
- npm (comes with Node.js)

### **Installation**

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run in Development Mode**
   ```bash
   npm start
   ```

3. **Run with DevTools (for debugging)**
   ```bash
   npm run dev
   ```

## 🛠️ **Building for Distribution**

### **Build for macOS**
```bash
npm run build-mac
```
This creates a `.dmg` file in the `dist` folder.

### **Build for Windows**
```bash
npm run build-win
```
This creates an `.exe` installer in the `dist` folder.

### **Build for Linux**
```bash
npm run build-linux
```
This creates an `AppImage` file in the `dist` folder.

### **Build for All Platforms**
```bash
npm run build
```

## 📁 **Project Structure**

```
twigOS/
├── main.js              # Electron main process
├── package.json         # Project configuration
├── index.html           # TwigOS interface
├── styles.css           # TwigOS styling
├── twigos.js           # TwigOS core logic
├── photos/              # Images and assets
└── dist/               # Built applications (created after build)
```

## 🎯 **Features**

### **Desktop App Benefits**
- **Native Window**: Runs as a real desktop application
- **System Integration**: Appears in Dock, Applications folder, etc.
- **No Browser**: No need for a web browser
- **Better Performance**: Optimized for desktop use
- **Distribution**: Can be shared as a standalone app

### **TwigOS Features**
- **Classic Mac OS 9 Interface**: Authentic retro experience
- **Desktop Icons**: Click to launch applications
- **Window Management**: Resize, minimize, maximize windows
- **Built-in Apps**: Notes, Paint, File Explorer, ChiPet, etc.
- **System Preferences**: Customize your experience
- **Startup Animation**: Classic boot sequence

## 🔧 **Development**

### **Making Changes**
1. Edit your HTML/CSS/JS files as usual
2. The app will automatically reload changes
3. Use `npm run dev` to open DevTools for debugging

### **Adding New Features**
- **New Apps**: Add to `twigos.js` in `registerBuiltInApps()`
- **Styling**: Modify `styles.css`
- **Electron Features**: Edit `main.js`

### **Customizing the App**
- **App Icon**: Replace `photos/mouse_cursor.png`
- **Window Size**: Modify `width` and `height` in `main.js`
- **Menu Items**: Edit the menu template in `main.js`

## 🐛 **Troubleshooting**

### **Common Issues**

**App won't start:**
```bash
# Clear npm cache
npm cache clean --force
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Build fails:**
```bash
# Make sure you have the latest electron-builder
npm install electron-builder@latest
```

**App is slow:**
- Close other applications
- Check if DevTools is open (close it in production)
- Reduce window size in `main.js`

### **Debugging**
- Use `npm run dev` to open DevTools
- Check the console for error messages
- Look at the main process logs in terminal

## 📦 **Distribution**

### **Creating Installers**
After building, you'll find installers in the `dist` folder:
- **macOS**: `TwigOS-1.0.0.dmg`
- **Windows**: `TwigOS Setup 1.0.0.exe`
- **Linux**: `TwigOS-1.0.0.AppImage`

### **Code Signing (Optional)**
For distribution on app stores or to avoid security warnings:

1. **macOS**: Get an Apple Developer certificate
2. **Windows**: Get a code signing certificate
3. **Linux**: Usually not required

## 🎨 **Customization**

### **Changing the App Icon**
1. Replace `photos/mouse_cursor.png` with your icon
2. Make sure it's at least 512x512 pixels
3. Rebuild the app

### **Modifying Window Behavior**
Edit `main.js`:
```javascript
// Change window size
width: 1200,
height: 800,

// Change minimum size
minWidth: 800,
minHeight: 600,

// Change title bar style
titleBarStyle: 'hiddenInset', // or 'default'
```

### **Adding Native Features**
You can add native OS features by modifying `main.js`:
- **System Tray**: Add tray icon and menu
- **Global Shortcuts**: Register keyboard shortcuts
- **File System**: Access local files
- **Notifications**: Native system notifications

## 🐕 **About TwigOS**

TwigOS is a classic Mac OS 9 emulator built with modern web technologies. It provides an authentic retro computing experience with:

- **Authentic Design**: Pixel-perfect Mac OS 9 styling
- **Working Applications**: Functional notes, paint, file explorer
- **Window Management**: Real window controls and behavior
- **Desktop Experience**: Clickable icons and menus
- **Chihuahua Theme**: Adorable personality throughout

## 📄 **License**

MIT License - Feel free to modify and distribute!

## 🤝 **Contributing**

1. Fork the repository
2. Make your changes
3. Test with `npm start`
4. Submit a pull request

---

**Woof! Thanks for using TwigOS Desktop! 🐕✨** 