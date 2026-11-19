"use client";
import { motion, useReducedMotion } from "framer-motion";

/*
 * Scroll-reveal primitive used across the site.
 *
 * variant: "up" | "fade" | "scale" | "left" | "right"
 * Motion is intentionally restrained — short distances, a single
 * decelerating curve, no springy overshoot.
 */

const OFFSETS = {
  up: { y: 22 },
  down: { y: -22 },
  left: { x: 26 },
  right: { x: -26 },
  fade: {},
  scale: { scale: 0.965 },
};

const Reveal = ({
  children,
  variant = "up",
  delay = 0,
  duration = 0.6,
  amount = 0.25,
  once = true,
  className,
  style,
  as = "div",
}) => {
  const reduced = useReducedMotion();
  const MotionTag = motion[as] || motion.div;

  if (reduced) {
    const Tag = as;
    return (
      <Tag className={className} style={style}>
        {children}
      </Tag>
    );
  }

  const offset = OFFSETS[variant] || OFFSETS.up;

  return (
    <MotionTag
      className={className}
      style={style}
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once, amount }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {children}
    </MotionTag>
  );
};

export default Reveal;
