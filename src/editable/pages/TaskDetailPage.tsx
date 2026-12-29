import type { ReactNode } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, Download } from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchPaginatedTaskPosts, fetchTaskPostBySlug } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { toPlainText } from '@/editable/cards/PostCards'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { EditableImage } from '@/editable/components/EditableImage'
import { asText, authorOf, categoryName, categorySlug, countCategories, getContent, getCover, getField, getPostImages, pickVaried, tagsOf, taskLabel, taskRoute, tidyText } from '@/editable/lib/posts'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'
import { Breadcrumb, CategoryIndex, EditorialLayout, LatestPosts, PostSection, SidebarSearch, TagList } from '@/editable/sections/EditorialBlocks'
import { titleSize } from '@/editable/sections/HomeSections'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { taskThemeStyle } from '@/editable/theme/task-themes'

export const revalidate = 3

type Comment = { id: string; name: string; comment: string; createdAt: string }

export async function generateEditableDetailMetadata(task: TaskKey, params: Promise<{ slug?: string; username?: string }>) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

export async function EditableTaskDetailRoute({ task, params }: { task: TaskKey; params: Promise<{ slug?: string; username?: string }> }) {
  const resolved = await params
  const slug = resolved.slug || resolved.username || ''
  const post = await fetchTaskPostBySlug(task, slug)
  if (!post) notFound()
  const [{ posts: latest }, comments] = await Promise.all([
    fetchPaginatedTaskPosts(task, { limit: 100 }),
    task === 'article' ? fetchArticleComments(post.slug, 50) : [],
  ])
  const sameCategory = latest.filter((item) => categorySlug(item) === categorySlug(post))
  const related = pickVaried(sameCategory.length > 3 ? sameCategory : latest, 3, [post])
  return <TaskDetailView task={task} post={post} related={related} latest={latest} comments={comments} />
}

const getBody = (post: SitePost) => {
  const content = getContent(post)
  return asText(content.body) || asText(content.description) || asText(content.details) || asText(post.summary)
}

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const safeUrl = (value: string) => /^https?:\/\//i.test(value) ? value : '#'

const linkifyMarkdown = (value: string) => value
  .replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_match, label, url) => `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`)

const linkifyText = (value: string) => linkifyMarkdown(value)
  .replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_match, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`)

const hardenLinks = (html: string) => html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_match, attrs) => {
  let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  if (!/\starget=/i.test(next)) next += ' target="_blank"'
  if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
  return `<a ${next}>`
})

const sanitizeHtml = (html: string) => hardenLinks(html
  .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
  .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'))

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return tidyText(value)
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

const mapSrcFor = (post: SitePost) => {
  const lat = getField(post, ['lat', 'latitude'])
  const lng = getField(post, ['lng', 'lon', 'longitude'])
  const place = lat && lng ? `${lat},${lng}` : getField(post, ['address', 'location', 'city'])
  return place ? `https://maps.google.com/maps?q=${encodeURIComponent(place)}&z=14&output=embed` : ''
}

const isWebUrl = (value: string) => /^https?:\/\//i.test(value)

function priceOf(post: SitePost) {
  const price = getField(post, ['price', 'amount', 'budget'])
  return /^\d+(\.\d+)?$/.test(price) ? `${getField(post, ['currency'])} ${price}`.trim() : price
}

export function TaskDetailView({ task, post, related, latest = [], comments = [] }: { task: TaskKey; post: SitePost; related: SitePost[]; latest?: SitePost[]; comments?: Comment[] }) {
  const label = taskLabel(task)
  const route = taskRoute(task)
  const category = categorySlug(post)
  const cover = getCover(post)
  const { photos } = getPostImages(post)
  const gallery = photos.filter((url) => url !== cover.src)
  const sidebarPosts = pickVaried(latest, 4, [post, ...related])
  const body = getBody(post)

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)}>
        <EditorialLayout
          intro={
            <>
              <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: label.plural, href: route }]} />
              <p className="editable-display mt-2 text-2xl font-medium">{label.singular} details</p>
            </>
          }
          sidebar={
            <>
              <SidebarSearch />
              <CategoryIndex categories={countCategories(latest, 6)} hrefFor={(slug) => `${route}?category=${slug}`} active={category} />
              <LatestPosts title={`Latest ${label.plural.toLowerCase()}`} items={sidebarPosts.map((item) => ({ post: item, task }))} />
            </>
          }
        >
          <article>
            <div className="flex flex-col-reverse gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-10">
              <h1 className={`min-w-0 font-medium leading-[1.08] ${titleSize(post.title)}`}>{post.title}</h1>
              {category ? <Link href={`${route}?category=${category}`} className="shrink-0 text-sm leading-6 text-[var(--tk-muted)] hover:underline sm:mt-3">{categoryName(category)}</Link> : null}
            </div>
            <div className="mt-8 flex justify-between gap-6 border-t border-[var(--tk-text)] pt-4 text-sm text-[var(--tk-muted)] lg:mt-12">
              <p className="min-w-0 truncate">{authorOf(post)}</p>
              <p className="shrink-0">{label.singular}</p>
            </div>
            {cover.src ? (
              <div className={`relative mt-8 overflow-hidden bg-[var(--tk-accent-soft)] lg:mt-12 ${task === 'profile' ? 'aspect-square max-w-md' : 'aspect-[5/3]'}`}>
                <EditableImage src={cover.src} alt={post.title} priority sizes="(min-width: 1024px) 940px, 92vw" className={cover.isLogo ? 'bg-white object-contain p-10' : 'object-cover'} />
              </div>
            ) : null}

            <div className="mt-10 lg:ml-[26%] lg:mt-16">
              {body ? <BodyContent body={body} /> : null}
              <Facts task={task} post={post} />
              <Actions task={task} post={post} />
            </div>

            <Gallery images={gallery} />
            {task === 'pdf' ? <DocumentPreview post={post} /> : null}
            {task === 'listing' || task === 'classified' ? <LocationMap post={post} /> : null}
            {tagsOf(post).length ? <div className="mt-12"><TagList tags={tagsOf(post)} /></div> : null}
            {task === 'article' ? <EditableArticleComments slug={post.slug} comments={comments} /> : null}
          </article>
        </EditorialLayout>

        <PostSection
          title={`More ${label.plural.toLowerCase()}`}
          href={route}
          linkLabel={`All ${label.plural.toLowerCase()}`}
          items={related.map((item) => ({ post: item, task }))}
        />
      </main>
    </EditableSiteShell>
  )
}

