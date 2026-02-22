# Invisible Teleprompter (WinPrompter)

A professional teleprompter app for Windows that remains invisible to screen capture software (Zoom, Teams, OBS, etc.) while being visible to the speaker.

## Features
- **Invisible Overlay**: Uses Win32 `WDA_EXCLUDEFROMCAPTURE` to hide the teleprompter from screen shares.
- **Rich Control Panel**: Manage scripts, playback speed, and appearance.
- **Global Hotkeys**: Control playback without leaving your meeting window.
- **Glassmorphism Design**: Modern, premium UI for both control panel and overlay.

## Tech Stack
- Electron + TypeScript
- React + Vite
- Tailwind CSS
- Koffi (Win32 FFI)
- Electron Store (Persistence)

## How to Run
1. `npm install`
2. `npm run dev`

## Build
- `npm run build`
- `npm run build:win` (Creates installer)
