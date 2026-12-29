import type { Metadata } from 'next'
import { Search } from 'lucide-react'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { buildPageMetadata } from '@/lib/seo'
import { fetchPaginatedTaskPosts } from '@/lib/task-data'
import { fetchSiteFeed, type SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { toPlainText } from '@/editable/cards/PostCards'
import { pagesContent } from '@/editable/content/pages.content'
import { categoryName, enabledTasks, getContent, taskLabel } from '@/editable/lib/posts'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { Breadcrumb, PostGrid, type EditorialItem } from '@/editable/sections/EditorialBlocks'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export const revalidate = 3

const FEED_SIZE = 800
const MAX_RESULTS = 60
const OLDER_PAGES = [2, 3, 4]

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

const lower = (value: unknown) => toPlainText(value).toLowerCase()

/** Every word must appear somewhere; title and tag phrase matches come first. */
function score(post: SitePost, query: string) {
  if (!query) return 1
  const content = getContent(post)
  const title = lower(post.title)
  const tags = lower((post.tags || []).join(' '))
  if (title.includes(query)) return 4
  if (tags.includes(query)) return 3
  const text = [title, tags, lower(post.authorName), lower(content.description), lower(content.body), lower(content.category), lower(content.location)].join(' ')
  if (text.includes(query)) return 2
  return query.split(/\s+/).every((word) => text.includes(word)) ? 1 : 0
}

async function loadPosts(task: TaskKey, category: string, page: number) {
  // The connector has no text search, so recent posts are matched here.
  const feed = await fetchSiteFeed(FEED_SIZE, { task, category: category || undefined, page, timeoutMs: 8000 })
  return (feed?.posts || []).map((post): EditorialItem => ({ post, task }))
}

async function search(tasks: TaskKey[], query: string, category: string) {
  if (!query) {
    const pages = await Promise.all(tasks.map(async (task) => (await fetchPaginatedTaskPosts(task, { limit: 24, category: category || undefined })).posts.map((post): EditorialItem => ({ post, task }))))
    return pages.flat()
  }
  const rank = (items: EditorialItem[]) =>
    items
      .map((item) => ({ item, points: score(item.post, query) }))
      .filter(({ points }) => points)
      .sort((a, b) => b.points - a.points)
      .map(({ item }) => item)
  const recent = rank((await Promise.all(tasks.map((task) => loadPosts(task, category, 1)))).flat())
  if (recent.length) return recent
  const older = await Promise.all(tasks.flatMap((task) => OLDER_PAGES.map((page) => loadPosts(task, category, page))))
  return rank(older.flat())
}

const selectClass = 'h-12 w-full border border-[var(--slot4-soft-muted-text)] bg-transparent px-3 text-base sm:w-52 lg:text-sm'

export default async function SearchPage({ searchParams }: { searchParams?: Promise<{ q?: string; category?: string; task?: string; master?: string }> }) {
  const resolved = (await searchParams) || {}
  const query = String(resolved.q || '').trim()
  const requestedCategory = normalizeCategory(String(resolved.category || ''))
  const category = CATEGORY_OPTIONS.some((item) => item.slug === requestedCategory) ? requestedCategory : ''
  const available = enabledTasks()
  const task = available.find((item) => item.key === resolved.task)?.key
  const found = await search(task ? [task] : available.map((item) => item.key), lower(query), category)
  const results = found.slice(0, MAX_RESULTS)

  const heading = query ? `Results for “${query}”` : category ? `Latest in ${categoryName(category)}` : 'Latest posts'
  const count = found.length > MAX_RESULTS ? `Showing the best ${MAX_RESULTS} matches` : `${results.length} ${results.length === 1 ? 'match' : 'matches'}`

  return (
    <EditableSiteShell>
      <main className={`${dc.shell.container} pt-4 lg:pt-10`}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Search' }]} />
        <h1 className="mt-4 text-5xl font-medium leading-[1.05] sm:text-6xl lg:text-7xl">{pagesContent.search.hero.title}</h1>
        <form action="/search" role="search" className="mt-10 flex flex-col gap-3 lg:mt-12 lg:flex-row lg:items-center">
          <div className="flex h-12 flex-1 items-center gap-3 rounded-full border border-[var(--slot4-page-text)] px-5">
            <Search className="h-4 w-4 shrink-0" />
            <input key={query} name="q" type="search" defaultValue={query} aria-label="Search" placeholder={pagesContent.search.hero.placeholder} className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--slot4-muted-text)]" />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select key={`c-${category}`} name="category" defaultValue={category} aria-label="Category" className={selectClass}>
              <option value="">All categories</option>
              {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select>
            <select key={`t-${task}`} name="task" defaultValue={task || ''} aria-label="Type" className={selectClass}>
              <option value="">Everything</option>
              {available.map((item) => <option key={item.key} value={item.key}>{taskLabel(item.key).plural}</option>)}
            </select>
            <button type="submit" className={dc.button.primary}>Search</button>
          </div>
        </form>

        <div className="mb-10 mt-16 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-b border-[var(--slot4-page-text)] pb-5">
          <h2 className="min-w-0 text-3xl font-medium">{heading}</h2>
          {query ? <p className="text-sm text-[var(--slot4-muted-text)]">{count}</p> : null}
        </div>
        {results.length ? (
          <PostGrid items={results} />
        ) : (
          <p className="max-w-lg py-6 text-lg leading-8 text-[var(--slot4-muted-text)]">{query || category ? 'Nothing matched. Try fewer words, another spelling, or all categories.' : 'New posts appear here as soon as they are published.'}</p>
        )}
      </main>
    </EditableSiteShell>
  )
}
