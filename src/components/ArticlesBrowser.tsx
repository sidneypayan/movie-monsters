'use client'

import { useMemo, useState } from 'react'
import ArticleCard from '@/components/ArticleCard'
import ThemedSelect from '@/components/ThemedSelect'
import type { Article } from '@/payload-types'
import { articleCount } from '@/lib/text'

interface CategoryOption {
  id: number
  name: string
  slug: string
}

interface ArticlesBrowserProps {
  articles: Article[]
  categories: CategoryOption[]
}

type SortKey = 'recent' | 'oldest' | 'title'

const SORTS: { value: SortKey; label: string }[] = [
  { value: 'recent', label: 'Plus récents' },
  { value: 'oldest', label: 'Plus anciens' },
  { value: 'title', label: 'Titre (A → Z)' },
]

/** Cards shown at first, then this many more per "Afficher plus" */
const PAGE_SIZE = 24

const categoryId = (article: Article) =>
  typeof article.category === 'object' && article.category !== null ? article.category.id : article.category

const chipClass = (active: boolean) =>
  `px-4 py-2 rounded-full border font-display text-xs uppercase tracking-[0.15em] transition-colors ${
    active
      ? 'bg-accent-red/20 border-accent-red text-text-primary'
      : 'border-dark-border text-text-secondary hover:border-accent-red/60 hover:text-text-primary'
  }`

/** Full article list with category filter and sort, all client-side (the list is small). */
export default function ArticlesBrowser({ articles, categories }: ArticlesBrowserProps) {
  const [category, setCategory] = useState<number | null>(null)
  const [sort, setSort] = useState<SortKey>('recent')
  const [shown, setShown] = useState(PAGE_SIZE)

  // Only offer categories that actually have articles
  const usedCategories = useMemo(
    () => categories.filter((c) => articles.some((a) => categoryId(a) === c.id)),
    [articles, categories],
  )

  const sorted = useMemo(() => {
    const list = category === null ? [...articles] : articles.filter((a) => categoryId(a) === category)
    if (sort === 'title') {
      list.sort((a, b) => (a.title ?? '').localeCompare(b.title ?? '', 'fr', { sensitivity: 'base' }))
    } else if (sort === 'oldest') {
      list.reverse() // the server sends them newest first
    }
    return list
  }, [articles, category, sort])

  const visible = sorted.slice(0, shown)
  const remaining = sorted.length - visible.length

  // A new filter or sort starts again from the first page
  const pickCategory = (id: number | null) => {
    setCategory(id)
    setShown(PAGE_SIZE)
  }
  const pickSort = (value: string) => {
    setSort(value as SortKey)
    setShown(PAGE_SIZE)
  }

  return (
    <>
      <div className="max-w-6xl mx-auto mb-8 flex flex-wrap gap-2 justify-center" role="group" aria-label="Filtrer par catégorie">
        <button type="button" className={chipClass(category === null)} aria-pressed={category === null} onClick={() => pickCategory(null)}>
          {'Toutes'}
        </button>
        {usedCategories.map((c) => (
          <button
            key={c.id}
            type="button"
            className={chipClass(category === c.id)}
            aria-pressed={category === c.id}
            onClick={() => pickCategory(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Count on the left, sort menu on the right, separated from the grid by a hairline */}
      <div className="max-w-6xl mx-auto mb-8 pb-3 flex items-center justify-between gap-4 border-b border-dark-border">
        <p className="text-text-muted text-sm uppercase tracking-wider" aria-live="polite">
          {articleCount(sorted.length)}
        </p>
        <ThemedSelect
          options={SORTS}
          value={sort}
          onChange={pickSort}
          ariaLabel={`Trier : ${SORTS.find((s) => s.value === sort)?.label}`}
          menuLabel="Trier les articles"
          button={
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 6h13M3 12h9M3 18h5M17 8v12m0 0l-3-3m3 3l3-3" />
              </svg>
              <span className="text-text-muted hidden sm:inline">{'Trier :'}</span>
              <span>{SORTS.find((s) => s.value === sort)?.label}</span>
            </>
          }
        />
      </div>

      <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {visible.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>

      {remaining > 0 && (
        <div className="text-center mt-14">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE_SIZE)}
            className="inline-flex items-center gap-3 px-8 py-3 rounded border border-accent-red/50 font-display uppercase tracking-[0.2em] text-sm text-text-primary hover:bg-accent-red/20 hover:border-accent-red transition-colors"
          >
            {'Afficher plus'}
            <span className="text-text-muted">({remaining})</span>
          </button>
        </div>
      )}
    </>
  )
}
