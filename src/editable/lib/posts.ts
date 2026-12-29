import { CATEGORY_OPTIONS, isValidCategory, normalizeCategory } from '@/lib/categories'
import { getTaskConfig, SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { getPostTaskKey } from '@/lib/task-data'
import { toPlainText } from '@/editable/cards/PostCards'

/* Read-only helpers that turn a raw feed post into display values. */

const taskLabels: Record<TaskKey, { plural: string; singular: string }> = {
  pdf: { plural: 'Documents', singular: 'Document' },
  listing: { plural: 'Listings', singular: 'Listing' },
  article: { plural: 'Articles', singular: 'Article' },
  classified: { plural: 'Classifieds', singular: 'Classified' },
  image: { plural: 'Images', singular: 'Image' },
  profile: { plural: 'Profiles', singular: 'Profile' },
  sbm: { plural: 'Bookmarks', singular: 'Bookmark' },
}

export const taskLabel = (task: TaskKey) => taskLabels[task]
export const taskRoute = (task: TaskKey) => getTaskConfig(task)?.route || `/${task}`
export const enabledTasks = () => SITE_CONFIG.tasks.filter((task) => task.enabled)

export const postTask = (post: SitePost, fallback: TaskKey): TaskKey => getPostTaskKey(post) || fallback
export const postUrl = (post: SitePost, task: TaskKey) => `${taskRoute(task)}/${post.slug}`

export const getContent = (post: SitePost): Record<string, unknown> =>
  post.content && typeof post.content === 'object' ? post.content : {}

export const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

export function getField(post: SitePost, keys: string[]) {
  const content = getContent(post)
  for (const key of keys) {
    const value = content[key]
    if (typeof value === 'number' && value > 0) return String(value)
    if (asText(value)) return asText(value)
  }
  return ''
}

const isImageUrl = (value: unknown): value is string =>
  typeof value === 'string' && (value.startsWith('/') || /^https?:\/\//i.test(value))

/** Photos first; a business logo is only used once there is nothing better. */
export function getPostImages(post: SitePost) {
  const content = getContent(post)
  const logo = asText(content.logo)
  const media = Array.isArray(post.media) ? post.media.map((item) => item?.url) : []
  const gallery = Array.isArray(content.images) ? content.images : []
  const all = [...gallery, ...media, content.featuredImage, content.image, content.thumbnail, content.avatar].filter(isImageUrl)
  const photos = Array.from(new Set(all)).filter((url) => url !== logo)
  return { photos, logo: isImageUrl(logo) ? logo : '' }
}

export function getCover(post: SitePost) {
  const { photos, logo } = getPostImages(post)
  return photos[0] ? { src: photos[0], isLogo: false } : { src: logo, isLogo: Boolean(logo) }
}

export function categorySlug(post: SitePost) {
  const value = asText(getContent(post).category)
  return value && isValidCategory(value) ? normalizeCategory(value) : ''
}

export const categoryName = (slug: string) => CATEGORY_OPTIONS.find((item) => item.slug === slug)?.name || slug

export const authorOf = (post: SitePost) => asText(post.authorName) || SITE_CONFIG.name

export const tagsOf = (post: SitePost) =>
  Array.from(new Set((post.tags || []).filter((tag) => typeof tag === 'string' && tag.trim()).map((tag) => tag.trim())))

/** Feed descriptions are cut off mid-word upstream; end those on a whole word. */
export function tidyText(value: string) {
  const text = value.trim()
  if (text.length < 150 || /[.!?…:)"'”]$/.test(text)) return text
  return `${text.replace(/\s+\S*$/, '').replace(/[,;–-]$/, '')}…`
}

export function excerptOf(post: SitePost, limit = 220) {
  const content = getContent(post)
  const text = toPlainText(asText(content.description) || asText(post.summary) || asText(content.excerpt) || asText(content.body))
  return text.length > limit ? `${text.slice(0, limit).replace(/\s+\S*$/, '')}…` : tidyText(text)
}

export function countCategories(posts: SitePost[], limit = 8) {
  const counts = new Map<string, number>()
  for (const post of posts) {
    const slug = categorySlug(post)
    if (slug) counts.set(slug, (counts.get(slug) || 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([slug]) => slug)
}

/** Newest first, but no repeated publisher or title until those run out. */
export function pickVaried(posts: SitePost[], limit: number, exclude: SitePost[] = []) {
  const skip = new Set(exclude.map((post) => post.slug))
  const pool = posts.filter((post) => post.slug && !skip.has(post.slug))
  const seen = new Set(exclude.flatMap((post) => [authorOf(post), post.title]))
  const picked: SitePost[] = []
  for (const post of pool) {
    if (picked.length >= limit) break
    if (seen.has(authorOf(post)) || seen.has(post.title)) continue
    seen.add(authorOf(post)).add(post.title)
    picked.push(post)
  }
  return [...picked, ...pool.filter((post) => !picked.includes(post))].slice(0, limit)
}
