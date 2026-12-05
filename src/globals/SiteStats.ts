import type { GlobalConfig } from 'payload'

export const SiteStats: GlobalConfig = {
  slug: 'site-stats',
  label: { en: 'Site Statistics', fr: 'Statistiques du site' },
  admin: {
    group: { en: 'Site', fr: 'Site' },
  },
  access: {
    read: () => true, // Public - anyone can read the stats
    // Admins only: the public counter goes through /api/visitor-count (Local API, overrideAccess)
    update: ({ req: { user } }) => !!user,
  },
  fields: [
    {
      name: 'totalVisits',
      type: 'number',
      label: { en: 'Total Visits', fr: 'Visites totales' },
      required: true,
      defaultValue: 0,
      admin: {
        description: {
          en: 'Total number of visits to the homepage',
          fr: "Nombre total de visites sur la page d'accueil",
        },
        readOnly: true,
      },
    },
    {
      name: 'lastVisit',
      type: 'date',
      label: { en: 'Last Visit', fr: 'Dernière visite' },
      admin: {
        description: {
          en: 'Last visit timestamp',
          fr: 'Horodatage de la dernière visite',
        },
        readOnly: true,
      },
    },
  ],
}
