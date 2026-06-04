"use client";

import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import CustomCursor from "./CustomCursor";
import MagneticButton from "./MagneticButton";
import Navbar from "./Navbar";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-gravity-black" />
});

const lines = ["We create", "digital gravity", "for modern brands."];
const services = "Branding / UI UX / Web Design / Development / Motion";

export default function Hero() {
  return (
    <main className="min-h-screen overflow-hidden bg-gravity-black text-gravity-white">
      <CustomCursor />
      <Navbar />

      <section className="relative min-h-screen isolate overflow-hidden px-5 pb-7 pt-24 sm:px-8 sm:pt-28 lg:px-10">
        <HeroScene />
        <div className="absolute inset-0 z-[1] bg-[linear-gradient(90deg,#050505_0%,rgba(5,5,5,0.88)_31%,rgba(5,5,5,0.32)_62%,rgba(5,5,5,0.02)_100%)] md:bg-[linear-gradient(90deg,#050505_0%,rgba(5,5,5,0.86)_33%,rgba(5,5,5,0.12)_70%,rgba(5,5,5,0)_100%)]" />
        <div className="absolute inset-0 z-[2] bg-[radial-gradient(circle_at_12%_78%,rgba(247,244,238,0.08),transparent_26rem)]" />
        <div className="pointer-events-none absolute inset-0 z-[3] opacity-[0.14] [background-image:linear-gradient(rgba(247,244,238,0.055)_1px,transparent_1px),linear-gradient(90deg,rgba(247,244,238,0.04)_1px,transparent_1px)] [background-size:96px_96px]" />

        <div className="relative z-10 mx-auto flex min-h-[calc(100vh-8.75rem)] max-w-[1800px] flex-col justify-between">
          <div className="max-w-[1040px] pt-[3vh] sm:pt-[5vh] lg:pt-[6vh]">
            <h1 className="font-display text-[clamp(28px,7.6vw,36px)] font-black uppercase leading-[0.86] tracking-normal text-gravity-white sm:text-[clamp(50px,6.9vw,86px)] lg:text-[clamp(64px,6.8vw,114px)]">
              {lines.map((line, index) => (
                <span className="block overflow-hidden pb-[0.06em]" key={line}>
                  <motion.span
                    className="block whitespace-nowrap"
                    initial={{ y: "112%" }}
                    animate={{ y: 0 }}
                    transition={{
                      duration: 1.08,
                      delay: 0.28 + index * 0.12,
                      ease: [0.16, 1, 0.3, 1]
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.div
              className="mt-7 max-w-[620px] md:ml-1 lg:mt-9"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.88, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="text-balance text-[17px] leading-[1.55] text-gravity-white/74 sm:text-[19px] lg:text-[21px]">
                Gravity Studio designs brand identities, websites, and digital products
                that attract attention, build trust, and move people to act.
              </p>
              <div className="mt-7 flex flex-col gap-3 min-[420px]:flex-row sm:gap-4">
                <MagneticButton href="#work">View Work</MagneticButton>
                <MagneticButton href="#contact" variant="secondary">
                  Start a Project
                </MagneticButton>
              </div>
            </motion.div>
          </div>

          <motion.div
            className="flex flex-col gap-5 pt-8 text-[11px] font-semibold uppercase tracking-[0.14em] text-gravity-white/62 sm:flex-row sm:items-end sm:justify-between"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.04, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="max-w-[520px] leading-[1.75]">{services}</p>
            <div className="flex items-center gap-3 self-end sm:self-auto">
              <span>Scroll</span>
              <span className="relative h-12 w-px overflow-hidden bg-gravity-white/20">
                <motion.span
                  className="absolute left-0 top-0 h-5 w-px bg-gravity-white"
                  animate={{ y: [0, 48, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: [0.16, 1, 0.3, 1] }}
                />
              </span>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
