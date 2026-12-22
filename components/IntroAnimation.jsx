'use client';

import { useRef } from 'react';
import { useScroll, motion, useTransform } from 'framer-motion';
import CentralGraphic from './CenterGraphic';
import AnimatedTitle from './AnimatedTitle';
import SideText from './SideText';
import styles from './M2MAnimation.module.css';

export default function M2MAnimation() {
  const containerRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    // Animate from the moment the top of container hits top of viewport,
    // to the moment the bottom of the container hits the bottom of the viewport.
    offset: ['start start', 'end end'],
  });

  const progressWidth = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const controlsOpacity = useTransform(
    scrollYProgress,
    [0, 0.1, 0.9, 1],
    [0, 1, 1, 0],
  );
  // The controls are position: fixed, so when faded out they must also stop
  // catching clicks and focus on the rest of the page.
  const controlsVisibility = useTransform(controlsOpacity, (opacity) =>
    opacity > 0 ? 'visible' : 'hidden',
  );

  const skipAnimation = () =>
    containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });

  return (
    <div ref={containerRef} className={styles.scrollContainer}>
      <div className={'grid-bg ' + styles.stickyContainer}>
        <AnimatedTitle scrollYProgress={scrollYProgress} />
        <div className={styles.mainContent}>
          <div className={styles.leftColumn}>
            <SideText scrollYProgress={scrollYProgress} />
          </div>
          <div className={styles.rightColumn}>
            <CentralGraphic scrollYProgress={scrollYProgress} />
          </div>
        </div>
      </div>

      <motion.div
        className={styles.animationControls}
        style={{ opacity: controlsOpacity, visibility: controlsVisibility }}
      >
        <div className={styles.stageTracker}>
          <div className={styles.progressBar}>
            <motion.div
              className={styles.progressFill}
              style={{ width: progressWidth }}
            />
          </div>
        </div>

        <div className={styles.controlButtons}>
          <button
            type="button"
            onClick={skipAnimation}
            className={styles.skipButton + ' font-galosText'}
          >
            Skip Animation
          </button>
        </div>
      </motion.div>
    </div>
  );
}
