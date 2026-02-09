/**
 * Copy text to clipboard. Uses Clipboard API with fallback for older browsers.
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} - True if copy succeeded
 */
export async function copyTextToClipboard(text) {
  if (!text) return false
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const textArea = document.createElement('textarea')
    textArea.value = text
    document.body.appendChild(textArea)
    textArea.select()
    try {
      document.execCommand('copy')
      return true
    } finally {
      document.body.removeChild(textArea)
    }
  }
}

/**
 * Trigger download of a string as a file.
 * @param {string} content - File content
 * @param {string} filename - Suggested filename
 * @param {string} [mimeType='application/json'] - MIME type
 */
export function downloadAsFile(content, filename, mimeType = 'application/json') {
  if (!content) return
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
