import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { EditableImage } from '@/editable/components/EditableImage'
import { authorOf, categoryName, categorySlug, countCategories, excerptOf, getCover, pickVaried, postUrl, tagsOf, taskLabel, taskRoute } from '@/editable/lib/posts'
import { Breadcrumb, CategoryIndex, collectTags, EditorialLayout, LatestPosts, PostSection, SidebarSearch, TagList } from '@/editable/sections/EditorialBlocks'
import { pagesContent } from '@/editable/content/pages.content'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

export type HomeSection = { task: TaskKey; posts: SitePost[] }

/** Long feed titles, or titles with a web address in them, step down a size. */
export function titleSize(title: string) {
  if (title.split(/\s+/).some((word) => word.length > 22)) return 'text-[1.3rem] sm:text-4xl xl:text-5xl'
  return title.length > 60 ? 'text-4xl sm:text-5xl xl:text-6xl' : 'text-[2.6rem] sm:text-6xl xl:text-[5.25rem]'
}

/** Lead story beside the search, category and latest-post index. */
export function EditableHomeHero({ sections, featured }: { sections: HomeSection[]; featured: SitePost }) {
  const [lead, ...others] = sections
  const cover = getCover(featured)
  const href = postUrl(featured, lead.task)
  const category = categorySlug(featured)
  const allPosts = sections.flatMap(({ posts }) => posts)
  const latest = (others.length ? others : [lead]).flatMap(({ task, posts }) =>
    pickVaried(posts, 4, [featured]).map((post) => ({ post, task })),
  ).slice(0, 4)

  return (
    <EditorialLayout
      intro={
        <>
          <Breadcrumb items={[{ label: 'Home' }]} />
          <p className="editable-display mt-2 text-2xl font-medium">Latest {taskLabel(lead.task).singular.toLowerCase()}</p>
        </>
      }
      sidebar={
        <>
          <SidebarSearch />
          <CategoryIndex categories={countCategories(allPosts, 6)} hrefFor={(slug) => `/search?category=${slug}`} />
          <LatestPosts title={`New ${taskLabel(latest[0]?.task || lead.task).plural.toLowerCase()}`} items={latest} />
          <TagList title="Popular tags" tags={collectTags(allPosts)} />
        </>
      }
    >
      <article>
        <div className="flex flex-col-reverse gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
          <h1 className={`min-w-0 font-medium leading-[1.08] ${titleSize(featured.title)}`}>
            <Link href={href} className="group">
              {featured.title}
              <ArrowUpRight strokeWidth={1.25} className="ml-2 inline h-[0.75em] w-[0.75em] text-[#bdb9ae] transition-colors group-hover:text-[var(--slot4-page-text)]" aria-hidden="true" />
            </Link>
          </h1>
          <p className="flex shrink-0 gap-3 text-sm leading-6 text-[var(--slot4-muted-text)] sm:mt-3 sm:flex-col sm:gap-0 sm:text-right">
            {category ? <Link href={`${taskRoute(lead.task)}?category=${category}`} className="hover:underline">{categoryName(category)}</Link> : null}
            <Link href={taskRoute(lead.task)} className="hover:underline">{taskLabel(lead.task).plural}</Link>
          </p>
        </div>
        <div className="mt-8 flex justify-between gap-6 border-t border-[var(--slot4-page-text)] pt-4 text-sm text-[var(--slot4-muted-text)] lg:mt-12">
          <p className="min-w-0 truncate">{authorOf(featured)}</p>
          {tagsOf(featured)[0] ? <p className="hidden min-w-0 truncate sm:block">{tagsOf(featured)[0]}</p> : null}
        </div>
        <Link href={href} tabIndex={-1} aria-hidden="true" className="relative mt-8 block aspect-[5/3] overflow-hidden bg-[var(--slot4-media-bg)] lg:mt-12">
          <EditableImage src={cover.src} alt="" priority sizes="(min-width: 1024px) 940px, 92vw" className={cover.isLogo ? 'bg-white object-contain p-10' : 'object-cover'} />
        </Link>
        <div className="mt-10 lg:ml-[26%] lg:mt-16">
          <p className="editable-display text-2xl font-medium leading-[1.3] sm:text-3xl">{excerptOf(featured)}</p>
          <Link href={href} className={`${dc.button.secondary} mt-8`}>Open {taskLabel(lead.task).singular.toLowerCase()}</Link>
        </div>
      </article>
    </EditorialLayout>
  )
}

/** One grid per enabled section, straight from its feed. */
export function EditableTimeCollections({ sections, featured }: { sections: HomeSection[]; featured: SitePost }) {
  return sections.map(({ task, posts }) => (
    <PostSection
      key={task}
      title={taskLabel(task).plural}
      href={taskRoute(task)}
      linkLabel={`All ${taskLabel(task).plural.toLowerCase()}`}
      items={pickVaried(posts, 9, [featured]).map((post) => ({ post, task }))}
    />
  ))
}

export function EditableHomeEmpty() {
  const { title, description } = pagesContent.home.empty
  return (
    <EditorialLayout intro={<Breadcrumb items={[{ label: 'Home' }]} />} sidebar={<SidebarSearch />}>
      <h1 className="text-5xl font-medium leading-[1.08] sm:text-6xl">{title}</h1>
      <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--slot4-muted-text)]">{description}</p>
      <Link href="/contact" className={`${dc.button.secondary} mt-8`}>Contact us</Link>
    </EditorialLayout>
  )
}
