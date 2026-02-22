const Store = require('electron-store')

const store = new Store()

export function saveScript(script: string): void {
  store.set('currentScript', script)
}

export function getScript(): string {
  return store.get('currentScript', '') as string
}

export function saveSettings(settings: any): void {
  store.set('settings', settings)
}

export function getSettings(): any {
  return store.get('settings', {})
}
