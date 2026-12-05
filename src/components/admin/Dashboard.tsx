import type { Payload } from 'payload'
import Link from 'next/link'

/**
 * Welcome panel at the top of the admin dashboard (admin.components.beforeDashboard).
 * Server component: Payload passes its instance as the `payload` prop.
 */
export default async function Dashboard({ payload }: { payload: Payload }) {
  const [published, drafts, dossiers, subscribers, stats, recent] = await Promise.all([
    payload.count({ collection: 'articles', where: { _status: { equals: 'published' } } }),
    payload.count({ collection: 'articles', where: { _status: { equals: 'draft' } } }),
    payload.count({ collection: 'dossiers', where: { _status: { equals: 'published' } } }),
    payload.count({ collection: 'newsletter', where: { status: { equals: 'subscribed' } } }),
    payload.findGlobal({ slug: 'site-stats', depth: 0 }),
    payload.find({
      collection: 'articles',
      sort: '-updatedAt',
      limit: 5,
      depth: 0,
      locale: 'fr',
      select: { title: true, _status: true, updatedAt: true, slug: true },
    }),
  ])

  const figures = [
    { label: 'Articles publiés', value: published.totalDocs },
    { label: 'Brouillons', value: drafts.totalDocs },
    { label: 'Dossiers publiés', value: dossiers.totalDocs },
    { label: 'Abonnés newsletter', value: subscribers.totalDocs },
    { label: 'Visites', value: stats.totalVisits ?? 0 },
  ]

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <section className="mm-dash">
      <div className="mm-dash__header">
        <div>
          <h2 className="mm-dash__title">Bienvenue dans l&apos;antre de Movie Monsters</h2>
          <p className="mm-dash__subtitle">Que voulez-vous faire aujourd&apos;hui ?</p>
        </div>
        <div className="mm-dash__actions">
          <Link className="mm-dash__btn mm-dash__btn--primary" href="/admin/collections/articles/create">
            + Nouvel article
          </Link>
          <Link className="mm-dash__btn" href="/admin/collections/dossiers/create">
            + Nouveau dossier
          </Link>
          <Link className="mm-dash__btn" href="/admin/collections/media/create">
            + Importer une image
          </Link>
          <a className="mm-dash__btn" href="/" target="_blank" rel="noopener noreferrer">
            Voir le site ↗
          </a>
        </div>
      </div>

      <div className="mm-dash__figures">
        {figures.map((f) => (
          <div key={f.label} className="mm-dash__figure">
            <span className="mm-dash__figure-value">{f.value.toLocaleString('fr-FR')}</span>
            <span className="mm-dash__figure-label">{f.label}</span>
          </div>
        ))}
      </div>

      {recent.docs.length > 0 && (
        <div className="mm-dash__recent">
          <h3 className="mm-dash__recent-title">Derniers articles modifiés</h3>
          <ul>
            {recent.docs.map((doc) => (
              <li key={doc.id}>
                <Link href={`/admin/collections/articles/${doc.id}`}>{doc.title || 'Sans titre'}</Link>
                <span className={`mm-dash__status mm-dash__status--${doc._status}`}>
                  {doc._status === 'published' ? 'Publié' : 'Brouillon'}
                </span>
                <span className="mm-dash__date">{formatDate(doc.updatedAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
