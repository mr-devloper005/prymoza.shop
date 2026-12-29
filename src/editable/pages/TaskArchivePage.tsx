import Link from 'next/link'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { categoryName, taskLabel, taskRoute } from '@/editable/lib/posts'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { Breadcrumb, PostGrid } from '@/editable/sections/EditorialBlocks'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { taskThemeStyle } from '@/editable/theme/task-themes'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return <TaskArchiveView task={task} posts={posts} pagination={pagination} category={category} basePath={basePath || taskRoute(task)} />
}

export function TaskArchiveView({ task, posts, pagination, category, basePath }: { task: TaskKey; posts: SitePost[]; pagination: SiteFeedPagination; category: string; basePath: string }) {
  const page = pagination.page || 1
  const label = taskLabel(task).plural
  const filtered = category !== 'all'

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className={`${dc.shell.container} pt-4 lg:pt-10`}>
        <Breadcrumb items={[{ label: 'Home', href: '/' }, filtered ? { label, href: basePath } : { label }, ...(filtered ? [{ label: categoryName(category) }] : [])]} />
        <h1 className="mt-4 text-5xl font-medium leading-[1.05] sm:text-6xl lg:text-7xl">{filtered ? `${categoryName(category)} ${label.toLowerCase()}` : label}</h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-[var(--slot4-muted-text)]">{taskPageVoices[task].description}</p>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 lg:mt-16">
          {/* The feed total only counts one page ahead, so no overall count is shown. */}
          <p className="text-sm text-[var(--slot4-muted-text)]">Page {page}</p>
          <form action={basePath} className="flex w-full items-center gap-3 sm:w-auto">
            <label htmlFor="archive-category" className="sr-only">{taskPageVoices[task].filterLabel}</label>
            <select id="archive-category" name="category" defaultValue={category} key={category} className="h-11 min-w-0 flex-1 border border-[var(--slot4-soft-muted-text)] bg-transparent px-3 text-base sm:w-56 lg:text-sm">
              <option value="all">All categories</option>
              {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
            </select>
            <button className="h-11 rounded-full border border-[var(--slot4-page-text)] px-5 text-sm font-medium transition-colors hover:bg-[var(--slot4-page-text)] hover:text-[var(--slot4-on-accent)]">Filter</button>
          </form>
        </div>

        <div className="mt-8 border-t border-[var(--slot4-page-text)] pt-10">
          {posts.length ? (
            <PostGrid items={posts.map((post) => ({ post, task }))} priorityCount={3} />
          ) : (
            <div className="py-12">
              <h2 className="text-3xl font-medium">{page > 1 ? 'That was the last page' : `No ${label.toLowerCase()} here yet`}</h2>
              <p className="mt-3 text-base text-[var(--slot4-muted-text)]">{filtered || page > 1 ? 'Try another category or go back to the first page.' : 'New posts appear here as soon as they are published.'}</p>
              {filtered || page > 1 ? <Link href={basePath} className={`${dc.button.secondary} mt-8`}>All {label.toLowerCase()}</Link> : null}
            </div>
          )}
        </div>

        {pagination.hasPrevPage || pagination.hasNextPage ? (
          <nav aria-label="Pages" className="mt-16 flex items-center justify-between gap-4 border-t border-[var(--editable-border)] pt-8">
            {pagination.hasPrevPage ? <Link href={pageHref(basePath, category, page - 1)} className={dc.button.secondary}>Previous</Link> : <span />}
            {pagination.hasNextPage && posts.length ? <Link href={pageHref(basePath, category, page + 1)} className={dc.button.secondary}>Next page</Link> : null}
          </nav>
        ) : null}
      </main>
    </EditableSiteShell>
  )
}
