import { dialog, BrowserWindow } from 'electron'
import * as fs from 'fs/promises'
import * as path from 'path'
import mammoth from 'mammoth'

export async function openFileDialog(window: BrowserWindow): Promise<{ content: string, name: string } | null> {
  const result = await dialog.showOpenDialog(window, {
    properties: ['openFile'],
    filters: [
      { name: 'Text Files', extensions: ['txt', 'md'] },
      { name: 'Word Documents', extensions: ['docx'] }
    ]
  })

  if (result.canceled || result.filePaths.length === 0) {
    return null
  }

  const filePath = result.filePaths[0]
  const ext = path.extname(filePath).toLowerCase()
  const fileName = path.basename(filePath)

  try {
    if (ext === '.docx') {
      const buffer = await fs.readFile(filePath)
      const { value } = await mammoth.extractRawText({ buffer })
      return { content: value, name: fileName }
    } else {
      const content = await fs.readFile(filePath, 'utf-8')
      return { content, name: fileName }
    }
  } catch (error) {
    console.error('Failed to read file:', error)
    throw error
  }
}
