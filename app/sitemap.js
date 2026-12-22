import { reflections } from './(front-end)/journey/reflections/data';
import { SITE_URL } from '@/lib/site';
import { sanityFetch } from '@/sanity/lib/client';

const STATIC_ROUTES = [
  '/',
  '/discover-the-system',
  '/discover-the-system/interactive-overview',
  '/journey',
  '/journey/how-system',
  '/journey/learnings',
  '/journey/origin-story',
  '/learnings-from-the-field',
  '/learnings-from-the-field/tips/funder',
  '/learnings-from-the-field/tips/governance-practitioners',
  '/learnings-from-the-field/tips/insights',
  '/learnings-from-the-field/tips/legal',
  '/legal-architecture',
  '/challenges',
  '/challenges/system-blockers',
  '/tools',
];

const CMS_ROUTES = [
  { type: 'case_study', path: '/learnings-from-the-field', priority: 0.6 },
  { type: 'tool', path: '/tools', priority: 0.6 },
  { type: 'story', path: '/challenges', priority: 0.6 },
  { type: 'test', path: '/journey/test', priority: 0.5 },
];

async function cmsUrls({ type, path, priority }) {
  const docs = await sanityFetch({
    query: `*[_type == $type && defined(slug.current)]{
      "slug": slug.current,
      _updatedAt
    }`,
    qParams: { type },
    tags: [type],
  });
  return docs.map((doc) => ({
    url: `${SITE_URL}${path}/${doc.slug}`,
    lastModified: doc._updatedAt,
    changeFrequency: 'monthly',
    priority,
  }));
}

export default async function sitemap() {
  const cms = await Promise.all(CMS_ROUTES.map(cmsUrls));

  return [
    ...STATIC_ROUTES.map((path) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: 'weekly',
      priority: path === '/' ? 1 : 0.7,
    })),
    ...cms.flat(),
    ...reflections.map(({ slug }) => ({
      url: `${SITE_URL}/journey/reflections/${slug}`,
      changeFrequency: 'monthly',
      priority: 0.5,
    })),
  ];
}
