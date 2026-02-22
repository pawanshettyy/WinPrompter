import { BrowserWindow } from 'electron'
import * as koffi from 'koffi'

// Load user32.dll
const user32 = koffi.load('user32.dll')

// Define SetWindowDisplayAffinity
// BOOL SetWindowDisplayAffinity(HWND hWnd, DWORD dwAffinity);
const SetWindowDisplayAffinity = user32.func('SetWindowDisplayAffinity', 'bool', ['void *', 'uint32'])

export function makeInvisibleToCapture(win: BrowserWindow): void {
  const WDA_EXCLUDEFROMCAPTURE = 0x11
  const hwnd = win.getNativeWindowHandle()
  
  try {
    SetWindowDisplayAffinity(hwnd, WDA_EXCLUDEFROMCAPTURE)
  } catch (e) {
    console.error('Koffi: Failed to set window display affinity:', e)
  }
}
