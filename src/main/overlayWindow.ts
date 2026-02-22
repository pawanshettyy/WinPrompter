import { app, BrowserWindow } from 'electron'
import { join } from 'path'
import { makeInvisibleToCapture } from './windowFlags'

export function createOverlayWindow(): BrowserWindow {
  const overlayWindow = new BrowserWindow({
    width: 600,
    height: 400,
    show: false,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    hasShadow: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.mjs'),
      sandbox: false
    }
  })

  // Set the window to be invisible to capture
  if (process.platform === 'win32') {
    try {
      makeInvisibleToCapture(overlayWindow)
    } catch (e) {
      console.error('Failed to set window display affinity:', e)
    }
  }

  // Set level to 'screen-saver' to be above most windows
  overlayWindow.setAlwaysOnTop(true, 'screen-saver')

  if (!app.isPackaged && process.env['ELECTRON_RENDERER_URL']) {
    overlayWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/overlay.html`)
  } else {
    overlayWindow.loadFile(join(__dirname, '../renderer/overlay.html'))
  }

  overlayWindow.on('ready-to-show', () => {
    overlayWindow.show()
  })

  return overlayWindow
}
