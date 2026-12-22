'use client';
import { useRouter } from 'next/navigation';

export default function BackButton() {
  const router = useRouter();
  // back() keeps the scroll position in the tools list, but does nothing for
  // visitors who opened this page in a fresh tab.
  const goBack = () =>
    window.history.length > 1 ? router.back() : router.push('/tools');

  return (
    <button
      type="button"
      className="text-small mt-28 ml-4 cursor-pointer text-blue-800 lg:ml-20"
      onClick={goBack}
    >
      ← Tools and Examples
    </button>
  );
}
