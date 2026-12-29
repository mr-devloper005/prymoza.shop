import type { ReactNode } from 'react'
import Link from 'next/link'
import { Search } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { EditableImage } from '@/editable/components/EditableImage'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { authorOf, categoryName, categorySlug, getCover, postUrl, tagsOf, taskLabel } from '@/editable/lib/posts'

export type EditorialItem = { post: SitePost; task: TaskKey }

const muted = 'text-[var(--slot4-muted-text)]'
const rule = 'border-[var(--editable-border)]'

export function Breadcrumb({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav aria-label="Breadcrumb" className={`text-sm ${muted}`}>
      <ol className="flex flex-wrap gap-x-1.5">
        {items.map((item, index) => (
          <li key={item.label} className="flex gap-x-1.5">
            {index ? <span aria-hidden="true">/</span> : null}
            {item.href ? <Link href={item.href} className="hover:text-[var(--slot4-page-text)] hover:underline hover:underline-offset-4">{item.label}</Link> : <span aria-current="page">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Narrow index column on the left, reading column on the right. */
export function EditorialLayout({ intro, sidebar, children }: { intro: ReactNode; sidebar: ReactNode; children: ReactNode }) {
  return (
    <div className={`${dc.shell.container} grid gap-y-10 pt-4 lg:grid-cols-[300px_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-0 lg:pt-10 xl:gap-x-20`}>
      <div className="min-w-0">{intro}</div>
      <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">{children}</div>
      <aside className="min-w-0 space-y-14 pt-4 lg:pt-28">{sidebar}</aside>
    </div>
  )
}

export function SidebarSearch({ defaultValue = '' }: { defaultValue?: string }) {
  return (
    <form action="/search" role="search" className="flex h-11 items-center gap-3 rounded-full border border-[var(--slot4-page-text)] pl-5 pr-1.5">
      <input name="q" type="search" defaultValue={defaultValue} aria-label="Search" placeholder="Search" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--slot4-muted-text)] lg:text-sm" />
      <button type="submit" aria-label="Submit search" className="flex h-10 w-10 items-center justify-center"><Search className="h-4 w-4" /></button>
    </form>
  )
}

export function CategoryIndex({ categories, hrefFor, active }: { categories: string[]; hrefFor: (slug: string) => string; active?: string }) {
  if (!categories.length) return null
  return (
    <section>
      <h2 className="text-2xl font-medium">Categories</h2>
      <ol className="mt-5">
        {categories.map((slug, index) => (
          <li key={slug} className={`border-t ${rule}`}>
            <Link href={hrefFor(slug)} aria-current={active === slug ? 'true' : undefined} className={`flex gap-3 py-3 text-sm hover:text-[var(--slot4-page-text)] hover:underline hover:underline-offset-4 ${active === slug ? 'font-semibold' : muted}`}>
              <span aria-hidden="true" className="w-4 text-[10px] leading-4">{String(index + 1).padStart(2, '0')}</span>
              {categoryName(slug)}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function LatestPosts({ title, items }: { title: string; items: EditorialItem[] }) {
  if (!items.length) return null
  return (
    <section>
      <h2 className="text-2xl font-medium">{title}</h2>
      <ul className="mt-5">
        {items.map(({ post, task }) => (
          <li key={post.slug} className={`border-t ${rule} py-4`}>
            <p className={`text-sm ${muted}`}>{categoryName(categorySlug(post)) || taskLabel(task).singular}</p>
            <h3 className="mt-1 text-lg font-medium leading-snug">
              <Link href={postUrl(post, task)} className="hover:underline hover:underline-offset-4">{post.title}</Link>
            </h3>
            <p className={`mt-2 truncate text-xs ${muted}`}>by {authorOf(post)}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

const chip = `inline-block max-w-full truncate border ${rule} px-3 py-2 text-xs text-[var(--slot4-muted-text)] hover:border-[var(--slot4-page-text)] hover:text-[var(--slot4-page-text)]`

export function TagList({ title, tags }: { title?: string; tags: string[] }) {
  if (!tags.length) return null
  return (
    <section>
      {title ? <h2 className="mb-5 text-2xl font-medium">{title}</h2> : null}
      <ul className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <li key={tag} className="max-w-full"><Link href={`/search?q=${encodeURIComponent(tag)}`} className={chip}>{tag}</Link></li>
        ))}
      </ul>
    </section>
  )
}

export const collectTags = (posts: SitePost[], limit = 8) =>
  Array.from(new Set(posts.flatMap(tagsOf))).filter((tag) => tag.length <= 34).slice(0, limit)

export function PostTile({ post, task, priority = false }: EditorialItem & { priority?: boolean }) {
  const cover = getCover(post)
  return (
    <article className="group relative min-w-0">
      <div className="relative aspect-[4/3] overflow-hidden bg-[var(--slot4-media-bg)] sm:aspect-[4/5]">
        <EditableImage
          src={cover.src}
          alt=""
          priority={priority}
          sizes="(min-width: 1024px) 420px, (min-width: 640px) 45vw, 92vw"
          className={cover.isLogo ? 'bg-white object-contain p-8' : 'object-cover transition-transform duration-500 group-hover:scale-[1.03]'}
        />
      </div>
      <p className={`mt-5 text-sm ${muted}`}>{categoryName(categorySlug(post)) || taskLabel(task).singular}</p>
      <h3 className="mt-1.5 text-xl font-medium leading-snug">
        {/* The ::after makes the image and the whole card open the post. */}
        <Link href={postUrl(post, task)} className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">{post.title}</Link>
      </h3>
      <p className={`mt-3 truncate text-xs ${muted}`}>by {authorOf(post)}</p>
    </article>
  )
}

export function PostGrid({ items, priorityCount = 0 }: { items: EditorialItem[]; priorityCount?: number }) {
  return (
    <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => <PostTile key={`${item.task}-${item.post.slug}`} {...item} priority={index < priorityCount} />)}
    </div>
  )
}

export function PostSection({ title, href, linkLabel, items }: { title: string; href: string; linkLabel: string; items: EditorialItem[] }) {
  if (!items.length) return null
  return (
    <section className={`${dc.shell.container} mt-24 lg:mt-32`}>
      <div className="mb-10 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-b border-[var(--slot4-page-text)] pb-5">
        <h2 className="text-4xl font-medium lg:text-5xl">{title}</h2>
        <Link href={href} className="py-2 text-sm underline underline-offset-4 hover:no-underline">{linkLabel}</Link>
      </div>
      <PostGrid items={items} />
    </section>
  )
}
