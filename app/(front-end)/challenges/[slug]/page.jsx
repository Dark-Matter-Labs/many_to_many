import { cache } from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { detailMetadata } from '@/lib/site';
import { sanityFetch } from '@/sanity/lib/client';
import { PortableText } from '@portabletext/react';
import { portableTextComponents } from '@/sanity/lib/portable-text/pt-componets';
import { Navbar } from '@/components/Navbar';
import Footer from '@/components/Footer';
import AlertsAndInsights from '@/components/AlertsAndInsights';
import ToolCard from '@/components/ToolCard';
import styles from './specific-problem.module.css';

export const revalidate = 3600;

const story_detail_query = `
  *[_type == "story" && slug.current == $slug][0]{
    title,
    description,
    intro,
    sections[]{ title, body },
    "type": {
      "value": type,
      "title": select(
        type == "getting_started" => "Getting started",
        type == "staying_focused" => "Staying focused",
        type == "withstanding_challenge" => "Withstanding challenge",
        null
      )
    },
    tools_into,
    alerts[]->{ _id, title, description },
    insights[]->{ _id, title, description },
    tools[]->{ _id, title, description, type, slug, priority, availability }
  }`;

const story_slugs_query = `
  *[_type == "story" && defined(slug.current)]{ "slug": slug.current }
`;

// cache() lets generateMetadata and the page share one request.
const getStory = cache((slug) =>
  sanityFetch({
    query: story_detail_query,
    qParams: { slug },
    tags: ['story', 'alert', 'insight', 'tool'],
  }),
);

export async function generateStaticParams() {
  const stories = await sanityFetch({
    query: story_slugs_query,
    tags: ['story'],
  });
  return (stories || []).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const story = await getStory(slug);
  if (!story) return { title: 'Challenge Not Found' };

  return detailMetadata({
    title: story.title,
    section: 'Challenges',
    description:
      story.description ||
      story.intro ||
      `${story.title}: a challenge in Many-to-Many systems and complex collaborations.`,
    path: `/challenges/${slug}`,
  });
}

export default async function SpecificProblemPage({ params }) {
  const { slug } = await params;
  const story = await getStory(slug);

  if (!story) {
    notFound();
  }

  // Sort tools by priority (lower numbers first), then by title
  const sortedTools = (story.tools || []).toSorted((a, b) => {
    const priorityA = a.priority ?? 9999;
    const priorityB = b.priority ?? 9999;
    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }
    return (a.title || '').localeCompare(b.title || '');
  });

  return (
    <div>
      <Navbar activePage="Challenges" />
      <main>
        <div className={'text-small px-4 pt-30 pb-4 text-blue-800 sm:px-20'}>
          <Link href="/challenges">← Challenges</Link>
        </div>
        <div className={styles.hero + ' h-[20vh] sm:h-[50vh]'}>
          <h1 className="heading ml-8 max-w-xl text-blue-800 sm:ml-40">
            {story.title}
          </h1>
        </div>
        <div
          className={
            'flex w-full justify-center bg-blue-300 px-4 py-10 sm:px-0'
          }
        >
          <div>
            <span
              className={
                styles.tag + ' font-galosText bg-blue-400 text-blue-800'
              }
            >
              {story.type.title}
            </span>
            <p className="heading-md text-grey-50 mt-4 max-w-2xl">
              {story.description}
            </p>
          </div>
        </div>
        <div className="section-shadow grid-bg pt-10">
          <div className={'container-main'}>
            <div className="mx-auto max-w-2xl pb-10">
              {story.intro && (
                <p className="text-regular max-w-[700px] text-blue-800">
                  {story.intro}
                </p>
              )}
            </div>
            <section className="py-12">
              <div>
                {(story.sections || []).map((section) => (
                  <div
                    key={section.title}
                    className="mx-auto my-16 grid grid-cols-1 gap-x-20 gap-y-4 sm:grid-cols-2"
                  >
                    <div>
                      {section.title && (
                        <h2 className="heading-md mb-2 text-blue-800">
                          {section.title}
                        </h2>
                      )}
                    </div>
                    <div className="prose max-w-none">
                      <PortableText
                        value={section.body}
                        components={portableTextComponents}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
        <div className="container-main pt-[160px] pb-20">
          <section>
            <div className="mb-12 sm:flex sm:justify-between">
              <h2
                className={
                  'heading-lg max-w-xs text-blue-800 ' + styles.sectionTitle
                }
              >
                Tools and Examples linked to this Challenge
              </h2>
              <p className="text-small text-grey-600 max-w-lg">
                {story.tools_into}
              </p>
            </div>

            <div className={styles.toolsGrid}>
              {sortedTools.length > 0 ? (
                sortedTools.map((tool) => <ToolCard key={tool._id} {...tool} />)
              ) : (
                <p className="text-small text-grey-600">
                  No related tools found.
                </p>
              )}
            </div>
          </section>
        </div>
        <div className="grid-bg py-[160px]">
          <AlertsAndInsights alerts={story.alerts} insights={story.insights} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
