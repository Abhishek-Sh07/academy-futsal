"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

const navItems = ["About", "Work", "Contact"];

function HeaderLogo() {
  return (
    <div className="flex items-center gap-3">
      <span className="relative block h-8 w-11">
        <span className="absolute left-0 top-2 h-6 w-4 -skew-x-[18deg] rounded-[2px] bg-[#bef2de]" />
        <span className="absolute left-4 top-0 h-4 w-7 rounded-[2px] bg-[#bef2de]" />
        <span className="absolute left-5 bottom-0 h-4 w-8 -skew-x-[18deg] rounded-[2px] bg-[#bef2de]" />
      </span>
      <span className="font-display text-[30px] font-black lowercase leading-none tracking-[-0.04em] text-[#bef2de]">
        gravity
      </span>
    </div>
  );
}

function ScrollIndicator() {
  return (
    <div
      data-scroll-cue
      className="fixed bottom-6 left-1/2 z-[60] hidden -translate-x-1/2 scale-110 flex-col items-center gap-3 text-[11px] tracking-[0.04em] text-white sm:flex"
    >
      <span className="relative block h-9 w-[26px] rounded-full border-[1.6px] border-white">
        <span className="absolute left-1/2 top-1 size-1.5 -translate-x-1/2 rotate-45 border-b border-r border-white animate-[gravity-entrance-scroll_1.4s_ease-in-out_infinite]" />
      </span>
      <span>Scroll</span>
    </div>
  );
}

function ForgedLikeStudio() {
  return (
    <div
      data-stage
      className="absolute inset-0 z-0 overflow-hidden bg-[#010508] [perspective:1200px]"
      aria-hidden="true"
    >
      <div
        data-world
        className="absolute left-1/2 top-[38%] aspect-[1.78] w-[100vw] -translate-x-1/2 -translate-y-1/2 overflow-hidden bg-cover bg-center opacity-100 will-change-transform [clip-path:polygon(2%_0,98%_0,100%_3%,100%_97%,98%_100%,2%_100%,0_97%,0_3%)] [transform-style:preserve-3d]"
        style={{ backgroundImage: "url('/hero-assets/gravity-shutter-plate.png')" }}
      >
        <div
          data-hero-plate
          className="absolute inset-0 bg-transparent"
        />
        <div
          data-door-window
          className="absolute left-[30%] top-[27%] h-[39%] w-[40%] origin-top overflow-hidden shadow-[inset_0_0_0_2px_rgba(0,0,0,0.55),inset_0_18px_38px_rgba(0,0,0,0.7)]"
        >
          <div data-interior-window className="absolute inset-0 opacity-0">
            <div
              className="absolute inset-0 bg-cover"
              style={{
                backgroundImage: "url('/hero-assets/gravity-studio-interior.png')",
                backgroundPosition: "50% 54%",
                backgroundSize: "250% 256%"
              }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_74%,rgba(229,9,20,0.42),transparent_42%),linear-gradient(180deg,rgba(0,0,0,0.05),rgba(0,0,0,0.28))]" />
          </div>
          <div
            data-shutter-mask
            className="absolute inset-x-0 top-0 h-full origin-top opacity-0 will-change-transform"
          >
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.42),transparent_14%,transparent_86%,rgba(0,0,0,0.46)),repeating-linear-gradient(0deg,#090c0e_0px,#16191a_8px,#07090a_13px,#111416_21px)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,230,170,0.16),transparent_32%),linear-gradient(180deg,rgba(255,255,255,0.08),transparent_28%,rgba(0,0,0,0.34))]" />
            <div className="absolute left-[20%] top-[22%] h-[42%] w-[22%] -skew-x-[18deg] rounded-[3px] bg-white/28 blur-[0.2px]" />
            <div className="absolute left-[46%] top-[42%] h-[18%] w-[34%] -skew-x-[18deg] rounded-[3px] bg-white/26 blur-[0.2px]" />
            <div className="absolute inset-x-0 bottom-0 h-4 bg-gradient-to-b from-[#25292a] via-[#080b0c] to-black shadow-[0_-5px_16px_rgba(255,210,140,0.14),0_10px_22px_rgba(0,0,0,0.88)]" />
          </div>
          <div data-door-threshold-shadow className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-black/75 to-transparent opacity-0" />
        </div>
        <div
          data-door-casing-cover
          className="absolute left-[29%] top-[24%] h-[5.8%] w-[42%] rounded-sm bg-gradient-to-b from-[#11181c] via-[#05090c] to-[#010304] opacity-0 shadow-[0_18px_32px_rgba(0,0,0,0.85)]"
        />
        <div
          data-door-top-shadow
          className="absolute left-[28%] top-[26%] h-[8%] w-[44%] bg-gradient-to-b from-black/90 to-transparent opacity-0 blur-sm"
        />
        <div data-door-open-glow className="absolute left-[28%] right-[28%] top-[61%] h-16 rounded-[100%] bg-[#e50914]/45 opacity-0 blur-2xl" />
        <div data-open-fog className="absolute left-[20%] right-[20%] top-[56%] h-[18%] rounded-[100%] bg-white/15 opacity-0 blur-3xl" />
      </div>
    </div>
  );
}

