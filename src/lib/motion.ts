import type { Variants } from 'motion/react';

export const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export const SPRING_INTERACTIVE = {
  type: 'spring',
  stiffness: 140,
  damping: 20,
  mass: 0.8,
} as const;

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 320,
  damping: 26,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.2,
} as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EASE_OUT_EXPO,
    },
  },
};

export const createStagger = (
  staggerChildren = 0.08,
  delayChildren = 0.04,
): Variants => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const staggerContainer: Variants = createStagger(0.08, 0.04);

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.55,
      ease: EASE_OUT_EXPO,
    },
  },
};

// Platform UI Motion — Fast & Functional
export const APP_EASE = [0.2, 0, 0, 1] as const;

export const APP_FAST = {
  duration: 0.16,
  ease: APP_EASE,
} as const;

export const APP_PANEL = {
  duration: 0.22,
  ease: APP_EASE,
} as const;

export const APP_SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 450,
  damping: 34,
} as const;
