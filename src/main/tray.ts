import { app, Tray, Menu, nativeImage, BrowserWindow } from 'electron'
import * as path from 'path'

let tray: Tray | null = null

export function setupTray(mainWindow: BrowserWindow, overlayWindow: BrowserWindow): Tray {
  const iconPath = path.join(app.getAppPath(), 'resources', 'icon.png')
  const icon = nativeImage.createFromPath(iconPath)
  
  tray = new Tray(icon.resize({ width: 16, height: 16 }))

  const contextMenu = Menu.buildFromTemplate([
    { 
      label: 'Show Control Panel', 
      click: () => mainWindow.show() 
    },
    { 
      label: 'Toggle Overlay', 
      click: () => {
        if (overlayWindow.isVisible()) {
          overlayWindow.hide()
        } else {
          overlayWindow.show()
        }
      }
    },
    { type: 'separator' },
    { 
      label: 'Quit', 
      click: () => {
        app.quit()
      } 
    }
  ])

  tray.setToolTip('Invisible Teleprompter')
  tray.setContextMenu(contextMenu)

  tray.on('double-click', () => {
    mainWindow.show()
  })

  return tray
}
