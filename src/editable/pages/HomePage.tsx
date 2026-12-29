import type { Metadata } from 'next'
import { SchemaJsonLd } from '@/components/seo/schema-jsonld'
import { SITE_CONFIG } from '@/lib/site-config'
import { buildPageMetadata } from '@/lib/seo'
import { fetchPaginatedTaskPosts } from '@/lib/task-data'
import { pagesContent } from '@/editable/content/pages.content'
import { enabledTasks, getCover } from '@/editable/lib/posts'
import { EditableHomeEmpty, EditableHomeHero, EditableTimeCollections, type HomeSection } from '@/editable/sections/HomeSections'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { Ads } from '@/lib/ads'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/',
    title: pagesContent.home.metadata.title,
    description: pagesContent.home.metadata.description,
    openGraphTitle: pagesContent.home.metadata.openGraphTitle,
    openGraphDescription: pagesContent.home.metadata.openGraphDescription,
    image: SITE_CONFIG.defaultOgImage,
    keywords: [...pagesContent.home.metadata.keywords],
  })
}

export default async function HomePage() {
  // One request per section: the mixed feed is dominated by whichever type
  // was posted last, which can leave the other sections empty.
  const loaded: HomeSection[] = await Promise.all(
    enabledTasks().map(async ({ key }) => ({ task: key, posts: (await fetchPaginatedTaskPosts(key, { limit: 100 })).posts })),
  )
  // Reading material leads; the business directory follows.
  const sections = loaded.filter(({ posts }) => posts.length).sort((a, b) => Number(a.task === 'listing') - Number(b.task === 'listing'))
  const leadPosts = sections[0]?.posts || []
  const featured = leadPosts.find((post) => getCover(post).src && !getCover(post).isLogo) || leadPosts[0]
  const baseUrl = SITE_CONFIG.baseUrl.replace(/\/$/, '')

  return (
    <EditableSiteShell>
      <main>
        <SchemaJsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE_CONFIG.name,
            url: baseUrl,
            potentialAction: {
              '@type': 'SearchAction',
              target: `${baseUrl}/search?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          }}
        />
        {featured ? <EditableHomeHero sections={sections} featured={featured} /> : <EditableHomeEmpty />}
        <Ads slot="header" showLabel className="mx-auto mt-16 w-full px-5" />
        {featured ? <EditableTimeCollections sections={sections} featured={featured} /> : null}
        <Ads slot="sidebar" showLabel className="mx-auto mt-16 w-full px-5" />
      </main>
    </EditableSiteShell>
  )
}
