"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

type Dir = "up" | "left" | "right" | "none";

const offset = (dir: Dir, reduce: boolean | null) => {
  if (reduce || dir === "none") return {};
  if (dir === "left") return { x: -28 };
  if (dir === "right") return { x: 28 };
  return { y: 24 };
};

/** Fades content in once when it enters the viewport. Respects reduced motion. */
export function Reveal({
  children,
  dir = "up",
  delay = 0,
  className,
  as = "div",
  ...rest
}: { dir?: Dir; delay?: number; as?: "div" | "li" | "section" } & HTMLMotionProps<"div">) {
  const reduce = useReducedMotion();
  const Cmp = as === "li" ? motion.li : as === "section" ? motion.section : motion.div;
  return (
    <Cmp
      className={className}
      initial={{ opacity: 0, ...offset(dir, reduce) }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px 0px" }}
      transition={{ duration: reduce ? 0.2 : 0.65, delay: reduce ? 0 : delay, ease: [0.22, 0.7, 0.2, 1] }}
      {...(rest as object)}
    >
      {children}
    </Cmp>
  );
}
