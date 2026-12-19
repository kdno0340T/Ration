"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { durations, easing } from "@/lib/motion";

export function CountUp({ value, decimals = 0, suffix = "" }) {
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const currentValue = useRef(0);
  const [displayValue, setDisplayValue] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const controls = animate(currentValue.current, target, {
      duration: reduceMotion ? 0 : durations.countUp,
      ease: easing,
      onUpdate: (nextValue) => {
        currentValue.current = nextValue;
        setDisplayValue(nextValue);
      },
    });

    return () => controls.stop();
  }, [reduceMotion, target]);

  return (
    <span>
      {displayValue.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}
