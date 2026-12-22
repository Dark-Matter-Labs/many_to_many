export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://www.manytomany.systems';

const COVER_IMAGE = '/m2m_cover.png';

// Metadata for a CMS detail page. Relative URLs resolve against the
// metadataBase set in the root layout.
export function detailMetadata({
  title,
  section,
  description,
  path,
  image = COVER_IMAGE,
}) {
  const socialTitle = `${title} | Many-to-Many System`;
  return {
    title: `${title} | ${section}`,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: socialTitle,
      description,
      url: path,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [image],
    },
  };
}

export const demandMailto = (toolTitle) =>
  `mailto:beyondtherules@darkmatterlabs.org?subject=${encodeURIComponent(`Tool interest: ${toolTitle}`)}`;
