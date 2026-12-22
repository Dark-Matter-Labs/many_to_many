import { cache } from 'react';
import { notFound } from 'next/navigation';
import { detailMetadata } from '@/lib/site';
import { sanityFetch } from '@/sanity/lib/client';
import { urlForImage } from '@/sanity/lib/image';
import { Navbar } from '@/components/Navbar';
import BackButton from '@/components/BackButton';
import Footer from '@/components/Footer';
import ToolDetail from '@/components/ToolDetail';
import styles from './specific-tool.module.css';

export const revalidate = 3600;

const tool_detail_query = `
  *[_type == "tool" && slug.current == $slug][0]{
    title,
    description,
    type,
    "format": { "value": format, "title": select(
      format == "pdf" => "PDF",
      format == "miro" => "Miro Template",
      format == "deck" => "Deck",
      format == "image" => "Image",
      format == "digital_tool" => "Digital Tool",
      null
    )},
    "test_status": { "value": test_status, "title": select(
      test_status == "early_stage" => "Early Stage",
      test_status == "no" => "No",
      test_status == "once" => "Yes - once",
      test_status == "few" => "Yes - a few times",
      null
    )},
    audience,
    link,
    "metadata": coverImage.asset->metadata{ lqip },
    coverImage
  }`;

const tool_slugs_query = `
  *[_type == "tool" && defined(slug.current)]{ "slug": slug.current }
`;

// cache() lets generateMetadata and the page share one request.
const getTool = cache((slug) =>
  sanityFetch({
    query: tool_detail_query,
    qParams: { slug },
    tags: ['tool'],
  }),
);

export async function generateStaticParams() {
  const tools = await sanityFetch({ query: tool_slugs_query, tags: ['tool'] });
  return (tools || []).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const tool = await getTool(slug);
  if (!tool) return { title: 'Tool Not Found' };

  return detailMetadata({
    title: tool.title,
    section: 'Tools & Examples',
    description:
      tool.description ||
      `Explore ${tool.title} - a tool for Many-to-Many systems and complex collaborations.`,
    path: `/tools/${slug}`,
    image:
      urlForImage(tool.coverImage, { width: 1200, height: 630 }) || undefined,
  });
}

export default async function SpecificToolPage({ params }) {
  const { slug } = await params;
  const tool = await getTool(slug);

  if (!tool) {
    notFound();
  }

  return (
    <div>
      <Navbar activePage="Tools & Examples" />
      <main>
        <div className={styles.hero}>
          <BackButton />
        </div>
        <div className="section-shadow mb-40">
          <div
            className={
              'mx-4 my-[2rem] pb-8 lg:mx-auto ' + styles.contentWrapper
            }
          >
            <ToolDetail {...tool} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