function WebsiteSections() {
  return (
    <section
      id="work"
      className="relative min-h-screen overflow-hidden border-t border-white/10 bg-[#030707] px-6 py-28 sm:px-10 lg:px-16"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_20%,rgba(229,9,20,0.14),transparent_24rem),radial-gradient(circle_at_16%_55%,rgba(190,242,222,0.08),transparent_28rem)]" />
      <div className="relative mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="mb-5 text-[12px] font-black uppercase tracking-[0.28em] text-[#bef2de]">
            Gravity Studio
          </p>
          <h2 className="font-display text-[clamp(52px,8vw,132px)] font-black uppercase leading-[0.84] tracking-[-0.04em] text-[#f4fff9]">
            Systems that keep brands moving.
          </h2>
        </div>
        <div className="grid content-end gap-4 pt-10">
          {["Brand identity systems", "Websites with motion", "Product interfaces", "Development and launch"].map((item, index) => (
            <div
              key={item}
              className="grid grid-cols-[64px_1fr] items-center border-t border-white/10 py-6 text-white"
            >
              <span className="text-sm font-black text-[#bef2de]">{String(index + 1).padStart(2, "0")}</span>
              <span className="font-display text-[clamp(26px,4vw,58px)] font-black uppercase leading-none">
                {item}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HeroGravityEntrance() {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const hero = heroRef.current;
    if (!hero) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null;
    let rafId = 0;

    ScrollTrigger.clearScrollMemory();
    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    if (!reduceMotion) {
      lenis = new Lenis({ lerp: 0.075, smoothWheel: true });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const ctx = gsap.context(() => {
      if (reduceMotion) {
        gsap.set("[data-loader]", { opacity: 0, pointerEvents: "none" });
        gsap.set("[data-world]", { scale: 1.08 });
        gsap.set("[data-interior-window]", { opacity: 1 });
        gsap.set("[data-shutter-mask]", { opacity: 1, yPercent: -105 });
        gsap.set("[data-door-casing-cover], [data-door-top-shadow]", { opacity: 1 });
        gsap.set("[data-scroll-cue]", { autoAlpha: 0 });
        return;
      }

      // Forged-style loading moment: logo plus a thin progress bar on a black stage.
      const load = gsap.timeline({ defaults: { ease: "power4.out" } });
      load
        .from("[data-loader-logo]", { opacity: 0, y: 10, duration: 0.5 })
        .fromTo("[data-loader-bar]", { scaleX: 0 }, { scaleX: 1, duration: 0.95, ease: "power2.inOut" }, "-=0.1")
        .to("[data-loader]", { opacity: 0, pointerEvents: "none", duration: 0.55 }, "+=0.15")
        .from("[data-header]", { opacity: 0, y: -16, duration: 0.7 }, "-=0.2")
        .from("[data-scroll-cue]", { opacity: 0, y: 18, duration: 0.55 }, "-=0.45");

      gsap.set("[data-world]", {
        autoAlpha: 1,
        x: 0,
        y: 0,
        xPercent: -50,
        yPercent: -50,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        transformOrigin: "50% 52%"
      });
      gsap.set("[data-hero-plate]", { autoAlpha: 1, filter: "brightness(1) saturate(1)" });
      gsap.set("[data-door-window]", { autoAlpha: 1 });
      gsap.set("[data-interior-window]", { autoAlpha: 0 });
      gsap.set("[data-shutter-mask]", { autoAlpha: 0, yPercent: 0, scaleY: 1 });
      gsap.set("[data-door-casing-cover], [data-door-top-shadow], [data-door-threshold-shadow], [data-door-open-glow], [data-open-fog]", {
        autoAlpha: 0
      });

      // Scroll entrance: pin the scene, lift a shutter slice, and reveal Gravity Studio inside.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "+=170%",
            scrub: 0.95,
            pin: true,
            anticipatePin: 1
          }
        })
        .set("[data-shutter-mask]", { autoAlpha: 1, yPercent: 0, scaleY: 1 }, 0.01)
        .set("[data-door-casing-cover], [data-door-top-shadow]", { autoAlpha: 1 }, 0.01)
        .to("[data-scroll-cue]", { autoAlpha: 0, y: 18, duration: 0.12 }, 0)
        .to("[data-hero-plate]", { filter: "brightness(0.9) saturate(1.03) contrast(1.04)", duration: 0.55 }, 0)
        .to("[data-interior-window]", { autoAlpha: 1, duration: 0.16 }, 0.18)
        .to("[data-door-threshold-shadow]", { autoAlpha: 1, duration: 0.22 }, 0.12)
        .to(
          "[data-shutter-mask]",
          { yPercent: -96, duration: 0.58, ease: "power1.inOut" },
          0.06
        )
        .to("[data-world]", { scale: 1.2, yPercent: -50.9, duration: 0.58, ease: "power1.inOut" }, 0)
        .to("[data-door-open-glow]", { autoAlpha: 0.28, scaleX: 1.18, scaleY: 1.04, duration: 0.36 }, 0.18)
        .to("[data-open-fog]", { autoAlpha: 0.07, y: -6, duration: 0.38 }, 0.22)
        .to("[data-shutter-mask]", { yPercent: -112, duration: 0.16, ease: "power2.in" }, 0.58)
        .to("[data-shutter-mask]", { autoAlpha: 0, duration: 0.08, ease: "power1.out" }, 0.7);

      const pointerHandler = (event: PointerEvent) => {
        const rect = hero.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        gsap.to("[data-world]", {
          x: nx * 18,
          y: ny * 10,
          rotateY: nx * 2,
          rotateX: ny * -1.4,
          duration: 1,
          ease: "power3.out"
        });
      };

      hero.addEventListener("pointermove", pointerHandler);
      ScrollTrigger.refresh();

      return () => hero.removeEventListener("pointermove", pointerHandler);
    }, hero);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      lenis?.destroy();
      ctx.revert();
    };
  }, []);

  return (
    <main className="overflow-x-hidden bg-[#010508] text-white">
      <section
        ref={heroRef}
        className="relative isolate min-h-screen overflow-hidden bg-[#010508]"
      >
        <div data-loader className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#010508]">
          <div data-loader-logo className="mb-6 flex items-center gap-3">
            <HeaderLogo />
          </div>
          <div className="h-1 w-[150px] overflow-hidden rounded-full border border-white/20">
            <div data-loader-bar className="h-full origin-left bg-[#bef2de]" />
          </div>
        </div>

        <header
          data-header
          className="fixed left-5 right-5 top-6 z-50 flex items-center justify-between sm:left-8 sm:right-8 lg:left-16 lg:right-16"
        >
          <a href="/" aria-label="Gravity Studio home">
            <HeaderLogo />
          </a>
          <nav className="hidden items-center gap-5 md:flex" aria-label="Main navigation">
            {navItems.map((item, index) => (
              <div key={item} className="flex items-center gap-5">
                {index > 0 ? <span className="h-px w-[22px] bg-white/10" /> : null}
                <a
                  href={`#${item.toLowerCase()}`}
                  className="font-display text-[24px] font-black uppercase leading-none text-white transition-colors hover:text-[#bef2de]"
                >
                  {item}
                </a>
              </div>
            ))}
          </nav>
          <button aria-label="Open menu" className="flex h-8 w-9 flex-col justify-center gap-1.5 md:hidden">
            <span className="h-[3px] w-full bg-white" />
            <span className="h-[3px] w-full bg-white" />
          </button>
        </header>

        <ForgedLikeStudio />
        <ScrollIndicator />

      </section>
      <WebsiteSections />

    </main>
  );
}
