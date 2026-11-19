"use client";
import Reveal from "../Reveal/Reveal";

/* Kept for backwards compatibility — now delegates to the shared Reveal. */
export default function FadeIn({ children, delay = 0, className }) {
  return (
    <Reveal variant="scale" delay={delay} duration={0.5} className={className}>
      {children}
    </Reveal>
  );
}
