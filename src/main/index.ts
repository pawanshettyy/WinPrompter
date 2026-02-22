import { app, shell, BrowserWindow } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { createOverlayWindow } from './overlayWindow'
import { setupIpcHandlers } from './ipcHandlers'
import { setupHotkeys, unregisterHotkeys } from './hotkeys'
import { getScript, getSettings } from './scriptStore'
import { setupTray } from './tray'

let mainWindow: BrowserWindow
let overlayWindow: BrowserWindow

function createMainWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.ghostcue')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createMainWindow()
  overlayWindow = createOverlayWindow()

  setupIpcHandlers(mainWindow, overlayWindow)
  setupHotkeys(mainWindow, overlayWindow)
  setupTray(mainWindow, overlayWindow)

  // Send initial data once windows are ready
  mainWindow.webContents.on('did-finish-load', () => {
    const script = getScript() || 'Welcome to the Invisible Teleprompter. Start typing your script here...'
    const settings = getSettings()
    mainWindow.webContents.send('init-data', { script, settings })
    overlayWindow.webContents.send('script-update', script)
    overlayWindow.webContents.send('settings-update', settings)
  })

  overlayWindow.webContents.on('did-finish-load', () => {
    const script = getScript() || 'Welcome to the Invisible Teleprompter. Start typing your script here...'
    const settings = getSettings()
    overlayWindow.webContents.send('script-update', script)
    overlayWindow.webContents.send('settings-update', settings)
  })

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
      overlayWindow = createOverlayWindow()
      setupIpcHandlers(mainWindow, overlayWindow)
      setupHotkeys(mainWindow, overlayWindow)
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('will-quit', () => {
  unregisterHotkeys()
})

