import { ipcMain, BrowserWindow } from 'electron'
import { openFileDialog } from './fileManager'
import { saveScript, saveSettings } from './scriptStore'

export function setupIpcHandlers(mainWindow: BrowserWindow, overlayWindow: BrowserWindow): void {
  ipcMain.on('script-update', (_event, script) => {
    overlayWindow.webContents.send('script-update', script)
    saveScript(script)
  })

  ipcMain.on('control-playback', (_event, action) => {
    overlayWindow.webContents.send('control-playback', action)
  })

  ipcMain.on('settings-update', (_event, settings) => {
    overlayWindow.webContents.send('settings-update', settings)
    saveSettings(settings)
  })

  ipcMain.on('overlay-progress', (_event, progress) => {
    mainWindow.webContents.send('overlay-progress', progress)
  })

  ipcMain.on('toggle-overlay', () => {
    if (overlayWindow.isVisible()) {
      overlayWindow.hide()
    } else {
      overlayWindow.show()
    }
  })

  ipcMain.handle('file:open', async () => {
    return await openFileDialog(mainWindow)
  })
}
