/**
 * Shortens text to at most `max` characters, cutting on a word boundary and
 * ending with an ellipsis. Text that already fits is returned unchanged.
 */
export function truncateText(text: string | null | undefined, max: number): string {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean

  const slice = clean.slice(0, max - 1)
  const lastSpace = slice.lastIndexOf(' ')
  let cut = lastSpace > max * 0.6 ? slice.slice(0, lastSpace) : slice
  // Don't leave a quotation open ("… de “la…"): stop before the unclosed quote
  const open = cut.lastIndexOf('“')
  if (open > cut.lastIndexOf('”') && open > max * 0.6) cut = cut.slice(0, open)
  // Drop trailing punctuation so we don't end with ",…" or " —…"
  return cut.replace(/[\s,;:.!?\-–—«“"'(]+$/u, '') + '…'
}

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] }

const nodeText = (node: LexicalNode): string =>
  node.type === 'text' ? node.text ?? '' : (node.children ?? []).map(nodeText).join('')

const lettersOnly = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')

/**
 * True when the excerpt is just the opening of the text (the automatic one,
 * or one pasted from it): showing it above the text would repeat it word for word.
 */
export function excerptRepeatsContent(
  excerpt: string | null | undefined,
  content: unknown, // Lexical editor state
): boolean {
  if (!excerpt) return false
  const children = (content as { root?: { children?: LexicalNode[] } } | null)?.root?.children ?? []
  // Excerpts sometimes span several opening paragraphs and differ from the text by
  // quotes, spacing or a retouched word: compare letters and digits only, and treat
  // a long shared opening (100+ characters, or almost all of a short excerpt) as a repeat.
  const text = lettersOnly(children.map(nodeText).join(' '))
  const start = lettersOnly(excerpt)
  if (!start) return false
  let shared = 0
  while (shared < start.length && text[shared] === start[shared]) shared++
  return shared >= Math.min(100, start.length * 0.9)
}

/**
 * Category description worth showing: the placeholder ones generated when the
 * categories were created ("Articles sur films hammer") are ignored.
 */
export function categoryDescription(description: string | null | undefined): string | null {
  const text = description?.trim()
  return text && !/^articles sur\b/i.test(text) ? text : null
}

/** "1 article", "12 articles" */
export const articleCount = (n: number) => `${n} article${n > 1 ? 's' : ''}`

/** Length used for meta descriptions (Google shows ~155-160 characters). */
export const META_DESCRIPTION_MAX = 160
/** Length used for the excerpt displayed under an article or dossier title. */
export const HEADER_EXCERPT_MAX = 220
