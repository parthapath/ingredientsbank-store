"use client";
import Reveal from "../Reveal/Reveal";

/* Kept for backwards compatibility — now delegates to the shared Reveal. */
export default function Slide({ children, delay = 0, className }) {
  return (
    <Reveal variant="up" delay={delay} className={className}>
      {children}
    </Reveal>
  );
}
