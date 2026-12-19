export const easing = [0.22, 1, 0.36, 1];

export const durations = {
  micro: 0.2,
  entrance: 0.55,
  route: 0.32,
  countUp: 0.38,
};

export const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: durations.entrance, ease: easing },
  },
};

export const stagger = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { delayChildren: 0.08, staggerChildren: 0.07 },
  },
};
