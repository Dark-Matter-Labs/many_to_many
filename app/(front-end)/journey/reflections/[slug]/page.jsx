import Image from 'next/image';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import Footer from '@/components/Footer';
import { reflections } from '../data';

export function generateStaticParams() {
  return reflections.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const reflection = reflections.find((r) => r.slug === slug);
  if (!reflection) return { title: 'Not Found' };
  return {
    title: `${reflection.title} — Reflections from the Network`,
    description: reflection.excerpt,
  };
}

function renderWithLinks(text, links) {
  if (!links || links.length === 0) return text;
  const result = [];
  let remaining = text;
  links.forEach((link, li) => {
    const idx = remaining.indexOf(link.text);
    if (idx === -1) {
      result.push(remaining);
      return;
    }
    if (idx > 0) result.push(remaining.slice(0, idx));
    result.push(
      <a
        key={`${link.href}-${li}`}
        href={link.href}
        className="underline hover:no-underline"
        target="_blank"
        rel="noopener noreferrer"
      >
        {link.text}
      </a>,
    );
    remaining = remaining.slice(idx + link.text.length);
  });
  if (remaining) result.push(remaining);
  return result;
}

function Paragraph({ para, className = 'text-regular text-grey-600 mb-4' }) {
  if (typeof para === 'string') {
    return <p className={className}>{para}</p>;
  }
  if (para.interviewer) {
    return (
      <p className={`text-regular mb-4 font-semibold text-blue-800 italic`}>
        {para.text}
      </p>
    );
  }
  if (para.pullQuote) {
    return (
      <blockquote className="my-8 border-l-4 border-blue-800 pl-6">
        <p className="heading-md font-normal text-blue-800 italic">
          {para.text}
        </p>
      </blockquote>
    );
  }
  return (
    <p className={className}>
      {para.links ? renderWithLinks(para.text, para.links) : para.text}
    </p>
  );
}

export default async function ReflectionStoryPage({ params }) {
  const { slug } = await params;
  const reflection = reflections.find((r) => r.slug === slug);

  if (!reflection) notFound();

  const intro = reflection.content.find((c) => c.type === 'intro');
  const bodyContent = reflection.content.filter((c) => c.type !== 'intro');

  return (
    <>
      <Navbar activePage="Journey & Team" />

      <div className="journey-back mt-28 px-4 py-2 sm:px-20">
        <Link
          href="/journey/how-system#reflections"
          className="text-small text-blue-800 hover:underline"
        >
          ← Reflections from the Network
        </Link>
      </div>

      {/* Hero: light green gradient + portrait */}
      <section className="flex h-[50vh] overflow-hidden">
        <div className="flex flex-1 items-center bg-[linear-gradient(135deg,#d8ff95_0%,#f9ffe7_60%,#ffffff_100%)] px-4 sm:px-16 lg:px-20">
          <h1 className="heading max-w-xl text-blue-800">{reflection.title}</h1>
        </div>
        <div className="relative hidden w-[32%] md:block">
          <Image
            src={reflection.portrait}
            alt={reflection.author}
            fill
            sizes="32vw"
            className={`${reflection.portraitFit || 'object-cover'} ${reflection.portraitPosition || 'object-top'}`}
            priority
          />
        </div>
      </section>
      {reflection.portraitCredit && (
        <p className="text-small text-grey-600 px-4 pt-1 text-right sm:px-20">
          Photo: {reflection.portraitCredit}
        </p>
      )}

      <main className="font-galosText">
        {/* Author intro */}
        <section className="section-shadow mb-2 flex justify-center rounded-2xl bg-white px-[2em] py-[4em]">
          <div className="container-main flex justify-center">
            <div className="max-w-[700px]">
              <p className="text-small mb-3 font-semibold tracking-wide text-blue-800 uppercase">
                {reflection.subtitle}
              </p>
              {intro?.paragraphs?.map((p, i) => (
                <Paragraph
                  key={i}
                  para={p}
                  className="text-regular text-grey-600 mt-4"
                />
              ))}
            </div>
          </div>
        </section>

        {/* Body content: Q&A and images in data order */}
        <section className="py-[80px]">
          <div className="container-main flex justify-center">
            <div className="w-full max-w-[700px]">
              {bodyContent.map((item, i) => {
                if (item.type === 'image') {
                  return (
                    <figure key={i} className="my-12">
                      <div className="relative aspect-[16/9] overflow-hidden rounded-xl">
                        <Image
                          src={item.src}
                          alt={item.alt}
                          fill
                          sizes="(max-width: 740px) 100vw, 700px"
                          className="object-cover"
                        />
                      </div>
                      <figcaption className="text-small text-grey-600 mt-2">
                        Photo: {item.credit}
                      </figcaption>
                    </figure>
                  );
                }

                if (item.type === 'qa') {
                  return (
                    <div key={i} className="mb-12">
                      <p className="text-regular mb-4 font-semibold text-blue-800 italic">
                        {item.question}
                      </p>
                      {item.paragraphs.map((para, j) => (
                        <Paragraph key={j} para={para} />
                      ))}
                    </div>
                  );
                }

                return null;
              })}

              {reflection.outro && (
                <p className="text-regular mt-8 border-t border-blue-400 pt-8 font-semibold text-blue-800 italic">
                  {reflection.outro}
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