/** Short bodies read as a lead paragraph; longer ones as running text. */
function BodyContent({ body }: { body: string }) {
  const short = toPlainText(body).length < 420
  return (
    <div
      className={`article-content ${short ? 'editable-display text-2xl font-medium leading-[1.35] [&_p]:[font-family:inherit]' : 'text-[1.0625rem] leading-8'}`}
      dangerouslySetInnerHTML={{ __html: formatPlainText(body) }}
    />
  )
}

function Facts({ task, post }: { task: TaskKey; post: SitePost }) {
  const website = getField(post, ['website', 'url', 'targetUrl', 'link'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  const email = getField(post, ['email'])
  const rows: Array<[string, ReactNode]> = [
    ['Price', task === 'classified' || task === 'listing' ? priceOf(post) : ''],
    ['Role', task === 'profile' ? getField(post, ['role', 'designation', 'company']) : ''],
    ['Address', getField(post, ['address', 'location', 'city'])],
    ['Phone', phone ? <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="underline underline-offset-4">{phone}</a> : ''],
    ['Email', email ? <a href={`mailto:${email}`} className="underline underline-offset-4">{email}</a> : ''],
    ['Website', isWebUrl(website) ? <a href={website} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-4">{website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</a> : website],
  ]
  const visible = rows.filter(([, value]) => value)
  if (task === 'pdf' || !visible.length) return null
  return (
    <dl className="mt-10 border-b border-[var(--tk-line)]">
      {visible.map(([name, value]) => (
        <div key={name} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-t border-[var(--tk-line)] py-4 text-base leading-6">
          <dt className="text-sm leading-6 text-[var(--tk-muted)]">{name}</dt>
          <dd className="[overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const documentUrl = (post: SitePost) => {
  const url = getField(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url'])
  return isWebUrl(url) ? url : ''
}

function Actions({ task, post }: { task: TaskKey; post: SitePost }) {
  const file = task === 'pdf' ? documentUrl(post) : ''
  const website = getField(post, ['website', 'url', 'targetUrl', 'link'])
  const phone = getField(post, ['phone', 'telephone', 'mobile'])
  if (file) {
    return <a href={file} target="_blank" rel="noopener noreferrer" className={`${dc.button.primary} mt-8`}>Open the PDF <Download className="h-4 w-4" /></a>
  }
  if (!isWebUrl(website) && !phone) return null
  return (
    <div className="mt-8 flex flex-wrap gap-3">
      {isWebUrl(website) ? <a href={website} target="_blank" rel="nofollow noopener noreferrer" className={dc.button.primary}>{task === 'sbm' ? 'Open the link' : 'Visit website'} <ArrowUpRight className="h-4 w-4" /></a> : null}
      {phone ? <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className={dc.button.secondary}>Call</a> : null}
    </div>
  )
}

function Gallery({ images }: { images: string[] }) {
  if (!images.length) return null
  return (
    <section aria-label="Photos" className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
      {images.slice(0, 9).map((image, index) => (
        <a key={image} href={image} target="_blank" rel="noopener noreferrer" aria-label={`Open photo ${index + 1}`} className="relative block aspect-square overflow-hidden bg-[var(--tk-accent-soft)]">
          <EditableImage src={image} alt="" sizes="(min-width: 1024px) 300px, 46vw" className="object-cover" />
        </a>
      ))}
    </section>
  )
}

function DocumentPreview({ post }: { post: SitePost }) {
  const file = documentUrl(post)
  if (!file) return null
  return (
    <section className="mt-16">
      <h2 className="border-t border-[var(--tk-text)] pt-4 text-2xl font-medium">Read it here</h2>
      <iframe src={`${file}#navpanes=0`} title={`${post.title} (PDF)`} loading="lazy" className="mt-6 h-[70vh] min-h-[420px] w-full border border-[var(--tk-line)] bg-white" />
    </section>
  )
}

function LocationMap({ post }: { post: SitePost }) {
  const src = mapSrcFor(post)
  if (!src) return null
  return (
    <section className="mt-16">
      <h2 className="border-t border-[var(--tk-text)] pt-4 text-2xl font-medium">Location</h2>
      <iframe src={src} title={`Map for ${post.title}`} loading="lazy" className="mt-6 h-96 w-full border-0 grayscale" />
    </section>
  )
}
