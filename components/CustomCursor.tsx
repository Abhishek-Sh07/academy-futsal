"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

type CursorState = {
  active: boolean;
  label: string;
  visible: boolean;
};

export default function CustomCursor() {
  const [cursor, setCursor] = useState<CursorState>({
    active: false,
    label: "",
    visible: false
  });
  const [touch, setTouch] = useState(true);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 120, damping: 19, mass: 0.45 });
  const ringY = useSpring(y, { stiffness: 120, damping: 19, mass: 0.45 });

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setTouch(coarse);
    if (coarse) return;

    const onMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      const target = event.target as HTMLElement;
      const node = target.closest("[data-cursor]") as HTMLElement | null;
      setCursor({
        visible: true,
        active: Boolean(node),
        label: node?.dataset.cursor ?? ""
      });
    };
    const onLeave = () => setCursor((value) => ({ ...value, visible: false }));
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [x, y]);

  if (touch) return null;

  return (
    <>
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[80] size-2 rounded-full bg-gravity-white mix-blend-difference"
        style={{ x, y, translateX: "-50%", translateY: "-50%" }}
        animate={{ opacity: cursor.visible ? 1 : 0 }}
      />
      <motion.div
        className="pointer-events-none fixed left-0 top-0 z-[79] flex size-10 items-center justify-center rounded-full border border-gravity-white/70 text-[9px] font-semibold uppercase tracking-[0.12em] text-gravity-white mix-blend-difference"
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: cursor.active ? 76 : 40,
          height: cursor.active ? 76 : 40,
          opacity: cursor.visible ? 1 : 0
        }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        {cursor.active ? cursor.label : ""}
      </motion.div>
    </>
  );
}
