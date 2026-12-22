'use client';

import SanityImage from '@/components/SanityImage';
import { demandMailto } from '@/lib/site';
import { urlForImage } from '@/sanity/lib/image';
import styles from './ToolDetail.module.css';
import DownloadGate from '@/components/downloads/DownloadGate';

const TAG_COLORS = {
  tool: 'bg-[#e6b7ff] text-blue-800',
  example: 'bg-[#992A70] text-white',
};

const CTAS = {
  tool: { label: 'Try out this tool', event: 'Try out this tool click: ' },
  example: {
    label: 'Read about this example',
    event: 'Read about this example click: ',
  },
};

function trackEvent(name, properties) {
  try {
    window.sa_event?.(name, properties);
  } catch {
    // Analytics must never break the page
  }
}

function ImageLink({ isGated, href, download, onOpen, children }) {
  if (isGated) {
    return (
      <DownloadGate href={href} download={download} onOpen={onOpen}>
        {children}
      </DownloadGate>
    );
  }
  return (
    <a target="_blank" rel="noopener noreferrer" href={href} onClick={onOpen}>
      {children}
    </a>
  );
}

export default function ToolDetail({
  title,
  description,
  type,
  format,
  test_status,
  audience,
  link,
  coverImage,
  metadata,
}) {
  const formattedType = type
    ? type.charAt(0).toUpperCase() + type.slice(1)
    : '';
  const tagColorClass = TAG_COLORS[type] ?? 'bg-grey-600 text-grey-50';
  const cta = link ? CTAS[type] : null;
  // Use a generous source width to avoid blur on large screens and high-DPR devices
  const imageUrl = coverImage?.asset
    ? urlForImage(coverImage, { width: 1600 })
    : null;

  const handleCtaClick = (eventName) =>
    trackEvent(eventName, {
      title,
      type,
      format: format.title,
      test_status: test_status.title,
      link: link || null,
    });

  return (
    <div className={'grid grid-cols-1 gap-x-10 gap-y-0 lg:grid-cols-12'}>
      {/* Left: Image Card */}
      <div className="order-2 lg:order-1 lg:col-span-6">
        <div className={styles.imageCard}>
          {imageUrl ? (
            <div className="relative h-48 w-full sm:h-80 md:h-[21rem]">
              <ImageLink
                isGated={Boolean(cta)}
                href={link}
                download={title}
                onOpen={() => handleCtaClick('Tool detail image click')}
              >
                <SanityImage
                  image={coverImage}
                  src={imageUrl}
                  alt={coverImage?.alt || 'Tool cover image'}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain"
                  priority
                  quality={85}
                  blurDataURL={metadata?.lqip}
                />
              </ImageLink>
            </div>
          ) : (
            <div className="bg-grey-200 text-grey-600 flex h-64 items-center justify-center rounded-md">
              Coming soon
            </div>
          )}
        </div>
      </div>

      {/* Right: Details */}
      <div className="order-1 lg:order-2 lg:col-span-6">
        <span className={`${styles.tag} ${tagColorClass} font-galosText`}>
          {formattedType}
        </span>
        <h2 className="heading-lg text-blue-800">{title}</h2>
        {description ? (
          <p className={'text-regular text-grey-600 mt-6'}>{description}</p>
        ) : null}

        <div className={styles.sideContent + ' mt-8'}>
          <ul className={'text-small text-grey-600 pl-8 ' + styles.metaList}>
            <li>
              Format: <span className="text-blue-800">{format.title}</span>
            </li>
            <li>
              Test Status:{' '}
              <span className="text-blue-800">{test_status.title}</span>
            </li>
            {audience?.length ? (
              <li>
                Who is it for:{' '}
                {audience?.map((item, index) => (
                  <span key={index} className={'text-blue-800'}>
                    {item + (index < audience.length - 1 ? ', ' : '')}
                  </span>
                ))}
              </li>
            ) : null}
          </ul>
        </div>
      </div>

      {/* Bottom: CTA */}
      <div className="order-3 flex justify-center lg:col-span-12">
        {cta ? (
          <DownloadGate
            href={link}
            download={title}
            className={styles.ctaButton + ' font-galosText'}
            onOpen={() => handleCtaClick(cta.event + title)}
          >
            {cta.label} →
          </DownloadGate>
        ) : (
          <a
            href={demandMailto(title)}
            className={styles.ctaButton + ' font-galosText'}
            onClick={() => handleCtaClick('Express demand click: ' + title)}
          >
            Express demand →
          </a>
        )}
      </div>
    </div>
  );
}
