"use client";

import { motion, useReducedMotion } from "framer-motion";
import { durations, easing } from "@/lib/motion";

export default function Template({ children }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: shouldReduceMotion ? 0 : durations.route,
        ease: easing,
      }}
    >
      {children}
    </motion.div>
  );
}
