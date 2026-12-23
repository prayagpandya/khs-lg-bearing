import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useEnvironment';
import { useLoader } from '../../context/LoaderContext';

export interface PageLoaderProps {
  isReady: boolean;
  onFinish: () => void;
}

const FALLBACK_TIMEOUT_MS = 12000;

export function PageLoader({ isReady, onFinish }: PageLoaderProps) {
  const reduced = useReducedMotion();
  const { markCompleting } = useLoader();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [fading, setFading] = useState(false);

  const triggerExit = useCallback(() => {
    setFading((prev) => {
      if (prev) return prev;
      markCompleting();
      return true;
    });
  }, [markCompleting]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reduced && isReady) {
      triggerExit();
    }
  }, [reduced, isReady, triggerExit]);

  // Safety fallback in case video fails to play or stalls
  useEffect(() => {
    const timer = window.setTimeout(() => {
      triggerExit();
    }, FALLBACK_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [triggerExit]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Autoplay blocked -> exit smoothly to home page
        triggerExit();
      });
    }
  }, [isMobile, triggerExit]);

  const videoSrc = isMobile
    ? '/assets/videos/loading-mobile.mp4'
    : '/assets/videos/loading-desktop.mp4';

  return (
    <motion.div
      className="fixed inset-0 z-loader select-none overflow-hidden bg-[#05070B]"
      animate={{ opacity: fading ? 0 : 1 }}
      transition={{ duration: reduced ? 0 : 0.65, ease: [0.23, 1, 0.32, 1] }}
      onAnimationComplete={() => {
        if (fading) onFinish();
      }}
      role="status"
      aria-label="Loading KHS-LG"
      aria-busy={!fading}
    >
      <video
        ref={videoRef}
        key={videoSrc}
        src={videoSrc}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={triggerExit}
        onError={triggerExit}
        className="h-full w-full object-cover object-center"
      />
    </motion.div>
  );
}