import { SITE_CONFIG } from '@/lib/site-config'
import { slot4BrandConfig } from '@/editable/theme/brand.config'
import { taskLabel } from '@/editable/lib/posts'

// Only sections that are switched on in tasks.config.ts get a link.
const sectionLinks = SITE_CONFIG.tasks
  .filter((task) => task.enabled)
  .map((task) => ({ label: taskLabel(task.key).plural, href: task.route }))
  .sort((a, b) => a.label.localeCompare(b.label))

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline,
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    primaryLinks: [
      { label: 'Home', href: '/' },
      ...sectionLinks,
      { label: 'Search', href: '/search' },
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  footer: {
    description: 'Documents to read and businesses to contact, sorted by category.',
    columns: [
      { title: 'Browse', links: [...sectionLinks, { label: 'Search', href: '/search' }] },
      { title: 'Site', links: [{ label: 'About', href: '/about' }, { label: 'Contact', href: '/contact' }] },
    ],
  },
}
