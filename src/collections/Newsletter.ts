import type { CollectionConfig } from 'payload'

export const Newsletter: CollectionConfig = {
  slug: 'newsletter',
  labels: {
    singular: { en: 'Subscriber', fr: 'Abonné' },
    plural: { en: 'Subscribers', fr: 'Abonnés' },
  },
  admin: {
    group: { en: 'Marketing', fr: 'Marketing' },
    listSearchableFields: ['email'],
    useAsTitle: 'email',
    defaultColumns: ['email', 'status', 'subscribedAt'],
  },
  access: {
    read: ({ req: { user } }) => !!user,
    // Admins only: public sign-ups go through /api/newsletter/subscribe (validated, Local API)
    create: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => !!user,
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      label: 'Email',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      label: { en: 'Status', fr: 'Statut' },
      options: [
        { label: { en: 'Subscribed', fr: 'Abonné' }, value: 'subscribed' },
        { label: { en: 'Unsubscribed', fr: 'Désabonné' }, value: 'unsubscribed' },
      ],
      defaultValue: 'subscribed',
      required: true,
    },
    {
      name: 'subscribedAt',
      type: 'date',
      label: { en: 'Subscribed At', fr: "Date d'abonnement" },
      admin: {
        readOnly: true,
      },
    },
    {
      name: 'locale',
      type: 'select',
      label: { en: 'Language', fr: 'Langue' },
      options: [
        { label: 'English', value: 'en' },
        { label: 'Français', value: 'fr' },
      ],
      admin: {
        description: {
          en: 'Preferred language for newsletters',
          fr: 'Langue préférée pour les newsletters',
        },
      },
    },
  ],
  timestamps: true,
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        if (operation === 'create' && !data.subscribedAt) {
          data.subscribedAt = new Date().toISOString()
        }
        return data
      },
    ],
  },
}
