import Image from 'next/image';
import Link from 'next/link';
import { PortableText } from '@portabletext/react';
import AlertsAndInsights from '@/components/AlertsAndInsights';
import { urlForImage } from '@/sanity/lib/image';
import { portableTextComponents } from '@/sanity/lib/portable-text/pt-componets';
import { motion } from 'framer-motion';
import styles from './InteractiveGuide.module.css';

export default function GuideDetailView({
  item,
  onClose,
  allLayers,
  activeIndex,
  onNavClick,
}) {
  return (
    <div className="">
      <div className="sticky top-0 z-50 bg-white">
        <div
          className={
            'flex flex-row items-center justify-between px-10 ' +
            styles.overviewBg
          }
        >
          <h1 className="heading-lg text-blue-800">Interactive Overview </h1>
          <nav className={styles.bottomNav + ' hidden sm:flex'}>
            {allLayers.map((navItem, index) => (
              <a
                key={navItem.title}
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  onNavClick(index);
                }}
                className={
                  index === activeIndex ? styles.active : 'bg-blue-300'
                }
              >
                <Image
                  src={urlForImage(navItem?.icon)}
                  width={67.45}
                  height={67.45}
                  className={styles.navIcon}
                  alt="layer icon"
                />
              </a>
            ))}
          </nav>
          {/* Back button */}
          <button
            onClick={onClose}
            className={
              'text-small hover:bg-dark-blue rounded-full bg-blue-800 p-2 text-white ' +
              styles.backBtn
            }
            aria-label="Back to overview"
          >
            ← Overview
          </button>
        </div>

        <div
          className={
            'shadow-border-orange mx-4 my-2 flex-row items-center justify-around py-4 lg:flex ' +
            styles.detailContainer
          }
        >
          <div className="items-center justify-baseline gap-4 px-4 sm:flex lg:px-0">
            <Image
              src={urlForImage(item?.icon)}
              width={366}
              height={494}
              className={styles.mainIcon}
              alt="layer icon"
            />
            <h2 className={'heading-md text-blue-800'}>{item.title}</h2>
          </div>

          <div
            className={'text-small text-grey-600 max-w-xl px-4 pb-2 lg:px-0'}
          >
            <p>{item.description}</p>
          </div>
        </div>
      </div>
      <div className={'container-main ' + styles.detailContainer}>
        <div className={styles.detailContentGrid}>
          <motion.div
            className={styles.leftColumn}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="heading-md pb-2">{item.subtitle}</p>

            <PortableText
              value={item.detail}
              components={portableTextComponents}
            />
            {/system blockers/i.test(item.title || '') && (
              <Link
                href="/challenges/system-blockers"
                className="text-small hover:bg-dark-blue mt-6 inline-block rounded-full bg-blue-800 px-5 py-2 text-white"
              >
                Explore system blockers and enablers →
              </Link>
            )}
          </motion.div>

          <motion.div
            className={styles.rightColumn}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
          >
            <PortableText
              value={item.detail_right}
              components={portableTextComponents}
            />
          </motion.div>
        </div>
      </div>

      {/* Alerts and Insights Section */}
      <div className="grid-bg py-10">
        <AlertsAndInsights alerts={item.alerts} insights={item.insights} />
      </div>

      {/* Footer Section */}
      <div className="flex items-center justify-center gap-2 px-8 py-8 sm:px-0">
        <span className="text-small text-grey-600">
          This tool is part of Many-to-Many Systems website, click{' '}
          <Link href="/" className="text-blue-800 underline">
            here
          </Link>{' '}
          to return to the homepage.
        </span>
      </div>
    </div>
  );
}
