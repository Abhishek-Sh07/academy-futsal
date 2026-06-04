"use client";

import { Menu } from "lucide-react";
import { motion } from "framer-motion";
import MagneticButton from "./MagneticButton";

const navItems = ["Work", "Services", "Studio", "Contact"];

export default function Navbar() {
  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-40 px-5 py-5 sm:px-8 lg:px-10"
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
    >
      <nav className="mx-auto flex max-w-[1800px] items-center justify-between gap-6">
        <a
          href="/"
          className="font-display text-[15px] font-semibold uppercase tracking-[0.04em] outline-none focus-visible:ring-2 focus-visible:ring-gravity-white"
        >
          Gravity Studio
        </a>

        <div className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => (
            <a
              href={`#${item.toLowerCase()}`}
              key={item}
              className="group relative text-[12px] font-medium uppercase tracking-[0.12em] text-gravity-white/72 outline-none transition-colors duration-300 hover:text-gravity-white focus-visible:ring-2 focus-visible:ring-gravity-white"
            >
              {item}
              <span className="absolute -bottom-2 left-0 h-px w-full origin-right scale-x-0 bg-gravity-white/70 transition-transform duration-500 ease-expo group-hover:origin-left group-hover:scale-x-100" />
            </a>
          ))}
          <MagneticButton href="#contact" className="h-11 px-5 text-[11px]">
            Start a Project
          </MagneticButton>
        </div>

        <button
          className="inline-flex size-11 items-center justify-center rounded-full border border-gravity-line text-gravity-white outline-none focus-visible:ring-2 focus-visible:ring-gravity-white md:hidden"
          aria-label="Open menu"
          type="button"
          data-cursor="OPEN"
        >
          <Menu size={18} strokeWidth={1.7} />
        </button>
      </nav>
    </motion.header>
  );
}
