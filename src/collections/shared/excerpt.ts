import { META_DESCRIPTION_MAX, truncateText } from '../../lib/text'

type LexicalNode = { type?: string; text?: string; children?: LexicalNode[] }

const nodeText = (node: LexicalNode): string =>
  node.type === 'text' ? node.text ?? '' : (node.children ?? []).map(nodeText).join('')

/**
 * Builds an excerpt from the first non-empty paragraph of Lexical content:
 * its first sentence, capped at 160 characters on a word boundary.
 * A sentence ends with . ! ? or … followed by a capital letter or an opening
 * quote, so abbreviations such as "U.S.A. de" don't end it too early.
 */
export const extractExcerpt = (content: { root?: { children?: LexicalNode[] } } | null | undefined): string => {
  for (const node of content?.root?.children ?? []) {
    if (node.type !== 'paragraph') continue
    const text = nodeText(node).replace(/\s+/g, ' ').trim()
    if (!text) continue

    const end = text.match(/^.+?[.!?…](?=\s+[«"“A-ZÀ-ÖØ-Þ]|\s*$)/u)
    return truncateText(end ? end[0] : text, META_DESCRIPTION_MAX)
  }
  return ''
}
