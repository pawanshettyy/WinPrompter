import { globalShortcut, BrowserWindow } from 'electron'

export function setupHotkeys(_mainWindow: BrowserWindow, overlayWindow: BrowserWindow): void {
  globalShortcut.register('Space', () => {
    overlayWindow.webContents.send('control-playback', 'toggle')
  })

  globalShortcut.register('Up', () => {
    overlayWindow.webContents.send('control-playback', 'speed-up')
  })

  globalShortcut.register('Down', () => {
    overlayWindow.webContents.send('control-playback', 'speed-down')
  })

  globalShortcut.register('CommandOrControl+Shift+T', () => {
    if (overlayWindow.isVisible()) {
      overlayWindow.hide()
    } else {
      overlayWindow.show()
    }
  })

  globalShortcut.register('R', () => {
    overlayWindow.webContents.send('control-playback', 'reset')
  })
}

export function unregisterHotkeys(): void {
  globalShortcut.unregisterAll()
}
