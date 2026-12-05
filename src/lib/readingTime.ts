/** Estimated reading time (minutes) of a Lexical rich-text document. */
export function readingTimeMinutes(content: unknown, wordsPerMinute = 230): number {
  let words = 0
  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    const n = node as { text?: unknown; children?: unknown[]; root?: unknown }
    if (typeof n.text === 'string') words += n.text.split(/\s+/).filter(Boolean).length
    if (n.root) walk(n.root)
    if (Array.isArray(n.children)) n.children.forEach(walk)
  }
  walk(content)
  return Math.max(1, Math.round(words / wordsPerMinute))
}
