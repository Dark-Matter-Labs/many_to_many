import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { parseBody } from 'next-sanity/webhook';

// The NEXT_PUBLIC_ name is the old one: that prefix marks a value as safe to
// ship to browsers, which a secret is not. Drop it once every environment has
// SANITY_REVALIDATE_SECRET.
const secret =
  process.env.SANITY_REVALIDATE_SECRET ||
  process.env.NEXT_PUBLIC_SANITY_REVALIDATE_SECRET;

export async function POST(req) {
  try {
    // `true` waits for Sanity's CDN to catch up, so we don't re-cache old content.
    const { isValidSignature, body } = await parseBody(req, secret, true);

    if (!isValidSignature) {
      return NextResponse.json(
        { message: 'Invalid signature' },
        { status: 401 },
      );
    }
    if (!body?._type) {
      return NextResponse.json({ message: 'Missing _type' }, { status: 400 });
    }

    // Revalidates every sanityFetch tagged with this document type.
    revalidateTag(body._type);
    return NextResponse.json({ revalidated: true, type: body._type });
  } catch (error) {
    console.error('revalidate: webhook failed', error);
    return NextResponse.json(
      { message: 'Revalidation failed' },
      { status: 500 },
    );
  }
}
