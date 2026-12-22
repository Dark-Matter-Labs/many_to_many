import Image from 'next/image';
import Link from 'next/link';
import DownloadGate from '@/components/downloads/DownloadGate';
import styles from './InteractiveGuide.module.css';
import { urlForImage } from '@/sanity/lib/image';

// The System Blockers layer gets its own banner instead of a tile.
const isSystemBlockers = (layer) => /system blockers/i.test(layer.title || '');

// How many blocker icons the banner shows grows with the screen.
const BLOCKER_ICON_CLASSES = [
  '',
  '',
  'hidden sm:block',
  'hidden sm:block',
  'hidden lg:block',
  'hidden lg:block',
  'hidden lg:block',
];

export default function GuideOverview({ layers, onSelect }) {
  const blockersIndex = layers.findIndex(isSystemBlockers);

  return (
    <>
      <div
        className={
          'flex flex-row items-center justify-between px-10 ' +
          styles.overviewBg
        }
      >
        <h1 className="heading-lg text-blue-800">Interactive Overview </h1>
        <Link
          href="/discover-the-system"
          className="text-small hover:bg-dark-blue rounded-full bg-blue-800 px-4 py-2 text-white"
        >
          ← Exit
        </Link>
      </div>

      <div className={''}>
        <div className={'px-4 py-8 sm:px-0 ' + styles.overviewHeader}>
          <div className="mx-auto max-w-2xl">
            <p className="text-small text-grey-600">
              This interactive overview is your guide to the Many-to-Many
              System. Use this tool to explore each of the core layers and
              understand how they interrelate. Think of it as a high-level map
              of the system, highlighting the key insights and important
              considerations we uncovered throughout our work. <br />
              <br />
              Should you wish to delve deeper into the detail of the
              Many-to-Many System, please explore the{' '}
              <DownloadGate
                href="/M2M_System_Field_Guide.pdf"
                download="the Field Guide"
                className="text-blue-800"
              >
                Field Guide.
              </DownloadGate>
            </p>
          </div>
        </div>
        <div className="container-main pb-10">
          <p className="text-small pb-4 text-blue-800">
            Click on one of the layers to open up.
          </p>
          <div className={styles.selectionBar}>
            {layers.map((item, index) =>
              index === blockersIndex ? null : (
                <button
                  key={item._id}
                  className={'opacity-80 ' + styles.selectionItem}
                  onClick={() => onSelect(index)}
                >
                  <Image
                    src={urlForImage(item?.icon)}
                    width={366}
                    height={494}
                    alt="layer icon"
                  ></Image>
                  <span className={styles.itemTitle}>{item.title}</span>
                  <span className={styles.itemSubtitle}>{item.subtitle}</span>
                </button>
              ),
            )}
          </div>

          {blockersIndex !== -1 && (
            <div className="mx-4 my-20 rounded-[3.16px] bg-orange-50 px-10 py-10">
              <button
                type="button"
                className="flex w-full cursor-pointer items-center justify-around gap-6 opacity-60 hover:opacity-100"
                onClick={() => onSelect(blockersIndex)}
              >
                <span className="font-galosText text-[15.82px] font-medium text-black">
                  System Blockers
                </span>
                {BLOCKER_ICON_CLASSES.map((className, i) => (
                  <Image
                    key={i}
                    src="/system-blocker.svg"
                    width={100.56}
                    height={74.9}
                    alt=""
                    className={className}
                  />
                ))}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
