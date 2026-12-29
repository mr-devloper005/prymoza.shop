import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'Documents and business listings by category',
      description: 'Read guides, brochures and reports as PDFs, and find businesses with their address, phone number and website.',
      openGraphTitle: 'Documents and business listings by category',
      openGraphDescription: 'Read guides, brochures and reports as PDFs, and find businesses with their contact details.',
      keywords: ['pdf library', 'business listings', 'business directory', 'documents'],
    },
    hero: {
      title: 'Documents and business listings',
    },
    intro: {
      paragraphs: ['Read guides, brochures and reports, and find the businesses behind them.'],
    },
    empty: {
      title: 'The first posts are on their way.',
      description: 'New documents and listings appear on this page as soon as they are published.',
    },
  },
  about: {
    title: `About ${slot4BrandConfig.siteName}`,
    description: `${slot4BrandConfig.siteName} brings together two things people look for side by side: documents worth reading and businesses worth contacting.`,
    paragraphs: [
      'Every document opens on its own page, where you can read it in the browser or download the original PDF.',
      'Every listing shows the contact details its publisher supplied, along with a map when there is an address.',
      'Posts are grouped by category, and search covers titles, descriptions, tags and publisher names.',
    ],
  },
  contact: {
    title: 'Contact us',
    description: 'Ask a question, correct a listing, or ask us to remove something you published. Leave your email address so we can reply.',
    formTitle: 'Send a message',
  },
  search: {
    metadata: {
      title: 'Search',
      description: 'Search documents and business listings by keyword, category or publisher.',
    },
    hero: {
      title: 'Search',
      placeholder: 'Keyword, tag or publisher',
    },
  },
  create: {
    metadata: {
      title: 'Write a draft',
      description: 'Write a draft post and keep it in this browser.',
    },
    locked: {
      title: 'Log in to write a draft',
      description: 'Drafts belong to an account, so log in or create one first.',
    },
    hero: {
      title: 'Write a draft',
      description: 'Drafts are kept in this browser only. They are not published to the site.',
    },
    submitLabel: 'Save draft',
    successTitle: 'Draft saved in this browser.',
  },
  auth: {
    login: {
      metadataDescription: 'Log in to your account.',
      title: 'Log in',
      description: 'Use the email address and password you signed up with on this device.',
      submitLabel: 'Log in',
      noAccount: 'That email address and password do not match an account on this device.',
      success: 'You are logged in. Taking you home.',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Create an account.',
      title: 'Create an account',
      description: 'Your account is stored on this device and lets you keep drafts.',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account created. Taking you home.',
      loginCta: 'Log in',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Related articles',
      fallbackTitle: 'Article details',
    },
    listing: {
      relatedTitle: 'Related listings',
      fallbackTitle: 'Listing details',
    },
    image: {
      relatedTitle: 'Related visuals',
      fallbackTitle: 'Image details',
    },
    profile: {
      relatedTitle: 'Suggested articles',
      fallbackDescription: 'Profile details will appear here once available.',
      visitButton: 'Visit Official Site',
    },
  },
} as const
