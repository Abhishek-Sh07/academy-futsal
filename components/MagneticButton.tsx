"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import type { HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

type MagneticButtonProps = Omit<HTMLMotionProps<"a">, "children"> & {
  children: ReactNode;
  variant?: "primary" | "secondary";
};

export default function MagneticButton({
  children,
  variant = "primary",
  className = "",
  ...props
}: MagneticButtonProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 180, damping: 16, mass: 0.45 });
  const springY = useSpring(y, { stiffness: 180, damping: 16, mass: 0.45 });

  const base =
    "group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full px-6 text-[13px] font-semibold uppercase tracking-[0.08em] outline-none transition-colors duration-500 ease-expo focus-visible:ring-2 focus-visible:ring-gravity-white focus-visible:ring-offset-2 focus-visible:ring-offset-gravity-black sm:h-14 sm:px-8";
  const style =
    variant === "primary"
      ? "border border-gravity-white bg-gravity-white text-gravity-black hover:bg-gravity-black hover:text-gravity-white"
      : "border border-gravity-line bg-transparent text-gravity-white hover:border-gravity-white hover:bg-gravity-white hover:text-gravity-black";

  return (
    <motion.a
      {...props}
      className={`${base} ${style} ${className}`}
      style={{ x: springX, y: springY }}
      data-cursor="VIEW"
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - rect.left - rect.width / 2) * 0.24);
        y.set((event.clientY - rect.top - rect.height / 2) * 0.24);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileHover={{ scaleX: 1.045, scaleY: 0.965 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      <span
        className={`absolute inset-0 origin-bottom translate-y-full rounded-full transition-transform duration-500 ease-expo group-hover:translate-y-0 ${
          variant === "primary" ? "bg-gravity-black" : "bg-gravity-white"
        }`}
      />
      <span className="pointer-events-none absolute inset-[3px] rounded-full border border-current opacity-0 transition-opacity duration-500 ease-expo group-hover:opacity-25" />
      <span className="relative z-10 block h-[1.1em] overflow-hidden">
        <span className="block transition-transform duration-500 ease-expo group-hover:-translate-y-1/2">
          <span className="flex h-[1.1em] items-center justify-center">{children}</span>
          <span className="flex h-[1.1em] items-center justify-center">{children}</span>
        </span>
      </span>
    </motion.a>
  );
}
